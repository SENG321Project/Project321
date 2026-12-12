process.env.NODE_ENV = "test";
process.env.JWT_SECRET = "campusevent-test-secret";

const request = require("supertest");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const app = require("../app");
const db = require("../database/db");

const registerURL = "/api/v1/auth/register";
const loginURL = "/api/v1/auth/login";

const testUser = {
    name: "Test Student",
    email: "qa@example.com",
    password: "Test12345"
};

describe("Auth API Tests", () => {

    beforeEach(() => {
        db.prepare("DELETE FROM users WHERE email = ?")
            .run(testUser.email);
    });

    test("Successful registration should return 201", async () => {
        const res = await request(app)
            .post(registerURL)
            .send(testUser);

        expect(res.statusCode).toBe(201);
        expect(res.body.userId).toBeDefined();
    });

    test.each(["name", "email", "password"])(
        "Missing %s should return 400",
        async (field) => {
            const data = { ...testUser };
            delete data[field];

            const res = await request(app)
                .post(registerURL)
                .send(data);

            expect(res.statusCode).toBe(400);
        }
    );

    test("Short password should return 400", async () => {
        const res = await request(app)
            .post(registerURL)
            .send({ ...testUser, password: "123" });

        expect(res.statusCode).toBe(400);
    });

    test("Duplicate email should return 409", async () => {
        await request(app)
            .post(registerURL)
            .send(testUser)
            .expect(201);

        const res = await request(app)
            .post(registerURL)
            .send(testUser);

        expect(res.statusCode).toBe(409);
    });

    test("Email should be normalized", async () => {
        const res = await request(app)
            .post(registerURL)
            .send({
                ...testUser,
                email: " QA@EXAMPLE.COM "
            });

        expect(res.statusCode).toBe(201);

        const user = db.prepare(
            "SELECT email FROM users WHERE userId = ?"
        ).get(res.body.userId);

        expect(user.email).toBe(testUser.email);
    });

    test("Password should be stored as a hash", async () => {
        await request(app)
            .post(registerURL)
            .send(testUser)
            .expect(201);

        const user = db.prepare(
            "SELECT passwordHash FROM users WHERE email = ?"
        ).get(testUser.email);

        expect(user.passwordHash).not.toBe(testUser.password);

        expect(
            bcrypt.compareSync(
                testUser.password,
                user.passwordHash
            )
        ).toBe(true);
    });

    test("Successful login should return 200", async () => {
        await request(app)
            .post(registerURL)
            .send(testUser)
            .expect(201);

        const res = await request(app)
            .post(loginURL)
            .send({
                email: testUser.email,
                password: testUser.password
            });

        expect(res.statusCode).toBe(200);
        expect(res.body.token).toBeDefined();
        expect(res.body.user.email).toBe(testUser.email);
        expect(res.body.user.passwordHash).toBeUndefined();
    });

    test("Login should generate a valid JWT", async () => {
        await request(app)
            .post(registerURL)
            .send(testUser)
            .expect(201);

        const res = await request(app)
            .post(loginURL)
            .send({
                email: testUser.email,
                password: testUser.password
            });

        expect(res.statusCode).toBe(200);

        const decoded = jwt.verify(
            res.body.token,
            process.env.JWT_SECRET
        );

        expect(decoded.userId).toBe(res.body.user.userId);
        expect(decoded.role).toBe(res.body.user.role);
    });

    test("Incorrect password should return 401", async () => {
        await request(app)
            .post(registerURL)
            .send(testUser)
            .expect(201);

        const res = await request(app)
            .post(loginURL)
            .send({
                email: testUser.email,
                password: "WrongPassword"
            });

        expect(res.statusCode).toBe(401);
    });

    test("Unregistered email should return 401", async () => {
        const res = await request(app)
            .post(loginURL)
            .send({
                email: "unknown@example.com",
                password: testUser.password
            });

        expect(res.statusCode).toBe(401);
    });

    test("Missing login email should return 400", async () => {
        const res = await request(app)
            .post(loginURL)
            .send({ password: testUser.password });

        expect(res.statusCode).toBe(400);
    });

    test("Missing login password should return 400", async () => {
        const res = await request(app)
            .post(loginURL)
            .send({ email: testUser.email });

        expect(res.statusCode).toBe(400);
    });
});
