const request = require("supertest");
const { execFileSync } = require("node:child_process");
const { randomUUID } = require("node:crypto");

const api = request("http://127.0.0.1:3000");
const password = "DockerTest123!";
const runId = randomUUID();

const dockerDescribe =
    process.env.RUN_DOCKER_E2E === "1"
        ? describe
        : describe.skip;

async function createUser(name, role = "student") {
    const email = name + "-" + runId + "@e2e.test";

    const registration = await api
        .post("/api/v1/auth/register")
        .send({ name, email, password });

    expect(registration.status).toBe(201);

    const userId = registration.body.userId;

    if (role === "club_representative") {
        const script = `
            const { DatabaseSync } = require("node:sqlite");
            const db = new DatabaseSync(
                "/app/backend/database/campusevent.db"
            );
            const result = db.prepare(
                "UPDATE users SET role = ? WHERE userId = ? AND email = ?"
            ).run("club_representative", ${Number(userId)}, ${JSON.stringify(email)});
            if (result.changes !== 1) {
                throw new Error("Test user setup failed");
            }
            db.close();
        `;

        execFileSync("docker", [
            "compose",
            "-p", "campusevent-e2e",
            "exec", "-T", "backend",
            "node", "-e", script
        ], {
            cwd: require("node:path").join(__dirname, "../.."),
            encoding: "utf8"
        });
    }

    const login = await api
        .post("/api/v1/auth/login")
        .send({ email, password });

    expect(login.status).toBe(200);
    expect(login.body.token).toBeTruthy();
    expect(login.body.user.role).toBe(role);

    return {
        id: userId,
        token: login.body.token
    };
}

async function createEvent(organizer, capacity = 1) {
    const response = await api
        .post("/api/v1/events")
        .set("Authorization", "Bearer "+organizer.token)
        .send({
            title: "Docker E2E Workshop",
            description: "Docker integration testing",
            category: "Technology",
            location: "University Campus",
            date: "2027-01-15",
            time: "10:00",
            endTime: "12:00",
            capacity
        });

    expect(response.status).toBe(201);
    expect(response.body.id).toBeDefined();

    return response.body.id;
}

async function registerTicket(student, eventId) {
    return api
        .post("/api/v1/tickets/register")
        .set("Authorization","Bearer "+student.token)
        .send({ eventId });
}

async function verifyTicket(user, qrToken) {
    return api
        .post("/api/v1/tickets/verify")
        .set("Authorization", "Bearer "+user.token)
        .send({ qrToken });
}

dockerDescribe("CampusEvent Docker E2E Tests", () => {
    jest.setTimeout(30000);

    let organizer;
    let student;
    let secondStudent;

    beforeAll(async () => {
        const health = await api.get("/health");
        expect(health.status).toBe(200);
        expect(health.body.status).toBe("ok");

        organizer = await createUser(
            "docker-organizer",
            "club_representative"
        );

        student = await createUser("docker-student");
        secondStudent = await createUser("docker-student2");
    });

    test("Docker API health check", async () => {
        const response = await api.get("/health");

        expect(response.status).toBe(200);
        expect(response.body.status).toBe("ok");
    });

    test("Complete Docker workflow from registration to attendance", async () => {
        const eventId = await createEvent(organizer);

        const event = await api
            .get("/api/v1/events/"+eventId);

        expect(event.status).toBe(200);
        expect(event.body.id).toBe(eventId);

        const registration = await registerTicket(student, eventId);

        expect(registration.status).toBe(201);
        expect(registration.body.qrToken).toBeTruthy();
        expect(registration.body.qrImageBase64).toBeTruthy();
        expect(registration.body.ticketStatus).toBe("valid");

        const verification = await verifyTicket(
            organizer,
            registration.body.qrToken
        );

        expect(verification.status).toBe(200);
        expect(verification.body.valid).toBe(true);
        expect(verification.body.ticketStatus).toBe("used");
        expect(verification.body.attendanceId).toBeDefined();
        expect(verification.body.studentId).toBe(student.id);
        expect(verification.body.eventId).toBe(eventId);
    });

    test("Reject duplicate QR scan in Docker", async () => {
        const eventId = await createEvent(organizer);
        const registration = await registerTicket(student, eventId);

        expect(registration.status).toBe(201);

        const first = await verifyTicket(
            organizer,
            registration.body.qrToken
        );

        expect(first.status).toBe(200);

        const duplicate = await verifyTicket(
            organizer,
            registration.body.qrToken
        );

        expect(duplicate.status).toBe(409);
    });

    test("Reject full-capacity registration in Docker", async () => {
        const eventId = await createEvent(organizer, 1);

        const first = await registerTicket(student, eventId);
        expect(first.status).toBe(201);

        const second = await registerTicket(secondStudent, eventId);
        expect(second.status).toBe(409);
        expect(second.body.message).toBe("Event capacity is full.");
    });

    test("Reject duplicate registration in Docker", async () => {
        const eventId = await createEvent(organizer, 2);

        const first = await registerTicket(student, eventId);
        expect(first.status).toBe(201);

        const duplicate = await registerTicket(student, eventId);
        expect(duplicate.status).toBe(409);
    });

    test("Reject unauthorized QR verification in Docker", async () => {
        const eventId = await createEvent(organizer);
        const registration = await registerTicket(student, eventId);

        expect(registration.status).toBe(201);

        const verification = await verifyTicket(
            secondStudent,
            registration.body.qrToken
        );

        expect(verification.status).toBe(403);
    });

    test("Reject unknown QR token in Docker", async () => {
        const response = await verifyTicket(
            organizer,
            "unknown-docker-qr-token"
        );

        expect(response.status).toBe(404);
    });

    test("Reject unauthenticated registration in Docker", async () => {
        const eventId = await createEvent(organizer);

        const response = await api
            .post("/api/v1/tickets/register")
            .send({ eventId });

        expect(response.status).toBe(401);
    });
    test("Reject QR verification by another event organizer", async () => {
        const anotherOrganizer = await createUser(
            "another-organizer",
            "club_representative"
        );

        const eventId = await createEvent(organizer);
        const registration = await registerTicket(student, eventId);

        expect(registration.status).toBe(201);

        const verification = await verifyTicket(
            anotherOrganizer,
            registration.body.qrToken
        );

        expect(verification.status).toBe(403);
    });

    test("Prevent concurrent registration beyond capacity", async () => {
        const eventId = await createEvent(organizer, 1);

        const results = await Promise.all([
            registerTicket(student, eventId),
            registerTicket(secondStudent, eventId)
        ]);

        const statuses = results.map(r => r.status).sort();

        expect(statuses).toEqual([201, 409]);
    });
});