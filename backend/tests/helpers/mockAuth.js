
function mockAuth(user) {

    return (req, res, next) => {

        if (user) {
            req.user = user;
        }

        next();
    };
}

module.exports = mockAuth;
