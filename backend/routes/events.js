
const express = require("express");
const db = require("../database/db");
const requireEventOrganizer = require("../middleware/authorization");
const authenticateToken = require("../middleware/authentication");

const router = express.Router();
const eventFields = `
    eventId AS id,
    name AS title,
    description,
    date,
    startTime AS time,
    location,
    organizerId
`;



router.get("/", (req, res) => {

    const search = req.query.search;

    let events;

    if (typeof search === "string" && search.trim() !== "") {

        const keyword = "%" + search.trim() + "%";

        events = db.prepare(`
            SELECT ${eventFields} FROM events
            WHERE name LIKE ?
            OR description LIKE ?
            OR category LIKE ?
            ORDER BY date, startTime
        `).all(keyword, keyword, keyword);

    } else {

        events = db.prepare(`
            SELECT ${eventFields} FROM events
            ORDER BY date, startTime
        `).all();

    }

    res.status(200).json(events);

});


router.get("/:eventId", (req, res) => {

    const eventId = Number(req.params.eventId);

    if (!Number.isSafeInteger(eventId) || eventId <= 0) {

        return res.status(400).json({
            message: "Invalid event ID."
        });

    }

    const event = db.prepare(`
        SELECT ${eventFields} FROM events
        WHERE eventId = ?
    `).get(eventId);

    if (!event) {

        return res.status(404).json({
            message: "Event not found."
        });

    }

    res.status(200).json(event);

});



router.post("/", authenticateToken, requireEventOrganizer, (req, res) => {

    const organizerId = req.user.userId;

const {
    title: name,
    description,
    category,
    location,
    date,
    time: startTime,
    endTime,
    capacity
} = req.body ?? {};

    

    const requiredFields = [
        name, description, location, date, startTime
    ];

    if (requiredFields.some(
        value => typeof value !== "string" || !value.trim()
    )) {
        return res.status(400).json({
            message: "Required fields are missing or invalid."
        });
    }

    

    if (!Number.isSafeInteger(capacity) || capacity <= 0) {
        return res.status(400).json({
            message: "Capacity must be a positive integer."
        });
    }

    

    const eventDate = new Date(date + "T00:00:00Z");

    if (!/^\d{4}-\d{2}-\d{2}$/.test(date) ||
        Number.isNaN(eventDate.getTime()) ||
        eventDate.toISOString().slice(0, 10) !== date) {

        return res.status(400).json({
            message: "Invalid event date."
        });
    }

    

    const timePattern = /^([01]\d|2[0-3]):[0-5]\d$/;

    if (!timePattern.test(startTime) ||
        (endTime != null &&
        (!timePattern.test(endTime) || endTime <= startTime))) {

        return res.status(400).json({
            message: "Invalid event time."
        });
    }

    

    if (category != null && typeof category !== "string") {
        return res.status(400).json({
            message: "Invalid category."
        });
    }

    

    if (!Number.isSafeInteger(organizerId) || organizerId <= 0) {
        return res.status(400).json({
            message: "Invalid organizer ID."
        });
    }

    const organizer = db.prepare(`
        SELECT * FROM users
        WHERE userId = ?
    `).get(organizerId);

    if (!organizer) {
        return res.status(404).json({
            message: "Organizer not found."
        });
    }

    

    if (organizer.status !== "active" ||
        !["club_representative", "organizer"].includes(organizer.role)) {

        return res.status(403).json({
            message: "Organizer is not eligible to create events."
        });
    }

    

    const result = db.prepare(`
        INSERT INTO events
        (organizerId, name, description, category,
         location, date, startTime, endTime, capacity)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
        organizerId,
        name,
        description,
        category ?? null,
        location,
        date,
        startTime,
        endTime ?? null,
        capacity
    );

    

    const newEvent = db.prepare(`
    SELECT ${eventFields} FROM events
    WHERE eventId = ?
`).get(result.lastInsertRowid);

res.status(201).json(newEvent);

});
router.put("/:eventId", authenticateToken, requireEventOrganizer, (req, res) => {

    const eventId = Number(req.params.eventId);
    const organizerId = req.user.userId;

    if (!Number.isSafeInteger(eventId) || eventId <= 0) {
        return res.status(400).json({
            message: "Invalid event ID."
        });
    }

    const organizer = db.prepare(`
        SELECT * FROM users
        WHERE userId = ?
    `).get(organizerId);

    if (!organizer ||
        organizer.status !== "active" ||
        organizer.role !== "club_representative") {

        return res.status(403).json({
            message: "User is not authorized to edit events."
        });
    }

    const event = db.prepare(`
        SELECT * FROM events
        WHERE eventId = ?
    `).get(eventId);

    if (!event) {
        return res.status(404).json({
            message: "Event not found."
        });
    }

    if (event.organizerId !== organizerId) {
        return res.status(403).json({
            message: "You cannot edit this event."
        });
    }

    const {
    title: name,
    description,
    category,
    location,
    date,
    time: startTime,
    endTime,
    capacity
} = req.body ?? {};

    const requiredFields = [
        name, description, location, date, startTime
    ];

    if (requiredFields.some(
        value => typeof value !== "string" || !value.trim()
    )) {
        return res.status(400).json({
            message: "Required fields are missing or invalid."
        });
    }

    if (!Number.isSafeInteger(capacity) || capacity <= 0) {
        return res.status(400).json({
            message: "Capacity must be a positive integer."
        });
    }

    const eventDate = new Date(date + "T00:00:00Z");

    if (!/^\d{4}-\d{2}-\d{2}$/.test(date) ||
        Number.isNaN(eventDate.getTime()) ||
        eventDate.toISOString().slice(0, 10) !== date) {

        return res.status(400).json({
            message: "Invalid event date."
        });
    }

    const timePattern = /^([01]\d|2[0-3]):[0-5]\d$/;

    if (!timePattern.test(startTime) ||
        (endTime != null &&
        (typeof endTime !== "string" ||
        !timePattern.test(endTime) ||
        endTime <= startTime))) {

        return res.status(400).json({
            message: "Invalid event time."
        });
    }

    if (category != null && typeof category !== "string") {
        return res.status(400).json({
            message: "Invalid category."
        });
    }

    db.prepare(`
        UPDATE events
        SET name = ?,
            description = ?,
            category = ?,
            location = ?,
            date = ?,
            startTime = ?,
            endTime = ?,
            capacity = ?
        WHERE eventId = ?
        AND organizerId = ?
    `).run(
        name,
        description,
        category ?? null,
        location,
        date,
        startTime,
        endTime ?? null,
        capacity,
        eventId,
        organizerId
    );

    const updatedEvent = db.prepare(`
    SELECT ${eventFields} FROM events
    WHERE eventId = ?
`).get(eventId);

res.status(200).json(updatedEvent);

});

module.exports = router;
