
process.env.JWT_SECRET = "campusevent-automated-test-secret";

const request = require("supertest");
const jwt = require("jsonwebtoken");
const app = require("../app");
const db = require("../database/db");

describe("Event API Tests", () => {

    let studentToken;
    let organizerToken;
    let otherOrganizerToken;

    function createUser(name, email, role) {
        const result = db.prepare(`
            INSERT INTO users
            (name, email, passwordHash, role, status)
            VALUES (?, ?, ?, ?, ?)
        `).run(
            name,
            email,
            "test-password-hash",
            role,
            "active"
        );

        return jwt.sign(
            {
                userId: Number(result.lastInsertRowid),
                role: role
            },
            process.env.JWT_SECRET,
            { expiresIn: "1h" }
        );
    }

    const validEvent = {
        title: "Software Engineering Workshop",
        description: "Automated test event",
        category: "Technology",
        location: "Campus Hall",
        date: "2026-12-20",
        time: "10:00",
        endTime: "12:00",
        capacity: 50
    };

    beforeAll(() => {
        studentToken = createUser(
            "Test Student",
            "student@example.com",
            "student"
        );

        organizerToken = createUser(
            "Test Organizer",
            "organizer@example.com",
            "club_representative"
        );

        otherOrganizerToken = createUser(
            "Other Organizer",
            "other@example.com",
            "club_representative"
        );
    });

    async function createEvent() {
        const response = await request(app)
            .post("/api/v1/events")
            .set("Authorization", `Bearer ${organizerToken}`)
            .send(validEvent);

        expect(response.statusCode).toBe(201);

        return response.body;
    }

    test("GET / should return status 200", async () => {
        const response = await request(app).get("/");

        expect(response.statusCode).toBe(200);
    });

    test("GET /api/v1/events should return an array", async () => {
        const response = await request(app)
            .get("/api/v1/events");

        expect(response.statusCode).toBe(200);
        expect(Array.isArray(response.body)).toBe(true);
    });

    test("Invalid event ID should return 400", async () => {
        const response = await request(app)
            .get("/api/v1/events/abc");

        expect(response.statusCode).toBe(400);
    });

    test("Nonexistent event should return 404", async () => {
        const response = await request(app)
            .get("/api/v1/events/999999");

        expect(response.statusCode).toBe(404);
    });

    test("Unauthorized user should return 401", async () => {
        const response = await request(app)
            .post("/api/v1/events")
            .send(validEvent);

        expect(response.statusCode).toBe(401);
    });

    test("Student should return 403", async () => {
        const response = await request(app)
            .post("/api/v1/events")
            .set("Authorization", `Bearer ${studentToken}`)
            .send(validEvent);

        expect(response.statusCode).toBe(403);
    });

    test("Club representative should create an event", async () => {
        const event = await createEvent();

        expect(event.title).toBe(validEvent.title);

        const savedEvent = db.prepare(`
            SELECT capacity FROM events
            WHERE eventId = ?
        `).get(event.id);

        expect(savedEvent.capacity).toBe(50);
    });

    test.each([
        ["Invalid capacity", { capacity: -10 }],
        ["Missing title", { title: "" }],
        ["Invalid date", { date: "invalid-date" }],
        ["Invalid time range", { endTime: "09:00" }]
    ])("%s should return 400", async (title, invalidData) => {

        const response = await request(app)
            .post("/api/v1/events")
            .set("Authorization", `Bearer ${organizerToken}`)
            .send({
                ...validEvent,
                ...invalidData
            });

        expect(response.statusCode).toBe(400);
    });

    test("Search should return matching events", async () => {
        await createEvent();

        const response = await request(app)
            .get("/api/v1/events")
            .query({ search: "Software Engineering" });

        expect(response.statusCode).toBe(200);
        expect(response.body.length).toBeGreaterThan(0);

        expect(response.body[0].title)
            .toContain("Software Engineering");
    });

    test("Search should return an empty array", async () => {
        const response = await request(app)
            .get("/api/v1/events")
            .query({ search: "NonexistentXYZ123" });

        expect(response.statusCode).toBe(200);
        expect(response.body).toEqual([]);
    });

    test("Existing event should return 200", async () => {
        const event = await createEvent();

        const response = await request(app)
            .get(`/api/v1/events/${event.id}`);

        expect(response.statusCode).toBe(200);
        expect(response.body.id).toBe(event.id);
        expect(response.body.title).toBe(event.title);
    });

    test("Invalid token should return 403", async () => {
        const response = await request(app)
            .post("/api/v1/events")
            .set("Authorization", "Bearer invalid-token")
            .send(validEvent);

        expect(response.statusCode).toBe(403);
    });

    test("Organizer should update own event", async () => {
        const event = await createEvent();

        const response = await request(app)
            .put(`/api/v1/events/${event.id}`)
            .set("Authorization", `Bearer ${organizerToken}`)
            .send({
                ...validEvent,
                title: "Updated Workshop"
            });

        expect(response.statusCode).toBe(200);
        expect(response.body.title).toBe("Updated Workshop");

        const savedEvent = db.prepare(`
            SELECT name FROM events
            WHERE eventId = ?
        `).get(event.id);

        expect(savedEvent.name).toBe("Updated Workshop");
    });

    test("Organizer cannot update another organizer's event", async () => {
        const event = await createEvent();

        const response = await request(app)
            .put(`/api/v1/events/${event.id}`)
            .set("Authorization", `Bearer ${otherOrganizerToken}`)
            .send(validEvent);

        expect(response.statusCode).toBe(403);
    });

    test("Student cannot update an event", async () => {
        const event = await createEvent();

        const response = await request(app)
            .put(`/api/v1/events/${event.id}`)
            .set("Authorization", `Bearer ${studentToken}`)
            .send(validEvent);

        expect(response.statusCode).toBe(403);
    });

    test("Updating without a token should return 401", async () => {
        const event = await createEvent();

        const response = await request(app)
            .put(`/api/v1/events/${event.id}`)
            .send(validEvent);

        expect(response.statusCode).toBe(401);
    });

    test("Updating nonexistent event should return 404", async () => {
        const response = await request(app)
            .put("/api/v1/events/999999")
            .set("Authorization", `Bearer ${organizerToken}`)
            .send(validEvent);

        expect(response.statusCode).toBe(404);
    });
});
