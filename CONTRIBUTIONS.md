# Team Members Individual Contributions

## Sprint 1 – Individual Contributions

This section details the individual contributions of each team member for Sprint 1 of the CampusEvent software engineering project. It provides full traceability for assigned roles, tasks, issues, pull requests, commits, and deliverables in accordance with SENG 321 course requirements.

### 1. Fırat Haki Beyhansoy
- **Student ID:** 240201062
- **GitHub Username:** @firathaki55
- **Project Role:** Scrum Master & Agile Process Coach
- **Key Contributions & Responsibilities:**
  - Facilitated Sprint 1 planning, backlog organization, and team task assignments.
  - Authored Team Roles and RACI Matrix documentation to establish team accountability.
  - Enforced Git-Flow branching strategies (`main`, `develop`, `feature/*`) and branch protection rules.
  - Managed merge conflict resolution and consolidated the master `CONTRIBUTIONS.md` file.
  - Conducted peer code reviews, provided feedback, and approved Pull Requests to ensure repository standards.
- **Traceability & Verification Links:**
  - **Issue:** #1 - Team Roles & RACI Matrix
  - **Pull Request:** #7 - Merge RACI Matrix and Team Roles into develop
  - **Commit:** `48812f8` Add RACI matrix and team roles
  - **Deliverable File(s):** `teamrolesandRACİ.md`, `CONTRIBUTIONS.md`

### 2. Melisa Dalkıran
- **Student ID:** 230205028
- **GitHub Username:** @melisadlk
- **Project Role:** Product Owner & Developer
- **Key Contributions & Responsibilities:**
  - Defined project scope, problem statement, key stakeholders, and high-level requirements for the Project Proposal.
  - Authored and structured the official Project Proposal documentation (`CampusEvent_Project_Proposal_.pdf`).
  - Configured feature branch (`feature/project-proposal`) adhering to Git-Flow guidelines.
  - Created and managed task tracking for the proposal creation workflow.
  - Opened Pull Request #9 targeting `develop`, refined PR descriptions, and coordinated peer reviews.
- **Traceability & Verification Links:**
  - **Issue:** #2 - Project Proposal Creation
  - **Pull Request:** #9 - Merge Project Proposal into develop
  - **Commit:** `8588269` Add Project Proposal
  - **Deliverable File(s):** `CampusEvent_Project_Proposal_.pdf`

### 3. Simge Kahveci
- **Student ID:** 230204030
- **GitHub Username:** @SimgeKahveci
- **Project Role:** System Analyst & Requirement Specialist
- **Key Contributions & Responsibilities:**
  - Defined system purpose, target users, and stakeholders for System Vision and Boundary specifications.
  - Established system responsibilities, core functionalities, and boundaries for the CampusEvent platform.
  - Outlined in-scope and out-of-scope features, constraints, and assumptions aligned with the project proposal.
  - Created and structured the System Vision and Boundary document (`system_vision_and_boundary.pdf`).
  - Managed feature branch (`feature/system-vision`) and conducted peer review coordination.
- **Traceability & Verification Links:**
  - **Issue:** #4 - System Vision and Boundary Specification
  - **Pull Request:** #8 - Merge System Vision into develop
  - **Commit:** `ad70760` Implementation & Integration Engineer
  - **Deliverable File(s):** `system_vision_and_boundary.pdf`

### 4. Elif Uyanık
- **Student ID:** 240201302
- **GitHub Username:** @elifuyanik06
- **Project Role:** Software Architect & API Designer
- **Key Contributions & Responsibilities:**
  - Created the initial OpenAPI 3.1.0 specification for the CampusEvent platform.
  - Designed RESTful API endpoints for authentication, event management, event registration, QR ticketing, ticket verification, and attendance tracking.
  - Defined HTTP methods, request parameters, request bodies, and response structures for API operations.
  - Prepared reusable data schemas for users, events, registrations, tickets, and attendance records using JWT Bearer Authentication.
  - Documented HTTP status codes (200, 201, 400, 401, 403, 404, 409) and validated specs using Swagger Editor.
