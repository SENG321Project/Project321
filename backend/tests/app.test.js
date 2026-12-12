process.env.NODE_ENV = "test";
process.env.JWT_SECRET = "campusevent-test-secret";

const request = require("supertest");
const app = require("../app");

describe("CampusEvent Application Tests", () => {

    test("GET / should return status 200", async () => {
        const response = await request(app).get("/");

        expect(response.statusCode).toBe(200);
    });

    test("GET /health should return healthy status", async () => {
        const response = await request(app).get("/health");

        expect(response.statusCode).toBe(200);
        expect(response.body).toEqual({ status: "ok" });
    });

    test("Unknown endpoint should return 404", async () => {
        const response = await request(app)
            .get("/nonexistent-endpoint");

        expect(response.statusCode).toBe(404);
    });

});
