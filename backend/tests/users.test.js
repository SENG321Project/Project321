process.env.NODE_ENV = "test";
process.env.JWT_SECRET = "campusevent-test-secret";

const request = require("supertest");
const jwt = require("jsonwebtoken");
const app = require("../app");
const db = require("../database/db");

describe("User Profile API Tests", () => {

    let token;
    let userId;

    beforeEach(() => {
        db.prepare("DELETE FROM users").run();

        const result = db.prepare(`
            INSERT INTO users (name, email, passwordHash)
            VALUES (?, ?, ?)
        `).run(
            "Test Student",
            "student@example.com",
            "test-password-hash"
        );

        userId = Number(result.lastInsertRowid);

        token = jwt.sign(
            { userId, role: "student" },
            process.env.JWT_SECRET,
            { expiresIn: "1h" }
        );
    });

    afterAll(() => {
        db.close();
    });

    test("Authenticated user can access profile", async () => {
        const response = await request(app)
            .get("/api/v1/users/me")
            .set("Authorization", "Bearer " +token);

        expect(response.statusCode).toBe(200);
        expect(response.body.userId).toBe(userId);
        expect(response.body.name).toBe("Test Student");
        expect(response.body.email).toBe("student@example.com");
    });

    test("Profile should not expose password hash", async () => {
        const response = await request(app)
            .get("/api/v1/users/me")
            .set("Authorization", "Bearer " +token);

        expect(response.statusCode).toBe(200);
        expect(response.body.passwordHash).toBeUndefined();
    });

    test("Missing token should return 401", async () => {
        const response = await request(app)
            .get("/api/v1/users/me");

        expect(response.statusCode).toBe(401);
    });

    test("Invalid token should return 403", async () => {
        const response = await request(app)
            .get("/api/v1/users/me")
            .set("Authorization", "Bearer invalid-token");

        expect(response.statusCode).toBe(403);
    });

    test("Inactive user should return 403", async () => {
        db.prepare(
            "UPDATE users SET status = 'inactive' WHERE userId = ?"
        ).run(userId);

        const response = await request(app)
            .get("/api/v1/users/me")
            .set("Authorization", "Bearer " +token);

        expect(response.statusCode).toBe(403);
    });

    test("Deleted user should return 403", async () => {
        db.prepare(
            "DELETE FROM users WHERE userId = ?"
        ).run(userId);

        const response = await request(app)
            .get("/api/v1/users/me")
            .set("Authorization", "Bearer "+token);

        expect(response.statusCode).toBe(403);
    });

});