- **Traceability & Verification Links:**
  - **Issue:** #3 - OpenAPI Specification Draft
  - **Pull Request:** #14 - Merge OpenAPI Specification into develop
  - **Commit:** `749eef2` openapi draft
  - **Deliverable File(s):** `api/openapi.yaml`

### 5. Rumeysa Kurucan
- **Student ID:** 230205062
- **GitHub Username:** @RumeysaKrcn
- **Project Role:** DevOps & Infrastructure Engineer
- **Key Contributions & Responsibilities:**
  - Established the GitHub Organization account to centralize all project repositories and team assets.
  - Onboarded team members, teaching assistants, and the course instructor with appropriate permissions.
  - Configured access control levels (Admin, Write, Read) and set up Branch Protection Rules for `main` and `develop`.
  - Restricted direct code pushes to core branches, enforcing mandatory PR workflows and code reviews.
  - Authored the Git-Flow guidelines documentation (`GIT_FLOW.md`).
- **Traceability & Verification Links:**
  - **Issue:** #5 - DevOps & Repository Setup
  - **Pull Request:** #13 - Merge Git-Flow Configuration into develop
  - **Commit:** `cbc04dd` Set up Git-Flow
  - **Deliverable File(s):** `GIT_FLOW.md`

### 6. Umut Sanem Akbayır
- **Student ID:** 230201061
- **GitHub Username:** @akbayirsanem21-sys
- **Project Role:** QA & Test Automation Engineer
- **Key Contributions & Responsibilities:**
  - Authored and structured the Initial Product Backlog and QA Test Planning documentation (`CampusEvent_Backlog.pdf`).
  - Defined prioritized epics, features, and 10 user stories with detailed acceptance criteria and story point estimations.
  - Developed initial QA test strategy including unit, integration, and end-to-end testing approaches.
  - Prepared 16 test scenarios covering authentication, event management, registration, QR ticketing, and attendance tracking.
  - Formulated defect tracking procedures, test coverage goals, Definition of Ready (DoR), and Definition of Done (DoD).
- **Traceability & Verification Links:**
  - **Issue:** #6 - Initial Product Backlog & QA Test Planning
  - **Pull Request:** #12 - Merge Product Backlog and QA Strategy into develop
  - **Commit:** `7494bda` Initial Product Backlog
  - **Deliverable File(s):** `CampusEvent_Backlog.pdf`

---

## Sprint 2 – Individual Contributions

This section outlines the individual contributions of each team member for Sprint 2 of the CampusEvent software engineering project, maintaining end-to-end traceability across issues, branches, pull requests, automated CI checks, and sprint deliverables.

### 1. Fırat Haki Beyhansoy
- **Student ID:** 240201062
- **GitHub Username:** @firathaki55
- **Project Role:** Scrum Master & DevOps Lead
- **Key Contributions & Responsibilities:**
  - Implemented the GitHub Actions CI/CD workflow (`.github/workflows/ci.yml`) on `develop` to automatically validate Sprint 2 deliverables on every Pull Request.
  - Set up and managed the Sprint 2 Kanban Project board, created and assigned Sprint 2 tracking issues, and configured project workflow rules.
  - Enforced Git-Flow branching (`main`, `develop`, `feature/*`) and branch protection policies, resolving branch targeting and PR workflow issues across the team.
  - Authored the Sprint 2 Scrum Master coordination report (`Sprint2_Coordination_Report.md`).
  - Reviewed, approved, and merged all team feature Pull Requests into `develop`, consolidated `CONTRIBUTIONS.md`, and managed the final `develop` -> `main` merge and `v2.0.0` release.
- **Traceability & Verification Links:**
  - **Issue:** #22 and #19 - Sprint 2 Coordination, CI/CD Setup & Release Management
  - **Pull Request:** #25 and #26 (CI Workflow), #<Coordination_PR_No> (Coordination Report), #<Contributions_PR_No> (Update CONTRIBUTIONS.md)
  - **Deliverable File(s):** `.github/workflows/ci.yml`, `Sprint2_Coordination_Report.md`, `CONTRIBUTIONS.md`

