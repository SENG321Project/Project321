const express = require("express");
const crypto = require("node:crypto");
const QRCode = require("qrcode");
const db = require("../database/db");
const authenticateToken = require("../middleware/authentication");

const router = express.Router();
const VERIFIER_ROLES = new Set(["organizer", "club_representative", "administrator"]);

router.post("/register", authenticateToken, async (req, res) => {
  const eventId = Number(req.body.eventId ?? req.body.event_id);
  if (!eventId || Number.isNaN(eventId)) {
    return res.status(400).json({ message: "Valid eventId is required." });
  }

  const targetStudentId = req.user.role === "student"
    ? req.user.userId
    : Number(req.body.studentId ?? req.body.student_id ?? req.user.userId);

  try {
    const event = db.prepare("SELECT * FROM events WHERE eventId = ?").get(eventId);
    if (!event) return res.status(404).json({ message: "Event not found." });
    if (event.status !== "open") return res.status(400).json({ message: "Event is not open." });

    const duplicate = db
      .prepare("SELECT registrationId FROM registrations WHERE studentId = ? AND eventId = ?")
      .get(targetStudentId, eventId);
    if (duplicate) return res.status(409).json({ message: "Duplicate registration." });

    const count = db
      .prepare("SELECT COUNT(*) AS count FROM registrations WHERE eventId = ? AND status = 'confirmed'")
      .get(eventId).count;
    if (count >= event.capacity) return res.status(409).json({ message: "Event capacity is full." });

    const qrToken = crypto.randomUUID();
    const qrImageBase64 = await QRCode.toDataURL(qrToken);

    db.exec("BEGIN IMMEDIATE");
    try {
      const reg = db
        .prepare("INSERT INTO registrations (studentId, eventId, status) VALUES (?, ?, 'confirmed')")
        .run(targetStudentId, eventId);
      const ticket = db
        .prepare("INSERT INTO tickets (registrationId, qrToken, status) VALUES (?, ?, 'valid')")
        .run(Number(reg.lastInsertRowid), qrToken);
      db.exec("COMMIT");

      return res.status(201).json({
        registrationId: Number(reg.lastInsertRowid),
        ticketId: Number(ticket.lastInsertRowid),
        qrToken,
        qrImageBase64,
        ticketStatus: "valid"
      });
    } catch (err) {
      db.exec("ROLLBACK");
      throw err;
    }
  } catch (err) {
    return res.status(500).json({ message: "Ticket registration failed." });
  }
});

router.post("/verify", authenticateToken, (req, res) => {
  if (!VERIFIER_ROLES.has(req.user.role)) {
    return res.status(403).json({ message: "Forbidden role." });
  }

  const qrToken = req.body.qrToken ?? req.body.qr_token;
  if (!qrToken) return res.status(400).json({ message: "qrToken is required." });

  try {
    const ticket = db.prepare("SELECT * FROM tickets WHERE qrToken = ?").get(qrToken);
    if (!ticket) return res.status(404).json({ message: "Unknown QR token." });
    if (ticket.status === "used") return res.status(409).json({ message: "Ticket already used." });

    const reg = db.prepare("SELECT * FROM registrations WHERE registrationId = ?").get(ticket.registrationId);
    if (!reg || reg.status !== "confirmed") {
      return res.status(400).json({ message: "Inactive registration." });
    }

    db.exec("BEGIN IMMEDIATE");
    try {
      const updated = db
        .prepare("UPDATE tickets SET status = 'used' WHERE ticketId = ? AND status = 'valid'")
        .run(ticket.ticketId);
      if (updated.changes === 0) {
        db.exec("ROLLBACK");
        return res.status(409).json({ message: "Ticket already used." });
      }

      const attendance = db
        .prepare("INSERT INTO attendance (ticketId, eventId, studentId, verifyingOrganizerId, status) VALUES (?, ?, ?, ?, 'present')")
        .run(ticket.ticketId, reg.eventId, reg.studentId, req.user.userId);
      db.exec("COMMIT");

      return res.status(200).json({
        valid: true,
        attendanceId: Number(attendance.lastInsertRowid),
        eventId: reg.eventId,
        studentId: reg.studentId,
        ticketStatus: "used"
      });
    } catch (err) {
      db.exec("ROLLBACK");
      throw err;
    }
  } catch (err) {
    return res.status(500).json({ message: "Ticket verification failed." });
  }
});

module.exports = router;