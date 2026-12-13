const express = require("express");
const crypto = require("node:crypto");
const QRCode = require("qrcode");
const db = require("../database/db");
const authenticateToken = require("../middleware/authentication");

const router = express.Router();

// POST /api/v1/tickets/register -> Öğrenciyi etkinliğe kaydeder ve QR bilet üretir
router.post("/register", authenticateToken, async (req, res) => {
    const studentId = req.user.role === "student"
        ? req.user.userId
        : (req.body.studentId ?? req.body.student_id ?? req.user.userId);
    const eventId = req.body.eventId ?? req.body.event_id;

    if (!eventId) {
        return res.status(400).json({ message: "eventId is required." });
    }

    try {
        const event = db.prepare(`
            SELECT * FROM events WHERE eventId = ?
        `).get(eventId);

        if (!event) {
            return res.status(404).json({ message: "Event not found." });
        }

        if (event.status !== "open") {
            return res.status(400).json({ message: "Event is not open for registration." });
        }

        const countRow = db.prepare(`
            SELECT COUNT(*) AS cnt
            FROM registrations
            WHERE eventId = ? AND status = 'confirmed'
        `).get(eventId);

        if (countRow && countRow.cnt >= event.capacity) {
            return res.status(409).json({ message: "Event capacity is full." });
        }

        const existing = db.prepare(`
            SELECT registrationId FROM registrations
            WHERE studentId = ? AND eventId = ? AND status = 'confirmed'
        `).get(studentId, eventId);

        if (existing) {
            return res.status(409).json({ message: "Student is already registered for this event." });
        }

        const regResult = db.prepare(`
            INSERT INTO registrations (studentId, eventId, status)
            VALUES (?, ?, 'confirmed')
        `).run(studentId, eventId);

        const registrationId = Number(regResult.lastInsertRowid);
        const qrToken = crypto.randomUUID();

        const ticketResult = db.prepare(`
            INSERT INTO tickets (registrationId, qrToken, status)
            VALUES (?, ?, 'valid')
        `).run(registrationId, qrToken);

        const ticketId = Number(ticketResult.lastInsertRowid);
        const qrBuffer = await QRCode.toBuffer(qrToken);
        const qrImageBase64 = qrBuffer.toString("base64");

        return res.status(201).json({
            message: "Registration successful and QR ticket generated.",
            registrationId,
            ticketId,
            qrToken,
            qrImageBase64,
            ticketStatus: "valid"
        });
    } catch (error) {
        if (error.message && error.message.includes("UNIQUE constraint failed")) {
            return res.status(409).json({ message: "Duplicate registration or ticket conflict." });
        }
        return res.status(500).json({ message: "Failed to register and issue ticket." });
    }
});

// POST /api/v1/tickets/verify -> QR bileti doğrular, tek kullanımlık işaretler ve yoklama açar
router.post("/verify", authenticateToken, (req, res) => {
    const allowedRoles = ["organizer", "club_representative", "administrator"];
    if (!allowedRoles.includes(req.user.role)) {
        return res.status(403).json({ message: "Only authorized organizers can verify tickets." });
    }

    const qrToken = req.body.qrToken ?? req.body.qr_token;
    if (!qrToken) {
        return res.status(400).json({ message: "qrToken is required." });
    }

    try {
        const ticket = db.prepare(`
            SELECT * FROM tickets WHERE qrToken = ?
        `).get(qrToken);

        if (!ticket) {
            return res.status(404).json({ message: "Invalid or unrecognized QR ticket." });
        }

        if (ticket.status === "invalid") {
            return res.status(400).json({ message: "Ticket has been cancelled." });
        }

        if (ticket.status === "used") {
            return res.status(409).json({ message: "Ticket has already been used." });
        }

        const registration = db.prepare(`
            SELECT * FROM registrations WHERE registrationId = ?
        `).get(ticket.registrationId);

        if (!registration || registration.status !== "confirmed") {
            return res.status(400).json({ message: "Associated registration is not active." });
        }

        db.prepare(`
            UPDATE tickets SET status = 'used' WHERE ticketId = ?
        `).run(ticket.ticketId);

        const attResult = db.prepare(`
            INSERT INTO attendance (ticketId, eventId, studentId, verifyingOrganizerId, status)
            VALUES (?, ?, ?, ?, 'present')
        `).run(ticket.ticketId, registration.eventId, registration.studentId, req.user.userId);

        return res.status(200).json({
            valid: true,
            message: "Ticket verified and attendance recorded.",
            attendanceId: Number(attResult.lastInsertRowid),
            eventId: registration.eventId,
            studentId: registration.studentId,
            ticketStatus: "used"
        });
    } catch (error) {
        if (error.message && error.message.includes("UNIQUE constraint failed")) {
            return res.status(409).json({ message: "Attendance already recorded for this ticket." });
        }
        return res.status(500).json({ message: "Failed to verify ticket." });
    }
});

module.exports = router;