### 2. Melisa Dalkıran
- **Student ID:** 230205028
- **GitHub Username:** @melisadlk
- **Project Role:** Product Owner
- **Key Contributions & Responsibilities:**
  - Defined the project vision, goals, target user needs, scope, and acceptance criteria for the Sprint 2 requirements baseline.
  - Authored and structured the official Software Requirements Specification (`CampusEvent_SRS.pdf`) covering system purpose, scope, and user roles.
  - Organized and documented 36 functional requirements (FR-01 to FR-36), system interfaces, data requirements, use cases, and acceptance conditions.
  - Created the `feature/srs-document` branch from `develop` and submitted Pull Request #27 for peer review and integration.
- **Traceability & Verification Links:**
  - **Issue:** #18 - Software Requirements Specification (SRS)
  - **Pull Request:** #27 - Add CampusEvent SRS document
  - **Deliverable File(s):** `CampusEvent_SRS.pdf`

### 3. Simge Kahveci
- **Student ID:** 230204030
- **GitHub Username:** @SimgeKahveci
- **Project Role:** Implementation & Integration Engineer
- **Key Contributions & Responsibilities:**
  - Prepared UI/UX prototype specifications and screen flows for student, organizer, and administrator journeys aligned with the SRS.
  - Created end-to-end user flow diagrams covering registration, event discovery, ticketing, QR verification, and attendance workflows.
  - Ensured consistency across UI/UX deliverables, functional requirements, and Sprint 2 quality expectations.
  - Worked on the `feature/user-flow-diagrams` branch following Git-Flow guidelines and coordinated peer reviews.
- **Traceability & Verification Links:**
  - **Issue:** #24 - Sprint 2 UI/UX & User Flow Diagrams
  - **Pull Request:** #31 - Add user flow diagrams and UI/UX specification
  - **Deliverable File(s):** `uiux_user_flow_specification.pdf`

### 4. Elif Uyanık
- **Student ID:** 240201302
- **GitHub Username:** @elifuyanik06
- **Project Role:** Software Architect – C4 & UML Diagrams
- **Key Contributions & Responsibilities:**
  - Designed the C4 Level 1 (System Context), C4 Level 2 (Container), and C4 Level 3 (Component) architectural diagrams for the CampusEvent platform.
  - Created the UML Use Case Diagram and UML Class Diagram defining system entities, relationships, and user role interactions.
  - Designed UML Sequence Diagrams for Event Registration & Ticket Generation and QR Verification & Attendance workflows.
  - Reviewed, refined, and compiled all seven architectural diagrams into a unified PDF deliverable (`CampusEvent_Sprint2_C4_UML_Diagrams.pdf`) aligned with the SRS and Refined Backlog.
- **Traceability & Verification Links:**
  - **Issue:** #20 - C4 & UML Architectural Diagrams
  - **Pull Request:** #32 - Add C4 and UML diagrams
  - **Deliverable File(s):** `CampusEvent_Sprint2_C4_UML_Diagrams.pdf`

### 5. Rumeysa Kurucan
- **Student ID:** 230205062
- **GitHub Username:** @RumeysaKrcn
- **Project Role:** UI/UX Designer & DevOps Engineer
- **Key Contributions & Responsibilities:**
  - Designed core user interface screens (Login, Events Feed, Event Details, Create Event, and My Events) and interactive user navigation flows in Figma.
  - Prepared the `CampusEvent_Figma_Prototypes.pdf` deliverable containing the accessible Figma prototype link and annotated screen captures.
  - Created the `feature/figma-prototypes` branch from `develop`, uploaded the deliverable, and opened Pull Request #28 targeting `develop`.
  - Reviewed and approved Pull Requests submitted by teammates to support repository quality and integration workflows.
- **Traceability & Verification Links:**
  - **Issue:** #23 - UI/UX Prototype Design
  - **Pull Request:** #28 - Add interactive UI/UX Figma prototypes
  - **Deliverable File(s):** `CampusEvent_Figma_Prototypes.pdf`

