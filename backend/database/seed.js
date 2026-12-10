
const db = require("./db");

// Create a sample organizer

db.prepare(`
    INSERT OR IGNORE INTO users
    (name, email, passwordHash, role)
    VALUES (?, ?, ?, ?)
`).run(
    "Computer Science Club",
    "csclub@example.com",
    "DEMO_ACCOUNT_NO_LOGIN",
    "club_representative"
);

// Find the organizer's ID

const organizer = db.prepare(`
    SELECT userId FROM users
    WHERE email = ?
`).get("csclub@example.com");

// Create sample events

const insertEvent = db.prepare(`
    INSERT INTO events
    (organizerId, name, description, category,
     location, date, startTime, endTime, capacity)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
`);

const existingEvent = db.prepare(`
    SELECT eventId FROM events
    WHERE organizerId = ? AND name = ?
`).get(organizer.userId, "Technology and Innovation Day");

if (!existingEvent) {

    insertEvent.run(
        organizer.userId,
        "Technology and Innovation Day",
        "Discover new technologies and innovations.",
        "Technology",
        "Conference Hall",
        "2026-12-15",
        "14:00",
        "16:00",
        100
    );

    insertEvent.run(
        organizer.userId,
        "Career Development Workshop",
        "Learn how to prepare for your future career.",
        "Career",
        "Seminar Room",
        "2026-12-18",
        "10:00",
        "12:00",
        50
    );

    insertEvent.run(
        organizer.userId,
        "Campus Music Festival",
        "Enjoy live music with university students.",
        "Music",
        "Campus Garden",
        "2026-12-20",
        "17:00",
        "20:00",
        200
    );

}

console.log("Sample events added successfully!");
