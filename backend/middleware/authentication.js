
const jwt = require("jsonwebtoken");
const db = require("../database/db");

const JWT_SECRET = process.env.JWT_SECRET;

function authenticateToken(req, res, next) {
    const authHeader = req.headers.authorization;

    const token = authHeader && authHeader.startsWith("Bearer ")
        ? authHeader.split(" ")[1]
        : null;

    if (!token) {
        return res.status(401).json({
            message: "Authentication token is required."
        });
    }

    if (!JWT_SECRET) {
        return res.status(500).json({
            message: "JWT secret is not configured."
        });
    }

    try {
        const decoded = jwt.verify(token, JWT_SECRET);

        const user = db.prepare(`
            SELECT userId, name, email, role, status
            FROM users
            WHERE userId = ?
        `).get(decoded.userId);

        if (!user || user.status !== "active") {
            return res.status(403).json({
                message: "User not found or account is inactive."
            });
        }

        req.user = user;
        next();

    } catch (error) {
        return res.status(403).json({
            message: "Invalid or expired token."
        });
    }
}

module.exports = authenticateToken;
