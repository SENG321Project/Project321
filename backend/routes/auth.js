
const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const db = require("../database/db");

const router = express.Router();

const JWT_SECRET = process.env.JWT_SECRET;

router.post("/register", (req, res) => {
    const { name, email, password } = req.body ?? {};

    if (
        typeof name !== "string" ||
        typeof email !== "string" ||
        typeof password !== "string" ||
        !name.trim() ||
        !email.trim() ||
        password.length < 8
    ) {
        return res.status(400).json({
            message: "Name, valid email and password (at least 8 characters) are required."
        });
    }

    const normalizedEmail = email.trim().toLowerCase();

    const existingUser = db.prepare(
        "SELECT userId FROM users WHERE email = ?"
    ).get(normalizedEmail);

    if (existingUser) {
        return res.status(409).json({
            message: "Email is already registered."
        });
    }

    const passwordHash = bcrypt.hashSync(password, 10);

    const result = db.prepare(`
        INSERT INTO users (name, email, passwordHash)
        VALUES (?, ?, ?)
    `).run(name.trim(), normalizedEmail, passwordHash);

    return res.status(201).json({
        message: "Registration successful.",
        userId: Number(result.lastInsertRowid)
    });
});

router.post("/login", (req, res) => {
    const { email, password } = req.body ?? {};

    if (
        typeof email !== "string" ||
        typeof password !== "string" ||
        !email.trim() ||
        !password
    ) {
        return res.status(400).json({
            message: "Email and password are required."
        });
    }

    const user = db.prepare(`
        SELECT userId, name, email, passwordHash, role, status
        FROM users
        WHERE email = ?
    `).get(email.trim().toLowerCase());

    if (!user || !bcrypt.compareSync(password, user.passwordHash)) {
        return res.status(401).json({
            message: "Invalid email or password."
        });
    }

    if (user.status !== "active") {
        return res.status(403).json({
            message: "Account is inactive."
        });
    }

    if (!JWT_SECRET) {
        return res.status(500).json({
            message: "JWT secret is not configured."
        });
    }

    const token = jwt.sign(
        { userId: user.userId, role: user.role },
        JWT_SECRET,
        { expiresIn: "1h" }
    );

    return res.status(200).json({
        message: "Login successful.",
        token,
        user: {
            userId: user.userId,
            name: user.name,
            email: user.email,
            role: user.role
        }
    });
});

module.exports = router;