### 6. Umut Sanem Akbayır
- **Student ID:** 230201061
- **GitHub Username:** @akbayirsanem21-sys
- **Project Role:** QA & Test Automation Engineer
- **Key Contributions & Responsibilities:**
  - Authored and structured the Refined Product Backlog (`CampusEvent_Sprint2_Refined_Product_Backlog.pdf`) and Non-Functional Requirements & QA Test Plan (`CampusEvent_Sprint2_NFR_Quality_QA_Test_Plan.pdf`).
  - Refined 18 user stories with priorities, acceptance criteria, dependencies, proposed owners, and story point estimates totaling 80 SP.
  - Defined 15 non-functional requirements covering performance, security, usability, and reliability, establishing measurable quality criteria aligned with the SRS.
  - Prepared 25 functional test scenarios and 6 non-functional verification scenarios with expected results linked to functional requirements.
  - Created the `feature/sprint2-qa-backlog` branch and opened Pull Request #29 targeting `develop` linked to Issue #21.
- **Traceability & Verification Links:**
  - **Issue:** #21 - Define NFR, Quality Measures, Test Plan & Update Product Backlog
  - **Pull Request:** #29 - Sprint 2 Refined Backlog, NFR and QA Test Plan
  - **Deliverable File(s):** `CampusEvent_Sprint2_Refined_Product_Backlog.pdf`, `CampusEvent_Sprint2_NFR_Quality_QA_Test_Plan.pdf`

---

## Sprint 3 – Individual Contributions

This section details the individual contributions of each team member for Sprint 3 (MVP Implementation, Automated Testing, CI/CD & Cloud Deployment) of the CampusEvent software engineering project, providing full traceability across issues, branches, pull requests, automated test results, and live deployment deliverables.

### 1. Fırat Haki Beyhansoy
- **Student ID:** 240201062
- **GitHub Username:** @firathaki55
- **Project Role:** Scrum Master & Release / Integration Lead
- **Key Contributions & Responsibilities:**
  - Initialized and maintained the core Node.js + Express (`node:sqlite`) backend project skeleton and managed Sprint 3 Kanban project board tracking and issue assignments.
  - Coordinated cross-branch pull request reviews and merges (`#45`, `#46`, `#47`, `#48`, `#49`, and MVP scope deliverables) into `develop`.
  - Resolved backend integration merge conflicts, consolidating `/auth`, `/users`, `/events`, and `/tickets` routes cleanly in `backend/app.js`.
  - Verified end-to-end repository compliance, GitHub Actions CI checks, and test suite stability across sequential runs.
  - Consolidated the master `CONTRIBUTIONS.md` file across Sprints 1–3 and managed the final `develop` -> `main` merge and `v3.0.0` release package.
- **Traceability & Verification Links:**
  - **Issue:** Setup base Node.js/Express project skeleton & manage `v3.0.0` release
  - **Pull Request(s):** Integrated #45, #46, #47, #48, #49 into `develop` and managed `develop` -> `main` release
  - **Deliverable File(s):** `backend/app.js`, `CONTRIBUTIONS.md`, `v3.0.0` Release

### 2. Melisa Dalkıran
- **Student ID:** 230205028
- **GitHub Username:** @melisadlk
- **Project Role:** Product Owner & Backend Developer (Authentication & Users)
- **Key Contributions & Responsibilities:**
  - Defined the Minimum Viable Product (MVP) scope, boundaries, user value, and core release features (event discovery, event creation, student registration, digital QR tickets, and verification) in `CampusEvent_MVP_Deliverable.pdf`.
  - Implemented user registration (`POST /auth/register`) with input validation and duplicate-email checking in `backend/routes/auth.js`.
  - Added secure password hashing and verification using `bcryptjs`, along with login authentication and JWT token generation (`POST /auth/login`) using `jsonwebtoken`.
  - Developed JWT authentication middleware (`backend/middleware/authentication.js`) to validate tokens and verify active user status, and implemented authenticated user profile endpoints in `backend/routes/users.js`.
  - Prepared individual Sprint 3 contribution documentation (`CampusEvent_Contribution.pdf`).
