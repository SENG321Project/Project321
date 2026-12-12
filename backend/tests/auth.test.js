process.env.NODE_ENV = "test";
process.env.JWT_SECRET = "campusevent-test-secret";

const request = require("supertest");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const app = require("../app");
const db = require("../database/db");

describe("Authentication API Tests", () => {

    const validUser = {
        name: "Test Student",
        email: "student@example.com",
        password: "Password123"
    };

    beforeEach(() => {
        db.prepare("DELETE FROM users").run();
    });

    afterAll(() => {
        db.close();
    });

    async function registerUser() {
        return request(app)
            .post("/api/v1/auth/register")
            .send(validUser);
    }

    test("Successful user registration", async () => {
        const response = await registerUser();

        expect(response.statusCode).toBe(201);
        expect(response.body.userId).toBeDefined();
    });

    test("Password should be stored as a hash", async () => {
        await registerUser();

        const user = db.prepare(
            "SELECT * FROM users WHERE email = ?"
        ).get(validUser.email);

        expect(user.passwordHash)
            .not.toBe(validUser.password);

        expect(bcrypt.compareSync(
            validUser.password,
            user.passwordHash
        )).toBe(true);
    });

    test("Duplicate email should return 409", async () => {
        await registerUser();
        const response = await registerUser();

        expect(response.statusCode).toBe(409);
    });

    test.each([
        { name: "" },
        { email: "" },
        { password: "123" },
        { password: "" }
    ])("Invalid registration data: %j", async (data) => {
        const response = await request(app)
            .post("/api/v1/auth/register")
            .send({ ...validUser, ...data });

        expect(response.statusCode).toBe(400);
    });

    test("Successful login should return JWT", async () => {
        await registerUser();

        const response = await request(app)
            .post("/api/v1/auth/login")
            .send({
                email: validUser.email,
                password: validUser.password
            });

        expect(response.statusCode).toBe(200);
        expect(response.body.token).toBeDefined();

        const decoded = jwt.verify(
            response.body.token,
            process.env.JWT_SECRET
        );

        expect(decoded.role).toBe("student");
        expect(decoded.userId)
            .toBe(response.body.user.userId);
    });

    test("Wrong password should return 401", async () => {
        await registerUser();

        const response = await request(app)
            .post("/api/v1/auth/login")
            .send({
                email: validUser.email,
                password: "WrongPassword"
            });

        expect(response.statusCode).toBe(401);
    });

    test("Unknown email should return 401", async () => {
        const response = await request(app)
            .post("/api/v1/auth/login")
            .send({
                email: "unknown@example.com",
                password: validUser.password
            });

        expect(response.statusCode).toBe(401);
    });

    test("Missing login data should return 400", async () => {
        const response = await request(app)
            .post("/api/v1/auth/login")
            .send({});

        expect(response.statusCode).toBe(400);
    });

    test("Inactive account should return 403", async () => {
        await registerUser();

        db.prepare(
            "UPDATE users SET status = 'inactive' WHERE email = ?"
        ).run(validUser.email);

        const response = await request(app)
            .post("/api/v1/auth/login")
            .send({
                email: validUser.email,
                password: validUser.password
            });

        expect(response.statusCode).toBe(403);
    });
  
 });
