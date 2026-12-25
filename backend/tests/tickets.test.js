process.env.NODE_ENV = "test";
process.env.JWT_SECRET = "campusevent-test-secret";

const request = require("supertest");
const jwt = require("jsonwebtoken");
const app = require("../app");
const db = require("../database/db");

const registerURL = "/api/v1/tickets/register";
const verifyURL = "/api/v1/tickets/verify";

let studentId;
let organizerId;
let secondStudentId;
let eventId;
let studentToken;
let organizerToken;
let secondStudentToken;

function createUser(name, email, role) {
    const result = db.prepare(`
        INSERT INTO users
        (name, email, passwordHash, role, status)
        VALUES (?, ?, ?, ?, 'active')
    `).run(name, email, "test-hash", role);

    return Number(result.lastInsertRowid);
}

function createToken(userId, role) {
    return jwt.sign(
        { userId, role },
        process.env.JWT_SECRET,
        { expiresIn: "1h" }
    );
}

function registerTicket(token = studentToken) {
    return request(app)
        .post(registerURL)
        .set("Authorization", "Bearer " + token)
        .send({ eventId });
}

function verifyTicket(qrToken, token = organizerToken) {
    return request(app)
        .post(verifyURL)
         .set("Authorization", "Bearer " + token)
        .send({ qrToken });
}

