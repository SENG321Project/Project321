const express = require("express");
const request = require("supertest");

jest.mock("../database/db", () => ({
    prepare: jest.fn(),
    exec: jest.fn()
}));
jest.mock("qrcode", () => ({
    toBuffer: jest.fn().mockResolvedValue(
        Buffer.from("test-qr")
    )
}));

jest.mock("../middleware/authentication", () =>
    (req, res, next) => {
        req.user = {
            userId: 1,
            role: req.headers["x-test-role"] || "student"
        };
        next();
    }
);

const db = require("../database/db");
const ticketRoutes = require("../routes/tickets");

const app = express();
app.use(express.json());
app.use("/api/v1/tickets", ticketRoutes);

const getResult = (value) => ({
    get: jest.fn().mockReturnValue(value)
});

const runResult = (id) => ({
    run: jest.fn().mockReturnValue({
        lastInsertRowid: id
    })
});

beforeEach(() => {
    db.prepare.mockReset();
    db.exec.mockReset();
});
describe("Registration and Ticket Generation", () => {

    test("Missing event ID returns 400", async () => {
        const res = await request(app)
            .post("/api/v1/tickets/register")
            .send({});

        expect(res.status).toBe(400);
    });

    test("Nonexistent event returns 404", async () => {
        db.prepare.mockReturnValueOnce(
            getResult(undefined)
        );

        const res = await request(app)
            .post("/api/v1/tickets/register")
            .send({ eventId: 1 });

        expect(res.status).toBe(404);
    });

    test("Closed event returns 400", async () => {
        db.prepare.mockReturnValueOnce(
            getResult({ status: "closed" })
        );

        const res = await request(app)
            .post("/api/v1/tickets/register")
            .send({ eventId: 1 });

        expect(res.status).toBe(400);
    });

    test("Full event returns 409", async () => {
        db.prepare
            .mockReturnValueOnce(getResult({
                status: "open", capacity: 10
            }))
            .mockReturnValueOnce(getResult({ cnt: 10 }));

        const res = await request(app)
            .post("/api/v1/tickets/register")
            .send({ eventId: 1 });

        expect(res.status).toBe(409);
    });

    test("Duplicate registration returns 409", async () => {
        db.prepare
            .mockReturnValueOnce(getResult({
                status: "open", capacity: 10
            }))
            .mockReturnValueOnce(getResult({ cnt: 2 }))
            .mockReturnValueOnce(getResult({
                registrationId: 1
            }));

        const res = await request(app)
            .post("/api/v1/tickets/register")
            .send({ eventId: 1 });

        expect(res.status).toBe(409);
    });

    test("Successful registration generates QR ticket", async () => {
        db.prepare
            .mockReturnValueOnce(getResult({
                status: "open", capacity: 10
            }))
            .mockReturnValueOnce(getResult({ cnt: 2 }))
            .mockReturnValueOnce(getResult(undefined))
            .mockReturnValueOnce(runResult(1))
            .mockReturnValueOnce(runResult(2));

        const res = await request(app)
            .post("/api/v1/tickets/register")
            .send({ eventId: 1 });

        expect(res.status).toBe(201);
        expect(res.body.registrationId).toBe(1);
        expect(res.body.ticketId).toBe(2);
        expect(res.body.qrToken).toBeTruthy();
        expect(res.body.qrImageBase64).toBeTruthy();
        expect(res.body.ticketStatus).toBe("valid");
    });

});

describe("QR Ticket Verification", () => {

    const verify = (body, role = "organizer") =>
        request(app)
            .post("/api/v1/tickets/verify")
            .set("x-test-role", role)
            .send(body);

    test("Student cannot verify tickets", async () => {
        const res = await verify(
            { qrToken: "test-token" }, "student"
        );

        expect(res.status).toBe(403);
    });

    test("Missing QR token returns 400", async () => {
        const res = await verify({});
        expect(res.status).toBe(400);
    });

    test("Unknown QR token returns 404", async () => {
        db.prepare.mockReturnValueOnce(
            getResult(undefined)
        );

        const res = await verify({ qrToken: "unknown" });
        expect(res.status).toBe(404);
    });

    test("Cancelled ticket returns 400", async () => {
        db.prepare.mockReturnValueOnce(
            getResult({ status: "invalid" })
        );

        const res = await verify({ qrToken: "cancelled" });
        expect(res.status).toBe(400);
    });

    test("Used ticket returns 409", async () => {
        db.prepare.mockReturnValueOnce(
            getResult({ status: "used" })
        );

        const res = await verify({ qrToken: "used" });
        expect(res.status).toBe(409);
    });

    test("Inactive registration returns 400", async () => {
        db.prepare
            .mockReturnValueOnce(getResult({
                status: "valid", registrationId: 1
            }))
            .mockReturnValueOnce(getResult({
                status: "cancelled"
            }));

        const res = await verify({ qrToken: "test-token" });
        expect(res.status).toBe(400);
    });

    test("Valid ticket records attendance", async () => {
        db.prepare
            .mockReturnValueOnce(getResult({
                ticketId: 2,
                registrationId: 1,
                status: "valid"
            }))
            .mockReturnValueOnce(getResult({
                eventId: 1,
                studentId: 3,
                status: "confirmed"
            }))
            .mockReturnValueOnce(getResult({
                eventId: 1,
                organizerId: 1
            }))
            .mockReturnValueOnce(runResult(2))
            .mockReturnValueOnce(runResult(5));

        const res = await verify({ qrToken: "valid-token" });

        expect(res.status).toBe(200);
        expect(res.body.valid).toBe(true);
        expect(res.body.attendanceId).toBe(5);
        expect(res.body.ticketStatus).toBe("used");
    });

});