- **Traceability & Verification Links:**
  - **Branch:** `feature/auth-module`, `mvp`
  - **Issue:** Implement Auth module (`POST /auth/register`, `POST /auth/login`) & MVP Scope
  - **Pull Request:** #46 – Authentication Module (and MVP Deliverable PR)
  - **Deliverable File(s):** `backend/routes/auth.js`, `backend/routes/users.js`, `backend/middleware/authentication.js`, `CampusEvent_MVP_Deliverable.pdf`

### 3. Simge Kahveci
- **Student ID:** 230204030
- **GitHub Username:** @SimgeKahveci
- **Project Role:** Backend Developer (Ticketing & QR)
- **Key Contributions & Responsibilities:**
  - Implemented event registration and unique QR ticket token generation (`POST /register`) using Node.js/Express and SQLite, including event availability/status checks, capacity enforcement, and duplicate registration prevention.
  - Implemented QR ticket verification, single-use status enforcement (`UNUSED` -> `USED`), cancellation/already-used checks, and attendance recording (`POST /verify`).
  - Defined and initialized `registrations`, `tickets`, and `attendances` tables with foreign key constraints and uniqueness rules (`UNIQUE(student_id, event_id)`, unique `qr_token`, and one attendance per ticket).
  - Integrated ticket routes into the Express router (`backend/routes/tickets.js`) and documented Sprint 3 traceability.
- **Traceability & Verification Links:**
  - **Branch:** `feature/ticketing-js`
  - **Pull Request:** #47 (`feature/ticketing-js` -> `develop`)
  - **Deliverable File(s):** `backend/routes/tickets.js`, `CONTRIBUTIONS.md`

### 4. Elif Uyanık
- **Student ID:** 240201302
- **GitHub Username:** @elifuyanik06
- **Project Role:** Lead Software Architect & Tech Lead
- **Key Contributions & Responsibilities:**
  - Designed and implemented the relational SQLite database schema, including `users`, `events`, `registrations`, `tickets`, and `attendance` tables.
  - Developed the backend infrastructure using Node.js and Express.js and implemented Event Management REST API endpoints for listing, searching, retrieving, creating, and updating events.
  - Implemented input validation, error handling, role-based authorization, and event ownership checks, and resolved event authorization inconsistencies identified during QA review.
  - Integrated Authentication, User Management, and Ticketing/QR modules locally to verify database schema compatibility and architectural consistency across backend services.
  - Developed and executed 20 automated tests using Jest and Supertest (20/20 passed), reviewed and approved Pull Request #46 (Authentication Module), and resolved backend merge conflicts with `develop`.
- **Traceability & Verification Links:**
  - **Branch:** `feature/event-management`
  - **Issue:** #38 – Design DB schema & implement Events API
  - **Pull Request:** #48 – Event Management API and Database Infrastructure (Code Review: #46)
  - **Deliverable File(s):** `backend/database.js`, `backend/schema.sql`, `backend/routes/events.js`

### 5. Rumeysa Kurucan
- **Student ID:** 230205062
- **GitHub Username:** @RumeysaKrcn
- **Project Role:** DevOps, CI/CD & Cloud Deployment Engineer
- **Key Contributions & Responsibilities:**
  - Configured the automated GitHub Actions CI workflow (`.github/workflows/ci.yml`) for the Node.js backend service.
  - Automated dependency installation (`npm install`) and unit test execution (`npm test`) on pull requests and pushes to ensure code quality and coverage compliance before merging.
  - Configured GitHub organization (`SENG321Project`) permissions and linked the `Project321` repository to Render.
  - Set up and configured the Node.js Web Service (`Root Directory: backend`, `Build Command: npm install`, `Start Command: npm start`) and deployed the working MVP backend to production.
