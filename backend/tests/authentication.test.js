process.env.NODE_ENV = "test";
process.env.JWT_SECRET = "campusevent-test-secret";

jest.mock("jsonwebtoken", () => ({
    verify: jest.fn()
}));

jest.mock("../database/db", () => ({
    prepare: jest.fn()
}));

const jwt = require("jsonwebtoken");
const db = require("../database/db");
const authenticateToken = require("../middleware/authentication");

describe("Authentication Middleware Unit Tests", () => {

    let req;
    let res;
    let next;
    let getUser;

    beforeEach(() => {
        jest.resetAllMocks();

        req = {
            headers: {
                authorization: "Bearer test-token"
            }
        };

        res = {
            status: jest.fn().mockReturnThis(),
            json: jest.fn()
        };

        next = jest.fn();

        getUser = jest.fn();

        db.prepare.mockReturnValue({
            get: getUser
        });

        jwt.verify.mockReturnValue({
            userId: 1
        });
    });

    test("Missing token returns 401", () => {
        delete req.headers.authorization;

        authenticateToken(req, res, next);

        expect(res.status).toHaveBeenCalledWith(401);
        expect(next).not.toHaveBeenCalled();
    });

    test("Invalid authorization format returns 401", () => {
        req.headers.authorization = "test-token";

        authenticateToken(req, res, next);

        expect(res.status).toHaveBeenCalledWith(401);
        expect(next).not.toHaveBeenCalled();
    });

    test("Invalid token returns 403", () => {
        jwt.verify.mockImplementation(() => {
            throw new Error("Invalid token");
        });

        authenticateToken(req, res, next);

        expect(res.status).toHaveBeenCalledWith(403);
        expect(next).not.toHaveBeenCalled();
    });

    test("Expired token returns 403", () => {
        jwt.verify.mockImplementation(() => {
            throw new Error("Token expired");
        });

        authenticateToken(req, res, next);

        expect(res.status).toHaveBeenCalledWith(403);
        expect(next).not.toHaveBeenCalled();
    });

    test("Unknown user returns 403", () => {
        getUser.mockReturnValue(undefined);

        authenticateToken(req, res, next);

        expect(res.status).toHaveBeenCalledWith(403);
        expect(next).not.toHaveBeenCalled();
    });

    test("Inactive user returns 403", () => {
        getUser.mockReturnValue({
            userId: 1,
            status: "inactive"
        });

        authenticateToken(req, res, next);

        expect(res.status).toHaveBeenCalledWith(403);
        expect(next).not.toHaveBeenCalled();
    });

    test("Valid token and active user allow access", () => {
        const user = {
            userId: 1,
            role: "student",
            status: "active"
        };

        getUser.mockReturnValue(user);

        authenticateToken(req, res, next);

        expect(jwt.verify).toHaveBeenCalledWith(
            "test-token",
            process.env.JWT_SECRET
        );

        expect(getUser).toHaveBeenCalledWith(1);
        expect(req.user).toEqual(user);
        expect(next).toHaveBeenCalledTimes(1);
        expect(res.status).not.toHaveBeenCalled();
    });

});
