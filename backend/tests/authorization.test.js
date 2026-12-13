const requireEventOrganizer =
    require("../middleware/authorization");

describe("Authorization Middleware Unit Tests", () => {

    let req;
    let res;
    let next;

    beforeEach(() => {
        req = {};

        res = {
            status: jest.fn().mockReturnThis(),
            json: jest.fn()
        };

        next = jest.fn();
    });

    test("Unauthenticated user returns 401", () => {
        requireEventOrganizer(req, res, next);

        expect(res.status).toHaveBeenCalledWith(401);
        expect(next).not.toHaveBeenCalled();
    });

    test.each([
        "student",
        "administrator",
        "organizer",
        "unknown"
    ])("Unauthorized role %s returns 403", (role) => {
        req.user = { role };

        requireEventOrganizer(req, res, next);

        expect(res.status).toHaveBeenCalledWith(403);
        expect(next).not.toHaveBeenCalled();
    });

    test.each([
        "club_representative"
    ])("Authorized role %s allows access", (role) => {
        req.user = { role };

        requireEventOrganizer(req, res, next);

        expect(next).toHaveBeenCalledTimes(1);
        expect(res.status).not.toHaveBeenCalled();
    });

});
