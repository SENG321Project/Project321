
function requireEventOrganizer(req, res, next) {

    if (!req.user) {
        return res.status(401).json({
            message: "Authentication required."
        });
    }

    const allowedRoles = [
        "club_representative"
    ];

    if (!allowedRoles.includes(req.user.role)) {
        return res.status(403).json({
            message: "You are not authorized to manage events."
        });
    }

    next();
}

module.exports = requireEventOrganizer;