- **Traceability & Verification Links:**
  - **Issue:** Configure GitHub Actions CI pipeline (>=50% coverage) & deploy app
  - **Pull Request:** #45 – CI Pipeline Pull Request (`https://github.com/SENG321Project/Project321/pull/45`)
  - **GitHub Actions CI Results:** `https://github.com/SENG321Project/Project321/actions/runs/49016157012`
  - **Deployed Live Backend (Render):** `https://project321-1.onrender.com`
  - **Deliverable File(s):** `.github/workflows/ci.yml`, Live Render Deployment

### 6. Umut Sanem Akbayır
- **Student ID:** 230201061
- **GitHub Username:** @akbayirsanem21-sys
- **Project Role:** QA & Test Automation Lead
- **Key Contributions & Responsibilities:**
  - Developed and integrated automated backend test suites using Jest and Supertest covering authentication, authorization, event management, registration, QR ticket generation, ticket verification, and attendance tracking.
  - Implemented positive, negative, boundary, and input validation test scenarios and resolved test compatibility and merge issues.
  - Verified the successful execution of 112 automated tests across 10 test suites locally and on GitHub Actions CI.
  - Achieved **92.67%** statement coverage, **82.51%** branch coverage, **100%** function coverage, and **92.67%** line coverage, exceeding the minimum 50% coverage requirement.
  - Authored the Sprint 3 Test & Coverage Report (`CampusEvent_Sprint3_Test_Coverage_Report.pdf`) documenting local and CI test results, coverage metrics, and warnings.
- **Traceability & Verification Links:**
  - **Branch:** `feature/unit-tests`
  - **Issue:** #41 – Automated Unit Tests and Code Coverage
  - **Pull Request:** #49 – Sprint 3 - Automated Tests and Code Coverage
  - **Deliverable File(s):** `backend/tests/*`, `CampusEvent_Sprint3_Test_Coverage_Report.pdf`

---

## Sprint 4 – Individual Contributions

This section details the individual contributions of each team member for Sprint 4 (Final Release, Dockerization, Static Analysis, E2E Testing, Minimal Web UI & Submission Package) of the CampusEvent software engineering project, maintaining full traceability across issues, branches, pull requests, automated checks, and final deliverables.

### 1. Fırat Haki Beyhansoy
- **Student ID:** 240201062
- **GitHub Username:** @firathaki55
- **Project Role:** Scrum Master & Release / Integration Lead
- **Key Contributions & Responsibilities:**
  - Managed the Sprint 4 GitHub Kanban board, Issue tracking, and Pull Request workflow in `SENG321Project/Project321`, enforcing Git-Flow repository history preservation (merge commits only; no squash merges and no force pushes).
  - Tracked and coordinated cross-team Sprint 4 Pull Requests and Issues, including closing Issue #56 (Automated Integration/E2E Tests & Final Test Report), handling review requests on PR #59 and PR #62, and aligning final deliverables across PRs #58, #59, #61, #62, #63, #66, #67, and #68.
  - Implemented a minimal, dependency-free static web interface served by Express at `/ui` (`backend/public/index.html`, `backend/public/styles.css`, `backend/public/app.js`, and static serving in `backend/app.js`), connected via relative API paths to `/health` and `/api/v1/*` endpoints (registration/login/profile, event listing/search/create/edit, ticket registration with QR display, and QR verification) without modifying `package.json`, `Dockerfile`, `.dockerignore`, or `docker-compose.yml`, while preserving `GET /`, `GET /health`, and `/api-docs`.
  - Resolved SonarQube Cloud Quality Gate findings on PR #69 (adding accessible heading text in `backend/public/index.html` and handling promises properly in `backend/public/app.js`) prior to merging into `develop`.
  - Prepared and consolidated the final master `CONTRIBUTIONS.md` across Sprints 1–4 and the root `README.md`, and coordinated final release closeout (`develop` -> `main` merge commit, `v4.0.0` release/tag, clean-clone Docker verification, demo rehearsal, and final submission packaging).
