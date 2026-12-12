
const express = require("express");
const db = require("../database/db");
const authenticateToken = require("../middleware/authentication");

const router = express.Router();

router.get("/me", authenticateToken, (req, res) => {
    const user = db.prepare(`
        SELECT userId, name, email, role, status
        FROM users
        WHERE userId = ?
    `).get(req.user.userId);

    if (!user) {
        return res.status(404).json({
            message: "User not found."
        });
    }

    return res.status(200).json(user);
});

module.exports = router;
