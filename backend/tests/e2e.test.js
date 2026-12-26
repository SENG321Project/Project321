process.env.NODE_ENV = "test";
process.env.JWT_SECRET = "campusevent-e2e-test-secret";

const request = require("supertest");
const app = require("../app");
const db = require("../database/db");

const password = "Test12345";

async function createUser(name, email, role = "student") {
    const registration = await request(app)
        .post("/api/v1/auth/register")
        .send({ name, email, password });

    expect(registration.status).toBe(201);

    const user = db.prepare(
        "SELECT * FROM users WHERE email = ?"
    ).get(email);

    expect(user).toBeDefined();

    if (role !== "student") {
        db.prepare(
            "UPDATE users SET role = ? WHERE userId = ?"
        ).run(role, user.userId);
    }

    const login = await request(app)
        .post("/api/v1/auth/login")
        .send({ email, password });

    expect(login.status).toBe(200);
    expect(login.body.token).toBeTruthy();

    return {
        id: user.userId,
        token: login.body.token
    };
}

async function createEvent(organizer, capacity = 2) {
    const response = await request(app)
        .post("/api/v1/events")
        .set("Authorization", "Bearer " + organizer.token)
        .send({
            title: "E2E Campus Workshop",
            description: "CampusEvent integration test",
            category: "Technology",
            location: "University Campus",
            date: "2027-01-15",
            time: "10:00",
            endTime: "12:00",
            capacity
        });

    expect(response.status).toBe(201);
    expect(response.body.id).toBeDefined();

    return response.body.id;
}

async function registerForEvent(student, eventId) {
    return request(app)
        .post("/api/v1/tickets/register")
        .set("Authorization", "Bearer " + student.token)
        .send({ eventId });
}

async function verifyTicket(user, qrToken) {
    return request(app)
        .post("/api/v1/tickets/verify")
        .set("Authorization", "Bearer " + user.token)
        .send({ qrToken });
}

describe("CampusEvent Integration and E2E Tests", () => {

    let organizer;
    let student;
    let secondStudent;

    beforeEach(async () => {
        db.exec(`
            DELETE FROM attendance;
            DELETE FROM tickets;
            DELETE FROM registrations;
            DELETE FROM events;
            DELETE FROM users;
        `);

        organizer = await createUser(
            "E2E Organizer",
            "organizer@e2e.test",
            "club_representative"
        );

        student = await createUser(
            "E2E Student",
            "student@e2e.test"
        );

        secondStudent = await createUser(
            "Second Student",
            "student2@e2e.test"
        );
    });

    afterAll(() => {
        db.close();
    });

    test("Complete workflow from event creation to attendance", async () => {
        const eventId = await createEvent(organizer);

        const event = await request(app)
            .get("/api/v1/events/" + eventId);

        expect(event.status).toBe(200);
        expect(event.body.id).toBe(eventId);

        const registration = await registerForEvent(
            student, eventId
        );

        expect(registration.status).toBe(201);
        expect(registration.body.registrationId).toBeDefined();
        expect(registration.body.ticketId).toBeDefined();
        expect(registration.body.qrToken).toBeTruthy();
        expect(registration.body.qrImageBase64).toBeTruthy();
        expect(registration.body.ticketStatus).toBe("valid");

        const storedRegistration = db.prepare(
            "SELECT * FROM registrations WHERE registrationId = ?"
        ).get(registration.body.registrationId);

        expect(storedRegistration.studentId).toBe(student.id);
        expect(storedRegistration.eventId).toBe(eventId);
        expect(storedRegistration.status).toBe("confirmed");

        const verification = await verifyTicket(
            organizer,
            registration.body.qrToken
        );

        expect(verification.status).toBe(200);
        expect(verification.body.valid).toBe(true);
        expect(verification.body.ticketStatus).toBe("used");
        expect(verification.body.studentId).toBe(student.id);
        expect(verification.body.eventId).toBe(eventId);

        const ticket = db.prepare(
            "SELECT * FROM tickets WHERE ticketId = ?"
        ).get(registration.body.ticketId);

        expect(ticket.status).toBe("used");

        const attendance = db.prepare(
            "SELECT * FROM attendance WHERE ticketId = ?"
        ).get(registration.body.ticketId);

        expect(attendance.studentId).toBe(student.id);
        expect(attendance.eventId).toBe(eventId);
        expect(attendance.verifyingOrganizerId).toBe(organizer.id);
        expect(attendance.status).toBe("present");
    });

    test("Reject duplicate event registration", async () => {
        const eventId = await createEvent(organizer);

        const first = await registerForEvent(student, eventId);
        expect(first.status).toBe(201);

        const duplicate = await registerForEvent(student, eventId);
        expect(duplicate.status).toBe(409);

        const count = db.prepare(
            "SELECT COUNT(*) AS cnt FROM registrations WHERE eventId = ?"
        ).get(eventId);

        expect(count.cnt).toBe(1);
    });

    test("Reject registration when event capacity is full", async () => {
        const eventId = await createEvent(organizer, 1);

        const first = await registerForEvent(student, eventId);
        expect(first.status).toBe(201);

        const second = await registerForEvent(secondStudent, eventId);
        expect(second.status).toBe(409);

        const count = db.prepare(
            "SELECT COUNT(*) AS cnt FROM registrations WHERE eventId = ?"
        ).get(eventId);

        expect(count.cnt).toBe(1);
    });

    test("Reject repeated QR verification", async () => {
        const eventId = await createEvent(organizer);

        const registration = await registerForEvent(student, eventId);
        expect(registration.status).toBe(201);

        const qrToken = registration.body.qrToken;

        const first = await verifyTicket(organizer, qrToken);
        expect(first.status).toBe(200);

        const second = await verifyTicket(organizer, qrToken);
        expect(second.status).toBe(409);

        const count = db.prepare(
            "SELECT COUNT(*) AS cnt FROM attendance WHERE ticketId = ?"
        ).get(registration.body.ticketId);

        expect(count.cnt).toBe(1);
    });

    test("Reject QR verification by a student", async () => {
        const eventId = await createEvent(organizer);

        const registration = await registerForEvent(student, eventId);
        expect(registration.status).toBe(201);

        const verification = await verifyTicket(
            secondStudent,
            registration.body.qrToken
        );

        expect(verification.status).toBe(403);

        const ticket = db.prepare(
            "SELECT * FROM tickets WHERE ticketId = ?"
        ).get(registration.body.ticketId);

        expect(ticket.status).toBe("valid");
    });

    test("Reject registration without authentication", async () => {
        const eventId = await createEvent(organizer);

        const response = await request(app)
            .post("/api/v1/tickets/register")
            .send({ eventId });

        expect(response.status).toBe(401);
    });

    test("Generate unique QR tokens for different students", async () => {
        const eventId = await createEvent(organizer);

        const first = await registerForEvent(student, eventId);
        const second = await registerForEvent(secondStudent, eventId);

        expect(first.status).toBe(201);
        expect(second.status).toBe(201);

        expect(first.body.qrToken).toBeTruthy();
        expect(second.body.qrToken).toBeTruthy();

        expect(first.body.qrToken).not.toBe(second.body.qrToken);
    });

    test("Reject unknown QR token", async () => {
        const response = await verifyTicket(
            organizer,
            "unknown-e2e-qr-token"
        );

        expect(response.status).toBe(404);
    });

});