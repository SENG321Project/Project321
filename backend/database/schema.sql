
PRAGMA foreign_keys = ON;

-- 1. Users Table

CREATE TABLE IF NOT EXISTS users (
    userId INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    email TEXT NOT NULL COLLATE NOCASE UNIQUE,
    passwordHash TEXT NOT NULL,
    role TEXT NOT NULL DEFAULT 'student'
        CHECK (role IN (
            'student',
            'club_representative',
            'organizer',
            'administrator'
        )),
    status TEXT NOT NULL DEFAULT 'active'
        CHECK (status IN ('active', 'inactive'))
);

-- 2. Events Table

CREATE TABLE IF NOT EXISTS events (
    eventId INTEGER PRIMARY KEY AUTOINCREMENT,
    organizerId INTEGER NOT NULL,
    name TEXT NOT NULL,
    description TEXT NOT NULL,
    category TEXT,
    location TEXT NOT NULL,
    date TEXT NOT NULL,
    startTime TEXT NOT NULL,
    endTime TEXT,
    capacity INTEGER NOT NULL CHECK (capacity > 0),
    status TEXT NOT NULL DEFAULT 'open'
        CHECK (status IN ('open', 'full', 'closed')),

    FOREIGN KEY (organizerId)
        REFERENCES users(userId)
);

-- 3. Registrations Table

CREATE TABLE IF NOT EXISTS registrations (
    registrationId INTEGER PRIMARY KEY AUTOINCREMENT,
    studentId INTEGER NOT NULL,
    eventId INTEGER NOT NULL,
    registeredAt TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
    status TEXT NOT NULL DEFAULT 'confirmed'
        CHECK (status IN ('confirmed', 'cancelled')),

    FOREIGN KEY (studentId)
        REFERENCES users(userId),

    FOREIGN KEY (eventId)
        REFERENCES events(eventId),

    UNIQUE (studentId, eventId)
);

-- 4. Tickets Table

CREATE TABLE IF NOT EXISTS tickets (
    ticketId INTEGER PRIMARY KEY AUTOINCREMENT,
    registrationId INTEGER NOT NULL UNIQUE,
    qrToken TEXT NOT NULL UNIQUE,
    status TEXT NOT NULL DEFAULT 'valid'
        CHECK (status IN ('valid', 'used', 'invalid')),
    createdAt TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,

    FOREIGN KEY (registrationId)
        REFERENCES registrations(registrationId)
);

-- 5. Attendance Table

CREATE TABLE IF NOT EXISTS attendance (
    attendanceId INTEGER PRIMARY KEY AUTOINCREMENT,
    ticketId INTEGER NOT NULL UNIQUE,
    eventId INTEGER NOT NULL,
    studentId INTEGER NOT NULL,
    verifyingOrganizerId INTEGER NOT NULL,
    verifiedAt TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
    status TEXT NOT NULL DEFAULT 'present'
        CHECK (status IN ('present')),

    FOREIGN KEY (ticketId)
        REFERENCES tickets(ticketId),

    FOREIGN KEY (eventId)
        REFERENCES events(eventId),

    FOREIGN KEY (studentId)
        REFERENCES users(userId),

    FOREIGN KEY (verifyingOrganizerId)
        REFERENCES users(userId)
);