- **Traceability & Verification Links:**
  - **Branch:** `feature/minimal-web-ui`, `feature/final-submission-readme`
  - **Issue:** Closed #56 – Automated Integration/E2E Tests & Final Test Report; Sprint 4 coordination & minimal web UI tracking
  - **Pull Request(s):** #69 (`feature/minimal-web-ui` – merged into `develop`); reviewed/coordinated PRs #59, #61, #62, #63, #66, #67, and #68
  - **Deliverable File(s):** `backend/public/index.html`, `backend/public/styles.css`, `backend/public/app.js`, `backend/app.js`, `README.md`, `CONTRIBUTIONS.md`, `v4.0.0` Release

### 2. Melisa Dalkıran
- **Student ID:** 230205028
- **GitHub Username:** @melisadlk
- **Project Role:** Product Owner
- **Key Contributions & Responsibilities:**
  - Reviewed and finalized the product scope and requirements based on the previously defined MVP and SRS, covering FR-01 through FR-36 across Account and access (FR-01–05), Event discovery (FR-06–10), Event management (FR-11–16), Registration and tickets (FR-17–25), Verification and attendance (FR-26–31), and Administration (FR-32–36), while confirming out-of-scope exclusions (online payments, live streaming, external ticket marketplaces, advanced AI recommendations, social media integration, and native mobile applications).
  - Confirmed core product priorities, target users, expected functionality, and product acceptance criteria for the final release.
  - Maintained alignment with her prior technical baseline from earlier sprints (user registration/login, password hashing, JWT authentication middleware, and protected user profile endpoint).
  - Documented team members' individual responsibilities and completed contributions, reviewed the final submission requirements, and coordinated collection of relevant deliverables.
  - Reviewed the team's reported final deliverables (working product, integration/E2E testing, Docker configuration, SonarQube analysis, technical documentation, and release preparation) and prepared the product introduction and demonstration plan for the final presentation.
- **Traceability & Verification Links:**
  - **Pull Request(s):** #66 (`CampusEvent_Product_Scope.pdf`), #67 (`CampusEvent_Final_Team_Responsibilities.pdf`)
  - **Deliverable File(s):** `CampusEvent_Product_Scope.pdf`, `CampusEvent_Final_Team_Responsibilities.pdf`

### 3. Simge Kahveci
- **Student ID:** 230204030
- **GitHub Username:** @SimgeKahveci
- **Project Role:** Implementation & Integration Engineer
- **Key Contributions & Responsibilities:**
  - Integrated Swagger UI (`/api-docs`) in `backend/app.js` using `openapi.yaml` (with `fs.existsSync` guard) for live API documentation and demo readiness.
  - Hardened `backend/routes/tickets.js` with atomic SQLite transactions (`BEGIN IMMEDIATE`), role checks, capacity and duplicate `409` enforcement, and double-use prevention on `POST /verify`.
  - Fixed the QR verification authorization gap by adding event ownership validation (`403 Forbidden` for non-owner organizers, with `administrator` exemption) and corresponding test coverage in `backend/tests/tickets.test.js`.
  - Fixed the overbooking race condition on ticket registration.
  - Delivered all final implementation and bug-fix changes via Git-Flow branches and Pull Requests, all passing CI and merged into `develop`.
- **Traceability & Verification Links:**
  - **Branch:** `feature/final-ui-and-fixes`, `fix/ticket-verify-ownership`, `fix/ticket-register-race-condition`
  - **Pull Request(s):** #58 (`feature/final-ui-and-fixes`), #61 (`fix/ticket-verify-ownership`), #62 (`fix/ticket-register-race-condition`) – all merged into `develop`
  - **Deliverable File(s):** `backend/app.js`, `backend/routes/tickets.js`, `backend/tests/tickets.test.js`, `openapi.yaml`

### 4. Elif Uyanık
- **Student ID:** 240201302
- **GitHub Username:** @elifuyanik06
- **Project Role:** Software Architect
- **Key Contributions & Responsibilities:**
  - Prepared final C4 Level 1 (System Context), Level 2 (Container), and Level 3 (Component) diagrams, along with UML use case, class, and sequence diagrams.
  - Documented the final system architecture, database relationships, backend components, REST API structure, Docker deployment architecture, and CI/CD workflow.
  - Validated database initialization, foreign key constraints, SQLite data persistence, Docker deployment, and container restart persistence.
  - Reviewed architectural consistency with system requirements, implemented API endpoints, event registration, QR ticket verification, event ownership, and capacity control mechanisms.
  - Independently executed and verified 122 backend tests and 10 Docker end-to-end tests, achieving 132 successful tests with zero failures, and compiled the final architecture documentation for submission.
