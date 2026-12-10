
const express = require("express");
const db = require("../database/db");
const requireEventOrganizer = require("../middleware/authorization");

const router = express.Router();



router.get("/", (req, res) => {

    const search = req.query.search;

    let events;

    if (typeof search === "string" && search.trim() !== "") {

        const keyword = "%" + search.trim() + "%";

        events = db.prepare(`
            SELECT * FROM events
            WHERE name LIKE ?
            OR description LIKE ?
            OR category LIKE ?
            ORDER BY date, startTime
        `).all(keyword, keyword, keyword);

    } else {

        events = db.prepare(`
            SELECT * FROM events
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
        SELECT * FROM events
        WHERE eventId = ?
    `).get(eventId);

    if (!event) {

        return res.status(404).json({
            message: "Event not found."
        });

    }

    res.status(200).json(event);

});



router.post("/", requireEventOrganizer, (req, res) => {

    const organizerId = req.user.userId;

const {
    name,
    description,
    category,
    location,
    date,
    startTime,
    endTime,
    capacity
} = req.body;

    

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
        SELECT * FROM events
        WHERE eventId = ?
    `).get(result.lastInsertRowid);

    res.status(201).json(newEvent);

});

module.exports = router;