beforeEach(() => {
    db.exec(`
        DELETE FROM attendance;
        DELETE FROM tickets;
        DELETE FROM registrations;
        DELETE FROM events;
        DELETE FROM users;
    `);

    studentId = createUser(
        "Test Student",
        "student@example.com",
        "student"
    );

    secondStudentId = createUser(
        "Second Student",
        "student2@example.com",
        "student"
    );

    organizerId = createUser(
        "Test Organizer",
        "organizer@example.com",
        "organizer"
    );

    studentToken = createToken(studentId, "student");
    secondStudentToken = createToken(secondStudentId, "student");
    organizerToken = createToken(organizerId, "organizer");

    const event = db.prepare(`
        INSERT INTO events
        (organizerId, name, description, category,
         location, date, startTime, endTime,
         capacity, status)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
        organizerId,
        "Test Event",
        "CampusEvent test event",
        "Technology",
        "University Campus",
        "2027-06-15",
        "10:00",
        "12:00",
        10,
        "open"
    );

    eventId = Number(event.lastInsertRowid);
});

describe("Event Registration Tests", () => {

    test("Successful registration should return 201", async () => {
        const res = await registerTicket();

        expect(res.statusCode).toBe(201);
        expect(res.body.registrationId).toBeDefined();

        const registration = db.prepare(`
            SELECT * FROM registrations
            WHERE registrationId = ?
        `).get(res.body.registrationId);

        expect(registration.studentId).toBe(studentId);
        expect(registration.eventId).toBe(eventId);
        expect(registration.status).toBe("confirmed");
    });

    test("Registration without authentication should return 401", async () => {
        const res = await request(app)
            .post(registerURL)
            .send({ eventId });

        expect(res.statusCode).toBe(401);
    });

    test("Missing event ID should return 400", async () => {
        const res = await request(app)
            .post(registerURL)
            .set("Authorization", "Bearer " +studentToken)
            .send({});

        expect(res.statusCode).toBe(400);
    });

    test("Nonexistent event should return 404", async () => {
        const res = await request(app)
            .post(registerURL)
            .set("Authorization", "Bearer " +studentToken)
            .send({ eventId: 999999 });

        expect(res.statusCode).toBe(404);
    });

    test("Closed event registration should return 400", async () => {
        db.prepare(`
            UPDATE events SET status = 'closed'
            WHERE eventId = ?
        `).run(eventId);

        const res = await registerTicket();

        expect(res.statusCode).toBe(400);
    });

    test("Full event capacity should return 409", async () => {
        db.prepare(`
            UPDATE events SET capacity = 1
            WHERE eventId = ?
        `).run(eventId);

        const first = await registerTicket();
        expect(first.statusCode).toBe(201);

        const second = await registerTicket(secondStudentToken);

        expect(second.statusCode).toBe(409);
    });
    test("Concurrent registrations for capacity 1 should return one 201 and one 409", async () => {
        db.prepare(`
            UPDATE events SET capacity = 1
            WHERE eventId = ?
        `).run(eventId);

        const [first, second] = await Promise.all([
            registerTicket(studentToken),
            registerTicket(secondStudentToken)
        ]);

        const statuses = [first.statusCode, second.statusCode].sort((a, b) => a - b);
        expect(statuses).toEqual([201, 409]);

        const countRow = db.prepare(`
            SELECT COUNT(*) AS cnt FROM registrations
            WHERE eventId = ? AND status = 'confirmed'
        `).get(eventId);
        expect(countRow.cnt).toBe(1);
    });
    test("Duplicate registration should return 409", async () => {
        const first = await registerTicket();
        expect(first.statusCode).toBe(201);

        const second = await registerTicket();

        expect(second.statusCode).toBe(409);
    });
});

describe("QR Ticket Generation Tests", () => {

    test("Registration should generate a valid QR ticket", async () => {
        const res = await registerTicket();

        expect(res.statusCode).toBe(201);
        expect(res.body.ticketId).toBeDefined();
        expect(res.body.qrToken).toEqual(expect.any(String));
        expect(res.body.qrToken.length).toBeGreaterThan(0);
        expect(res.body.qrImageBase64).toEqual(expect.any(String));
        expect(res.body.qrImageBase64.length).toBeGreaterThan(0);
        expect(res.body.ticketStatus).toBe("valid");

        const ticket = db.prepare(`
            SELECT * FROM tickets WHERE ticketId = ?
        `).get(res.body.ticketId);

        expect(ticket.registrationId).toBe(res.body.registrationId);
        expect(ticket.qrToken).toBe(res.body.qrToken);
        expect(ticket.status).toBe("valid");
    });

    test("Different registrations should generate unique QR tokens", async () => {
        const first = await registerTicket();
        const second = await registerTicket(secondStudentToken);

        expect(first.statusCode).toBe(201);
        expect(second.statusCode).toBe(201);
        expect(first.body.qrToken).not.toBe(second.body.qrToken);
    });
});

describe("Ticket Verification Tests", () => {

    test("Valid ticket verification should return 200", async () => {
        const registration = await registerTicket();
        expect(registration.statusCode).toBe(201);

        const res = await verifyTicket(registration.body.qrToken);

        expect(res.statusCode).toBe(200);
        expect(res.body.valid).toBe(true);
        expect(res.body.ticketStatus).toBe("used");

        const ticket = db.prepare(`
            SELECT status FROM tickets WHERE ticketId = ?
        `).get(registration.body.ticketId);

        expect(ticket.status).toBe("used");
    });

    test("Student should not be authorized to verify tickets", async () => {
        const registration = await registerTicket();
        expect(registration.statusCode).toBe(201);

        const res = await verifyTicket(
            registration.body.qrToken,
            studentToken
        );

        expect(res.statusCode).toBe(403);
    });

    test("Missing QR token should return 400", async () => {
        const res = await request(app)
            .post(verifyURL)
            .set("Authorization", "Bearer " +organizerToken)
            .send({});

        expect(res.statusCode).toBe(400);
    });

    test("Unknown QR token should return 404", async () => {
        const res = await verifyTicket("unknown-qr-token");

        expect(res.statusCode).toBe(404);
    });

    test("Cancelled ticket should return 400", async () => {
        const registration = await registerTicket();
        expect(registration.statusCode).toBe(201);

        db.prepare(`
            UPDATE tickets SET status = 'invalid'
            WHERE ticketId = ?
        `).run(registration.body.ticketId);

        const res = await verifyTicket(registration.body.qrToken);

        expect(res.statusCode).toBe(400);
    });

    test("Already used ticket should return 409", async () => {
        const registration = await registerTicket();
        expect(registration.statusCode).toBe(201);

        const first = await verifyTicket(registration.body.qrToken);
        expect(first.statusCode).toBe(200);

        const second = await verifyTicket(registration.body.qrToken);

        expect(second.statusCode).toBe(409);
    });

    test("Inactive registration should return 400", async () => {
        const registration = await registerTicket();
        expect(registration.statusCode).toBe(201);

        db.prepare(`
            UPDATE registrations SET status = 'cancelled'
            WHERE registrationId = ?
        `).run(registration.body.registrationId);

        const res = await verifyTicket(registration.body.qrToken);

        expect(res.statusCode).toBe(400);
    });

    test("Successful verification should create attendance record", async () => {
        const registration = await registerTicket();
        expect(registration.statusCode).toBe(201);

        const res = await verifyTicket(registration.body.qrToken);

        expect(res.statusCode).toBe(200);
        expect(res.body.attendanceId).toBeDefined();

        const attendance = db.prepare(`
            SELECT * FROM attendance
            WHERE ticketId = ?
        `).get(registration.body.ticketId);

        expect(attendance.status).toBe("present");
        expect(attendance.studentId).toBe(studentId);
        expect(attendance.eventId).toBe(eventId);
        expect(attendance.verifyingOrganizerId).toBe(organizerId);
    });

    test("Another organizer should not be authorized to verify tickets for this event", async () => {
        const otherOrganizerId = createUser(
            "Other Organizer",
            "other.organizer@example.com",
            "organizer"
        );
        const otherOrganizerToken = createToken(otherOrganizerId, "organizer");

        const registration = await registerTicket();
        expect(registration.statusCode).toBe(201);

        const res = await verifyTicket(
            registration.body.qrToken,
            otherOrganizerToken
        );

        expect(res.statusCode).toBe(403);

        const ticket = db.prepare(`
            SELECT status FROM tickets WHERE ticketId = ?
        `).get(registration.body.ticketId);
        expect(ticket.status).toBe("valid");

        const attendance = db.prepare(`
            SELECT * FROM attendance WHERE ticketId = ?
        `).get(registration.body.ticketId);
        expect(attendance).toBeUndefined();
    });
});

afterAll(() => {
    db.close();
});