- **Traceability & Verification Links:**
  - **Branch:** `feature/final-architecture-docs`
  - **Issue:** #53 – Docker DB Persistence Check & Final Architecture Diagrams
  - **Pull Request:** #68 – Sprint 4 – Final Architecture Diagrams and Technical Documentation
  - **Deliverable File(s):** `CampusEvent_Final_Architecture_Diagrams.pdf`

### 5. Rumeysa Kurucan
- **Student ID:** 230205062
- **GitHub Username:** @RumeysaKrcn
- **Project Role:** DevOps & CI/CD Engineer
- **Key Contributions & Responsibilities:**
  - Added `Dockerfile`, `docker-compose.yml`, and `.dockerignore` configuration for `campusevent-backend` with SQLite volume persistence and `JWT_SECRET` environment support; verified local build and startup via `docker compose up --build` and cleanup with `docker compose down` (preserving the SQLite volume).
  - Performed local HTTP smoke checks on port 3000 (`GET /health` returned `200 OK` with `{"status":"ok"}`, `POST /api/v1/tickets/register` enforced authentication with `401 Unauthorized`, and `GET /api/v1/tickets/verify` returned `404 Not Found`, logged as a follow-up item).
  - Maintained and verified the GitHub Actions pipeline (`.github/workflows/ci.yml`) and documented the Render deployment (`Project321-1` on `https://project321-1.onrender.com`), including a final post-merge verification check.
  - Configured SonarQube analysis (`sonar-project.properties`), reconciled coverage outputs (`coverage/lcov.info`), compiled DevOps and SonarQube technical debt reports, and prepared Docker/environment/volume run instructions for `README.md`.
- **Traceability & Verification Links:**
  - **Pull Request:** #59 – Docker and SonarQube setup
  - **Deployed Live Backend (Render):** `https://project321-1.onrender.com`
  - **Deliverable File(s):** `Dockerfile`, `docker-compose.yml`, `.dockerignore`, `.github/workflows/ci.yml`, `sonar-project.properties`, `CampusEvent_Sprint4_DevOps_Report.pdf`, `CampusEvent_SonarQube_Technical_Debt_Report.pdf`

### 6. Umut Sanem Akbayır
- **Student ID:** 230201061
- **GitHub Username:** @akbayirsanem21-sys
- **Project Role:** QA & Test Automation Engineer
- **Key Contributions & Responsibilities:**
  - Implemented automated integration and Docker-based end-to-end tests using Jest and Supertest validating the full workflow from registration and login to event creation, QR ticket generation, verification, and attendance tracking.
  - Tested duplicate registrations, duplicate QR scans, unauthorized access, and event capacity restrictions.
  - Identified and reported two bugs involving unauthorized organizer QR verification and concurrent registration beyond event capacity, and verified both bug fixes through regression testing.
  - Validated 122 local tests and 10 Docker E2E tests (132/132 passed across separate test runs), achieving **90.90%** statement coverage, **81.90%** branch coverage, **100%** function coverage, and **90.76%** line coverage.
  - Generated the LCOV coverage file for SonarQube analysis and prepared the final test report documenting scenarios, results, coverage metrics, defects, and regression testing.
- **Traceability & Verification Links:**
  - **Branch:** `feature/e2e-integration-tests`
  - **Issue:** #56 – Automated Integration/E2E Tests & Final Test Report
  - **Pull Request:** #63 – Sprint 4 - Integration/E2E Tests and Final Test Report
  - **Deliverable File(s):** `backend/tests/e2e.test.js`, `backend/tests/e2e.docker.test.js`, `CampusEvent_Final_Test_Report.pdf`
