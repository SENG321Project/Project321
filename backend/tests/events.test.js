const request = require("supertest");
const app = require("../app");
const express = require("express");
const mockAuth = require("./helpers/mockAuth");
const db = require("../database/db");

describe("Event API Tests", () => {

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
            .send({
                name: "Test Event",
                description: "Test Description",
                category: "Technology",
                location: "Campus Hall",
                date: "2026-12-20",
                startTime: "10:00",
                endTime: "12:00",
                capacity: 50
            });

        expect(response.statusCode).toBe(401);
    });
    test("Student should return 403", async () => {

        const testApp = express();

        testApp.use(mockAuth({
            userId: 1,
            role: "student"
        }));

        testApp.use(app);

        const response = await request(testApp)
            .post("/api/v1/events")
            .send({
                name: "Student Event",
                description: "Test Description",
                category: "Technology",
                location: "Campus Hall",
                date: "2026-12-20",
                startTime: "10:00",
                endTime: "12:00",
                capacity: 50
            });

        expect(response.statusCode).toBe(403);
    });
    test("Club representative should create an event", async () => {

        const result = db.prepare(`
            INSERT INTO users
            (name, email, passwordHash, role, status)
            VALUES (?, ?, ?, ?, ?)
        `).run(
            "Test Organizer",
            "organizer@example.com",
            "test-password-hash",
            "club_representative",
            "active"
        );

        const testApp = express();

        testApp.use(mockAuth({
            userId: Number(result.lastInsertRowid),
            role: "club_representative"
        }));

        testApp.use(app);

        const response = await request(testApp)
            .post("/api/v1/events")
            .send({
                title: "Software Engineering Workshop",
                description: "Automated test event",
                category: "Technology",
                location: "Campus Hall",
                date: "2026-12-20",
                time: "10:00",
                endTime: "12:00",
                capacity: 50
            });

        expect(response.statusCode).toBe(201);

expect(response.body.title).toBe(
    "Software Engineering Workshop"
);

const savedEvent = db.prepare(`
    SELECT capacity FROM events
    WHERE eventId = ?
`).get(response.body.id);

expect(savedEvent.capacity).toBe(50);
    });
    test.each([
        ["Invalid capacity", { capacity: -10 }],
        ["Missing title", { title: "" }],
        ["Invalid date", { date: "invalid-date" }],
        ["Invalid time range", { endTime: "09:00" }]
    ])("%s should return 400", async (title, invalidData) => {

        const result = db.prepare(`
            INSERT INTO users
            (name, email, passwordHash, role, status)
            VALUES (?, ?, ?, ?, ?)
        `).run(
            "Validation Organizer",
            `validation-${title.replaceAll(" ", "-")}@example.com`,
            "test-password-hash",
            "club_representative",
            "active"
        );

        const testApp = express();

        testApp.use(mockAuth({
            userId: Number(result.lastInsertRowid),
            role: "club_representative"
        }));

        testApp.use(app);

        const response = await request(testApp)
            .post("/api/v1/events")
            .send({
                name: "Validation Event",
                description: "Test Description",
                category: "Technology",
                location: "Campus Hall",
                date: "2026-12-20",
                startTime: "10:00",
                endTime: "12:00",
                capacity: 50,
                ...invalidData
            });

        expect(response.statusCode).toBe(400);
    });
    test("Search should return matching events", async () => {

        const response = await request(app)
            .get("/api/v1/events")
            .query({ search: "Software Engineering" });

        expect(response.statusCode).toBe(200);
        expect(response.body.length).toBeGreaterThan(0);

        expect(response.body[0].title).toContain(
    "Software Engineering"
);
    });

    test("Search should return an empty array", async () => {

        const response = await request(app)
            .get("/api/v1/events")
            .query({ search: "NonexistentXYZ123" });

        expect(response.statusCode).toBe(200);
        expect(response.body).toEqual([]);
    });

    test("Existing event should return 200", async () => {

        const event = db.prepare(
            "SELECT * FROM events LIMIT 1"
        ).get();

        expect(event).toBeDefined();

        const response = await request(app)
            .get(`/api/v1/events/${event.eventId}`);

        expect(response.statusCode).toBe(200);
        expect(response.body.id).toBe(event.eventId);
expect(response.body.title).toBe(event.name);
    });
});