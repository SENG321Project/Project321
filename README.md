# CampusEvent — University Event Management & QR Ticketing Platform

**Course:** SENG 321 – Software Engineering (Fall 2026)  
**Repository:** [SENG321Project/Project321](https://github.com/SENG321Project/Project321)  
**Release:** `v4.0.0` (Final Submission)

CampusEvent is a Dockerized Node.js/Express REST API platform backed by SQLite (`node:sqlite`) with an integrated, dependency-free minimal web interface (`/ui`) and Swagger UI documentation (`/api-docs`). Students can register accounts, browse and search campus events, and obtain unique QR tickets, while authorized organizers and administrators can manage events and perform atomic QR verification and attendance tracking.

---

## Live Links & Entry Points

| Resource | Local (Docker / Node) | Production (Render) |
| --- | --- | --- |
| API Status (`GET /`) | `http://localhost:3000/` | `https://project321-1.onrender.com/` |
| Health Check (`GET /health`) | `http://localhost:3000/health` | `https://project321-1.onrender.com/health` |
| Minimal Web Interface (`/ui`) | `http://localhost:3000/ui` | `https://project321-1.onrender.com/ui` |
| Swagger UI (`/api-docs`) | `http://localhost:3000/api-docs` | `https://project321-1.onrender.com/api-docs` |

> **Note:** On Render's free tier, the first request after inactivity may take ~50 seconds to wake up the service. See [`CampusEvent_Deployment_Information.pdf`](./CampusEvent_Deployment_Information.pdf) and [`CampusEvent_Docker_Instructions.pdf`](./CampusEvent_Docker_Instructions.pdf) for local Docker deployment details.

---

## Features & Scope

### Implemented Core Scope (Aligned with FR-01 – FR-36)
- **Authentication & User Profile:** Student account registration with `bcryptjs` password hashing, JWT login (`1h` expiration), active-status enforcement, and protected profile retrieval (`GET /api/v1/users/me`).
- **Event Discovery:** Public event listing, keyword search across name, description, and category (`?search=`), and event detail retrieval.
- **Event Management:** Role-protected event creation and editing restricted to active `club_representative` accounts, with strict organizer ownership checks on updates and input validation for dates, times, and capacity.
- **Registration & QR Ticketing:** Atomic SQLite transactions (`BEGIN IMMEDIATE`) preventing overbooking and duplicate registrations, returning a UUID `qrToken` and Base64 PNG QR code (`qrImageBase64`).
- **QR Verification & Attendance:** Single-use QR validation (`valid` → `used`) and attendance recording restricted to `organizer`, `club_representative`, and `administrator` roles (non-admin verifiers must own the event).
- **Integrated Minimal Web UI (`/ui`):** Static HTML/CSS/JS client served directly by Express using relative API paths (no extra `npm` packages or CORS configuration required).

### Out of Scope
Online payments, live streaming, external ticket marketplaces, advanced AI recommendations, social media integration, and native mobile applications remain outside MVP scope.

---

## Tech Stack

- **Runtime & Framework:** Node.js `22` (`node:22-alpine` in Docker), Express `^5.3.0`
- **Database:** SQLite (`node:sqlite`)
- **Security & Auth:** `bcryptjs` `^3.0.2`, `jsonwebtoken` `^9.0.2`
- **QR & API Docs:** `qrcode` `^1.5.4`, `swagger-ui-express` `^5.0.1`, `yamljs` `^0.3.0`
- **Web Interface (`/ui`):** Vanilla HTML, CSS, and JavaScript (`backend/public/`)
- **Testing:** Jest `^30.5.2`, Supertest `^7.3.2`
- **DevOps & Quality:** Docker, Docker Compose, GitHub Actions, SonarQube Cloud, Render

---

## Quick Start

### Prerequisites
- Docker Desktop / Docker Engine with Docker Compose **or** Node.js `22`
- A strong `JWT_SECRET` value (required for `POST /api/v1/auth/login`; without it the login endpoint returns HTTP `500`)

### Option 1: Run with Docker Compose (Recommended)

1. Clone the repository:
   ```bash
   git clone [https://github.com/SENG321Project/Project321.git](https://github.com/SENG321Project/Project321.git)
   cd Project321
   ```
2. Set `JWT_SECRET` in your environment (or `.env` file), then build and start the container:
   ```bash
   docker compose up --build
   ```
3. *(Optional)* Load sample events into SQLite:
   ```bash
   docker compose exec backend node database/seed.js
   ```
4. Open the application:
   - Web UI: `http://localhost:3000/ui`
   - Swagger UI: `http://localhost:3000/api-docs`
   - Health check: `http://localhost:3000/health`
5. Stop containers (preserving the SQLite volume):
   ```bash
   docker compose down
   ```

### Option 2: Run Locally with Node.js 22

1. Install dependencies:
   ```bash
   cd backend
   npm ci
   ```
2. Create `backend/.env` (automatically read by `node --env-file-if-exists=.env server.js`):
   ```env
   JWT_SECRET=replace-with-a-strong-local-secret
   PORT=3000
   ```
3. *(Optional)* Seed sample events:
   ```bash
   node database/seed.js
   ```
4. Start the server:
   ```bash
   npm start
   ```

> **Note on `seed.js`:** The seed script creates three sample events (`Technology and Innovation Day`, `Career Development Workshop`, and `Campus Music Festival`) under the sample organizer `csclub@example.com` (`club_representative`). That account uses a placeholder hash (`DEMO_ACCOUNT_NO_LOGIN`) and is not usable for `/api/v1/auth/login`.

---

## API Reference

All `/api/v1/*` endpoints accept and return JSON. Protected endpoints require:
```http
Authorization: Bearer <jwt_token>
```

### System & Interfaces
| Method | Path | Auth | Description |
| --- | --- | --- | --- |
| `GET` | `/` | No | Returns plain-text status (`CampusEvent API is running!`) |
| `GET` | `/health` | No | Returns `200 OK` with `{"status": "ok"}` |
| `GET` | `/ui` | No | Serves the minimal integrated web UI (`backend/public/`) |
| `GET` | `/api-docs` | No | Serves Swagger UI loaded from `openapi.yaml` |

### Auth & Users (`/api/v1/auth`, `/api/v1/users`)
| Method | Path | Auth | Body / Query | Responses |
| --- | --- | --- | --- | --- |
| `POST` | `/api/v1/auth/register` | No | `{ name, email, password }` (`password` ≥ 8 chars) | `201`, `400`, `409` |
| `POST` | `/api/v1/auth/login` | No | `{ email, password }` | `200` (`token`, `user`), `400`, `401`, `403`, `500` |
| `GET` | `/api/v1/users/me` | JWT | — | `200` (`userId`, `name`, `email`, `role`, `status`), `401`, `404` |

### Events (`/api/v1/events`)
| Method | Path | Auth | Body / Query | Responses |
| --- | --- | --- | --- | --- |
| `GET` | `/api/v1/events` | No | Optional `?search=<term>` | `200` (array of `{ id, title, description, date, time, location, organizerId }`) |
| `GET` | `/api/v1/events/:eventId` | No | Path param `eventId` | `200`, `400`, `404` |
| `POST` | `/api/v1/events` | JWT (`club_representative`) | `{ title, description, category?, location, date, time, endTime?, capacity }` | `201`, `400`, `401`, `403`, `404` |
| `PUT` | `/api/v1/events/:eventId` | JWT (owner `club_representative`) | Same body as `POST` | `200`, `400`, `401`, `403`, `404` |

### Tickets & Verification (`/api/v1/tickets`)
| Method | Path | Auth | Body | Responses |
| --- | --- | --- | --- | --- |
| `POST` | `/api/v1/tickets/register` | JWT | `{ eventId }` (optional `studentId` for non-student roles) | `201` (`registrationId`, `ticketId`, `qrToken`, `qrImageBase64`, `ticketStatus`), `400`, `401`, `404`, `409`, `500` |
| `POST` | `/api/v1/tickets/verify` | JWT (`organizer`, `club_representative`, `administrator`) | `{ qrToken }` | `200` (`valid`, `attendanceId`, `eventId`, `studentId`, `ticketStatus`), `400`, `401`, `403`, `404`, `409`, `500` |

---

## Known Limitations

- **OpenAPI Spec Scope:** `openapi.yaml` (v4.0.0) currently documents `/health`, `/api/v1/tickets/register`, and `/api/v1/tickets/verify`. Auth, user profile, and event endpoints are documented in the table above and accessible via `/ui`, Postman, or `curl`.
- **Event Editing in `/ui`:** `GET /api/v1/events` and `GET /api/v1/events/:eventId` do not return `capacity`, `category`, or `endTime`, so users editing an event in `/ui` must re-enter `capacity` before saving.
- **Role Provisioning:** Public registration creates `student` accounts by default; `club_representative`, `organizer`, and `administrator` accounts must be configured in the database.

---

## Testing, CI/CD & Code Quality

### Running Tests Locally
```bash
cd backend
npm test
# With coverage report (outputs backend/coverage/lcov.info):
npm test -- --coverage
```

### Sprint 4 Verification Results
As documented in [`CampusEvent_Final_Test_Report.pdf`](./CampusEvent_Final_Test_Report.pdf) and independently verified during architecture validation:
- **132 / 132 tests passed** across separate runs (**122** local backend tests + **10** Docker E2E tests)
- **Statement Coverage:** `90.90%`
- **Branch Coverage:** `81.90%`
- **Function Coverage:** `100%`
- **Line Coverage:** `90.76%`

### GitHub Actions CI (`.github/workflows/ci.yml`)
Triggered on every push and pull request targeting `main` and `develop`:
1. **`validate-deliverables`:** Verifies required root files (`CONTRIBUTIONS.md`, `openapi.yaml`, `backend/`, `Dockerfile`, `docker-compose.yml`, `.dockerignore`, `sonar-project.properties`).
2. **`backend-tests`:** Sets up Node.js `22`, installs dependencies (`npm ci --ignore-scripts`), and runs `npm test -- --coverage` with a minimum `50%` global line coverage threshold.
3. **`docker-build`:** Runs after both previous jobs succeed and executes `docker build -t campusevent:ci .`.

### SonarQube Cloud
Configured via [`sonar-project.properties`](./sonar-project.properties) (`sonar.projectKey=SENG321Project_Project321`, LCOV input `backend/coverage/lcov.info`). Release-blocking security warnings in `.github/workflows/ci.yml` and `Dockerfile` (`npm ci --ignore-scripts` and non-root `USER node`) were resolved before merging `develop` into `main` (PR `#71`).

---

## Repository Structure

```text
Project321/
├── .github/workflows/ci.yml                 # GitHub Actions CI pipeline
├── backend/
│   ├── app.js                               # Express app, routes, /ui static hosting & Swagger UI
│   ├── server.js                            # Server entrypoint
│   ├── package.json                         # Dependencies & scripts
│   ├── database/                            # SQLite connection & seed.js
│   ├── middleware/                          # JWT authentication & role authorization
│   ├── public/                              # Minimal web UI (index.html, styles.css, app.js)
│   ├── routes/                              # auth.js, users.js, events.js, tickets.js
│   └── tests/                               # Unit, integration & Docker E2E tests
├── Dockerfile                               # Production container image (node:22-alpine, USER node)
├── docker-compose.yml                       # Local container & SQLite volume setup
├── .dockerignore                            # Docker build exclusions
├── sonar-project.properties                 # SonarQube Cloud configuration
├── openapi.yaml                             # OpenAPI 3.0.3 spec (Swagger UI)
├── CampusEvent_Docker_Instructions.pdf      # Docker configuration & running guide
├── CampusEvent_Deployment_Information.pdf   # Deployment status & verification info
├── CONTRIBUTIONS.md                         # Sprint 1–4 individual contributions
├── README.md                                # Project documentation
└── *.pdf / *.md                             # Sprint 1–4 deliverables & reports
```

---

## Team Members & Responsibilities

| Member | Student ID | GitHub | Role |
| --- | --- | --- | --- |
| Fırat Haki Beyhansoy | 240201062 | [@firathaki55](https://github.com/firathaki55) | Scrum Master & Release / Integration Lead |
| Melisa Dalkıran | 230205028 | [@melisadlk](https://github.com/melisadlk) | Product Owner |
| Simge Kahveci | 230204030 | [@SimgeKahveci](https://github.com/SimgeKahveci) | Implementation & Integration Engineer |
| Elif Uyanık | 240201302 | [@elifuyanik06](https://github.com/elifuyanik06) | Software Architect |
| Rumeysa Kurucan | 230205062 | [@RumeysaKrcn](https://github.com/RumeysaKrcn) | DevOps & CI/CD Engineer |
| Umut Sanem Akbayır | 230201061 | [@akbayirsanem21-sys](https://github.com/akbayirsanem21-sys) | QA & Test Automation Engineer |

Detailed sprint-by-sprint traceability is maintained in [`CONTRIBUTIONS.md`](./CONTRIBUTIONS.md).

---

## Documentation & Deliverables

| Phase | Deliverable | File |
| --- | --- | --- |
| Sprint 1 | Project Proposal | [`CampusEvent_Project_Proposal_.pdf`](./CampusEvent_Project_Proposal_.pdf) |
| Sprint 1 | System Vision & Boundary | [`System Vision and Boundary Specification.pdf`](./System%20Vision%20and%20Boundary%20Specification.pdf) |
| Sprint 1 | Initial Product Backlog | [`CampusEvent_Backlog.pdf`](./CampusEvent_Backlog.pdf) |
| Sprint 1 | Team Roles & RACI Matrix | [`teamrolesandRACİ.md`](./teamrolesandRACİ.md) |
| Sprint 1 | Git-Flow Setup | [`git-flow-setup`](./git-flow-setup) |
| Sprint 2 | Software Requirements Specification (SRS) | [`CampusEvent_SRS_.pdf`](./CampusEvent_SRS_.pdf) |
| Sprint 2 | Refined Product Backlog | [`CampusEvent_Sprint2_Refined_Product_Backlog.pdf`](./CampusEvent_Sprint2_Refined_Product_Backlog.pdf) |
| Sprint 2 | NFR, Quality & QA Test Plan | [`CampusEvent_Sprint2_NFR_Quality_QA_Test_Plan.pdf`](./CampusEvent_Sprint2_NFR_Quality_QA_Test_Plan.pdf) |
| Sprint 2 | C4 & UML Diagrams | [`CampusEvent_Sprint2_C4_UML_Diagrams.pdf`](./CampusEvent_Sprint2_C4_UML_Diagrams.pdf) |
| Sprint 2 | Figma Prototypes | [`CampusEvent_Figma_Prototypes.pdf`](./CampusEvent_Figma_Prototypes.pdf) |
| Sprint 2 | UI/UX & User Flow Diagrams | [`UI UX Specification and User Flow Diagrams.pdf`](./UI%20UX%20Specification%20and%20User%20Flow%20Diagrams.pdf) |
| Sprint 2 | Coordination Report | [`Sprint2_Coordination_Report.md`](./Sprint2_Coordination_Report.md) |
| Sprint 3 | MVP Deliverable | [`CampusEvent_MVP_Deliverable.pdf`](./CampusEvent_MVP_Deliverable.pdf) |
| Sprint 3 | Test & Coverage Report | [`CampusEvent_Sprint3_Test_Coverage_Report.pdf`](./CampusEvent_Sprint3_Test_Coverage_Report.pdf) |
| Sprint 4 | Final Product Scope | [`CampusEvent_Product_Scope.pdf`](./CampusEvent_Product_Scope.pdf) |
| Sprint 4 | Final Team Responsibilities | [`CampusEvent_Final_Team_Responsibilities.pdf`](./CampusEvent_Final_Team_Responsibilities.pdf) |
| Sprint 4 | Final Architecture Diagrams (C4 & UML) | [`CampusEvent_Final_Architecture_Diagrams.pdf`](./CampusEvent_Final_Architecture_Diagrams.pdf) |
| Sprint 4 | Final Test Report | [`CampusEvent_Final_Test_Report.pdf`](./CampusEvent_Final_Test_Report.pdf) |
| Sprint 4 | Docker Configuration & Running Instructions | [`CampusEvent_Docker_Instructions.pdf`](./CampusEvent_Docker_Instructions.pdf) |
| Sprint 4 | Deployment Information | [`CampusEvent_Deployment_Information.pdf`](./CampusEvent_Deployment_Information.pdf) |
| Sprint 4 | OpenAPI 3.0.3 Specification | [`openapi.yaml`](./openapi.yaml) |
| All Sprints | Individual Contributions | [`CONTRIBUTIONS.md`](./CONTRIBUTIONS.md) |

### Traceability Links
- **Issues:** [All Issues](https://github.com/SENG321Project/Project321/issues?q=is%3Aissue) · [#53 (Architecture & DB Persistence)](https://github.com/SENG321Project/Project321/issues/53) · [#56 (E2E Tests & Final Report)](https://github.com/SENG321Project/Project321/issues/56)
- **Pull Requests:** [All Pull Requests](https://github.com/SENG321Project/Project321/pulls?q=is%3Apr) · [#58](https://github.com/SENG321Project/Project321/pull/58) · [#59](https://github.com/SENG321Project/Project321/pull/59) · [#61](https://github.com/SENG321Project/Project321/pull/61) · [#62](https://github.com/SENG321Project/Project321/pull/62) · [#63](https://github.com/SENG321Project/Project321/pull/63) · [#66](https://github.com/SENG321Project/Project321/pull/66) · [#67](https://github.com/SENG321Project/Project321/pull/67) · [#68](https://github.com/SENG321Project/Project321/pull/68) · [#69](https://github.com/SENG321Project/Project321/pull/69) · [#71](https://github.com/SENG321Project/Project321/pull/71)
- **CI/CD & Releases:** [GitHub Actions](https://github.com/SENG321Project/Project321/actions) · [Releases](https://github.com/SENG321Project/Project321/releases)

---

## License

ISC (per `backend/package.json`).
