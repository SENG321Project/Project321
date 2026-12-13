const express = require("express");
const request = require("supertest");

jest.mock("../database/db", () => ({
    prepare: jest.fn()
}));

jest.mock("../middleware/authentication", () =>
    (req, res, next) => {
        req.user = {
            userId: 1,
            role: "club_representative"
        };
        next();
    }
);

const db = require("../database/db");
const eventRoutes = require("../routes/events");

const app = express();
app.use(express.json());
app.use("/api/v1/events", eventRoutes);

describe("Additional Event API Tests", () => {

    const validEvent = {
        title: "Campus Workshop",
        description: "Test event",
        category: "Technology",
        location: "Campus Hall",
        date: "2026-12-25",
        time: "10:00",
        endTime: "12:00",
        capacity: 30
    };

    beforeEach(() => {
        jest.clearAllMocks();
    });

    test.each([
        ["Zero event ID", "0"],
        ["Negative event ID", "-1"],
        ["Decimal event ID", "1.5"]
    ])("%s returns 400", async (name, id) => {
        const response = await request(app)
            .get("/api/v1/events/" +id);

        expect(response.status).toBe(400);
    });

    test.each([
        ["Zero capacity", { capacity: 0 }],
        ["Decimal capacity", { capacity: 2.5 }],
        ["String capacity", { capacity: "30" }],
        ["Empty location", { location: " " }],
        ["Empty description", { description: "" }],
        ["Impossible date", { date: "2026-02-30" }],
        ["Invalid start time", { time: "25:00" }],
        ["Equal start and end time", { endTime: "10:00" }],
        ["Invalid category", { category: 123 }]
    ])("%s returns 400", async (name, data) => {
        const response = await request(app)
            .post("/api/v1/events")
            .send({ ...validEvent, ...data });

        expect(response.status).toBe(400);
    });

    test("Missing organizer returns 404", async () => {
        db.prepare.mockReturnValue({
            get: jest.fn().mockReturnValue(undefined)
        });

        const response = await request(app)
            .post("/api/v1/events")
            .send(validEvent);

        expect(response.status).toBe(404);
    });

    test("Inactive organizer returns 403", async () => {
        db.prepare.mockReturnValue({
            get: jest.fn().mockReturnValue({
                userId: 1,
                role: "club_representative",
                status: "inactive"
            })
        });

        const response = await request(app)
            .post("/api/v1/events")
            .send(validEvent);

        expect(response.status).toBe(403);
    });

});
