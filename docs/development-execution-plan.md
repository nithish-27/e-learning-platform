# E-Learning Platform: Development Execution Plan

Date: 2026-12-04. Delivery window: 48 hours. **Actual status: see [Implementation status](#implementation-status) below.** The rest of this document is the original plan and is kept unchanged except for status columns.

## Implementation status

Updated as each module is finished. "Done" means implemented, tested and verified as described in the module's progress report in [progress-report.md](progress-report.md).

| Module | Blocks | Tasks | Status | Branch |
|---|---|---|---|---|
| Project initialization and platform foundation | B01 to B03 | T-001 to T-022 | Done before this phase (scaffold commit) | `main` |
| Authentication and roles | B04, B05 | T-023 to T-039 | Done | `feat/auth` |
| Course management | B06 | T-040 to T-048 | Done (T-048 P1 not added) | `feat/courses` |
| Enrollment and roster | B07 | T-049 to T-057 | Done (progress values added in module 6) | `feat/enrollment` |
| Test authoring | B08 | T-058 to T-066 | Done | `feat/tests` |
| Test taking and results | B09, B10 | T-067 to T-079 | Done (T-079 P1 checked in a browser, not automated) | `feat/attempts` |
| Progress and dashboards | B11 | T-080 to T-086 | Done | `feat/dashboards` |
| Integration and QA | B12 | T-087 to T-095 | Done (P1 T-089, T-091, T-094 not automated; see progress report) | `feat/qa` |
| Documentation and delivery | B13, B14 | T-096 to T-109 | Done except publishing: branches not pushed (GitHub access, see progress report); P1 deployment tasks T-099 to T-103 and T-108 not done | `docs/delivery` |

This plan says **what to do, in what order, and how to check it**. It does not repeat the design: for how, see [system-architecture.md](system-architecture.md) ("ARCH" below; endpoints `E01` to `E31` are in ARCH section 7).

Contents: 1 Summary · 2 Scope · 3 WBS · 4 Task inventory · 5 Modules · 6 Dependency graph · 7 Critical path · 8 48-hour schedule · 9 Frontend · 10 Backend · 11 Database · 12 AI workflow · 13 Prompts · 14 Testing · 15 Git · 16 Ready and Done · 17 Risks · 18 Deliverables · 19 Traceability

---

## 1. Executive Summary

| Item | Content |
|---|---|
| Goal | A working, tested, documented E-Learning application submitted inside 48 hours |
| Developer | One, using AI coding tools |
| Strategy | Vertical slices: each feature goes database, API, tests, screen before the next |
| Scope | All explicit requirements are P0. Quality extras are P1 or P2 |
| Tasks | 109: the 104 of [implementation-plan.md](implementation-plan.md) (same IDs) plus T-105 to T-109 for brief deliverables |
| Schedule | 26 focused hours across two days including buffers, then a reserve before the deadline |

> **Read this before relying on the schedule.** The task estimates (`Base est.`) for the P0 work add up to far more than the schedule gives. Section 8.1 shows the ratio. The schedule is a **target time box**, not a forecast. No speed has been measured. Checkpoints in section 8 decide early whether to switch to the minimum delivery plan.

### 1.1 Sources and conflicts

Sources read: the project requirements, [ux-blueprint.md](ux-blueprint.md), [technical-blueprint.md](technical-blueprint.md), ARCH, and the implementation plan.

| ID | Conflict or open item | Handling here | Needs approval |
|---|---|---|---|
| C-01 | Base estimates against the 48-hour window | Time boxes, checkpoints, fallback plan | **Yes** |
| C-02 | ARCH 14.6 lists refresh reuse detection and the tab lock as deferrable; it is part of approved control SEC-04 | Kept **P0**. Dropping it is the last resort (8.4) | Only if dropped |
| C-03 | In the earlier plan, mandatory tasks depend on optional ones (T-095 on T-089, T-091, T-094; T-104 on T-103) | Dependencies changed: T-095 needs T-087, T-088, T-092, T-093; T-104 needs T-097 | Yes |
| C-04 | Postman collection and mandatory generated API docs differ from the approved tools (ARCH ADR-14, not yet approved) | Assumed adopted. Fallback: hand-written API document from ARCH section 7 | Yes |
| C-05 | Extra `attempts {status, deadlineAt}` index and filtered-update design (ADR-13, ADR-15) not yet approved | Assumed adopted inside T-067, T-060 to T-062, T-070 | Yes |
| C-06 | Approved workflow wants a protected `main` with passing CI; CI is P1 here | Without CI, local lint, tests and build are the gate | Yes |
| C-07 | The brief timeline puts testing on day 2 | Tests are written inside each slice; day 2 only re-runs and fills gaps | No |
| C-08 | Priority of logout (T-032) was "Should" earlier | Raised to P0: needed for a usable session | No |

Open business assumptions (ARCH 21.3): U-02 progress means tests completed; U-03 correct answers shown after finishing, including expiry; U-04 one correct option, 1 mark; U-05 no autosave. The plan builds on these. Changing one after test taking is built costs rework.

### 1.2 Environment check

Run on 2026-12-04: Node `v24.21.0`, npm `11.19.0`, git `2.55.0`, Docker `29.8.1`, Compose `v5.5.1` are installed. Not checked: that the Docker engine is running, GitHub access, any hosting or Atlas account. The project folder holds only `docs/` and is not a git repository.

---

## 2. Project Scope and Priorities

### 2.1 Priority definitions

| Priority | Meaning | Rule |
|---|---|---|
| **P0** | Explicit requirement, approved security control, or mandatory deliverable | Must ship |
| **P1** | Improves quality, automation or presentation | Do when all P0 tasks of the current checkpoint pass |
| **P2** | Optional | Only with spare time |

### 2.2 Scope by treatment

| Treatment | Items |
|---|---|
| **Mandatory implementation** | All of FR-A, FR-B, FR-C, FR-D, BR-1 to 4, FR-E, TR-F, TR-B, TR-D, SR-1 to 9; API tests for the brief's eight scenario groups; README, API documentation, Postman collection, test cases with results, AI usage document, repository, screenshots or video |
| **Simplified implementation** | Mantine default look, no custom theme; progress is completed tests over relevant tests; admin dashboard is four cards and two tables; frontend verified mainly by hand; deployment optional (the brief accepts source plus run instructions) |
| **Deferred** (P1, P2) | CI, Playwright automation, UI component tests, coverage target, `explain()` check, Dockerfile and hosting, backups, demo data, database document, Sentry. Not in the requirements and droppable: question reordering, unsaved-changes warning in forms |
| **Out of scope** | Lessons, password reset, email verification, profile editing, user management, unenroll, certificates, payments, email, search, charts, answer autosave |

No explicitly required feature is deferred.

### 2.3 Mandatory deliverables (from the extended brief, section 7)

Frontend source, backend source, database models, API documentation, Postman collection or API testing documentation, test cases and results, README, AI prompts and workflow document, GitHub link, screenshots or short demo video. A hosted deployment is **not** listed.

---

## 3. Work Breakdown Structure

Level 1 phase (below the application), level 2 module group, level 3 feature, level 4 task. The application module of each task is in section 4.

```text
E-Learning Application
├── 1. Project Initialization
│   ├── Repository and packages
│   │   ├── T-001 Initialise git, .gitignore, GitHub repository, protect main
│   │   └── T-003 Install blueprint packages, commit lockfile
│   ├── Project configuration
│   │   └── T-002 Create workspaces, four package.json, .nvmrc, .npmrc
│   ├── Application skeletons
│   │   ├── T-004 Set up Vite, React, Mantine, PostCSS, dev proxy
│   │   └── T-005 Create app.js and server.js
│   ├── Development environment
│   │   ├── T-006 Docker Compose MongoDB replica set
│   │   └── T-008 .env.example and Zod environment validation
│   ├── Quality tooling
│   │   ├── T-007 ESLint, Prettier, root scripts
│   │   └── T-009 CI: lint, tests with replica set, build, audit
│   └── AI evidence
│       └── T-010 Create docs/ai-usage.md and keep it during the work
├── 2. Platform Foundation
│   ├── Database connection
│   │   └── T-011 Mongo connection and global Mongoose settings
│   ├── API infrastructure
│   │   ├── T-012 Shared constants and Zod primitives (ID, pagination, strict strings)
│   │   ├── T-013 validate() middleware writing req.valid
│   │   ├── T-014 AppError, 404 and error middleware (11000, CastError, validation, upload)
│   │   └── T-015 Response envelope and pagination helper
│   ├── Logging, security base, health
│   │   ├── T-016 Pino logging with redaction
│   │   ├── T-017 Helmet, body limit, general rate limit, trust proxy
│   │   └── T-018 Health endpoint and graceful shutdown
│   ├── Test harness
│   │   ├── T-019 API test harness: database reset, factories, high rate limits in tests
│   │   └── T-022 Web test setup with MSW and DOM stubs
│   └── Frontend foundation
│       ├── T-020 apiClient and query client
│       └── T-021 Router, layouts, shared components, error boundary, toasts, modals
├── 3. Authentication
│   ├── Models
│   │   ├── T-023 User model with unique email
│   │   └── T-024 Refresh token model with TTL index
│   ├── Registration
│   │   ├── T-025 Auth schemas in shared package
│   │   ├── T-026 Argon2id helper and unit test
│   │   └── T-027 Registration API
│   ├── Login and session
│   │   ├── T-028 JWT helper and refresh cookie helper
│   │   ├── T-029 Login API
│   │   └── T-030 Refresh rotation, reuse revocation, Origin check
│   ├── Authorization
│   │   ├── T-031 requireAuth, requireRole, role routers
│   │   ├── T-032 Logout and me APIs
│   │   └── T-033 Auth rate limits
│   ├── Seed and indexes
│   │   └── T-034 Admin seed and db:indexes script
│   ├── Auth screens
│   │   ├── T-035 AuthProvider, refresh-and-retry with navigator.locks
│   │   ├── T-036 Register and login pages
│   │   └── T-037 Route guards, role navigation, 403 page, logout button
│   └── Auth tests
│       ├── T-038 Auth and role API tests
│       └── T-039 Auth UI tests
├── 4. Course Management
│   ├── Course records
│   │   ├── T-040 Course model and shared schemas
│   │   ├── T-041 Admin create, list, detail, update APIs
│   │   └── T-042 Soft delete API
│   ├── Thumbnail
│   │   ├── T-043 Upload middleware with sharp; static /uploads
│   │   └── T-044 Thumbnail endpoint with old file cleanup
│   ├── Course screens
│   │   ├── T-045 Admin course list with status switch and delete dialog
│   │   └── T-046 Course create and edit form with thumbnail
│   ├── Course tests
│   │   ├── T-047 Course API tests
│   │   └── T-048 Course UI tests
│   └── Enrolled students
│       ├── T-055 Enrolled students API
│       └── T-056 Course detail with enrolled students table
├── 5. Student Learning
│   ├── Enrollment API
│   │   ├── T-049 Enrollment model with unique pair index
│   │   ├── T-050 Student catalogue and detail APIs
│   │   ├── T-051 Enroll API
│   │   └── T-052 My courses API (without progress)
│   ├── Catalogue and my courses
│   │   ├── T-053 Catalogue and detail pages with enroll
│   │   └── T-054 My courses page
│   ├── Enrollment tests
│   │   └── T-057 Enrollment and student list tests
│   └── Progress and student dashboard
│       ├── T-080 Progress function with unit tests
│       ├── T-081 Add progress to my courses and detail (API and UI)
│       ├── T-082 Student dashboard API
│       └── T-083 Student dashboard page
├── 6. Test Management
│   ├── Test API
│   │   ├── T-058 Test model with embedded questions and validators
│   │   ├── T-059 Test and question schemas
│   │   ├── T-060 Test create, list, detail, update, delete APIs
│   │   ├── T-061 Save questions API with lock filter and 1 MB route parser
│   │   └── T-062 Activation rule
│   ├── Authoring screens
│   │   ├── T-063 Test list and create or edit form
│   │   ├── T-064 Question builder
│   │   └── T-065 Activate, deactivate, delete UI and locked notice
│   └── Authoring tests
│       └── T-066 Test authoring tests
├── 7. Test Taking and Results
│   ├── Attempt model and logic
│   │   ├── T-067 Attempt model with unique pair index
│   │   ├── T-068 Scoring and deadline pure functions with unit tests
│   │   └── T-072 expireOverdue() function
│   ├── Attempt API
│   │   ├── T-069 Available tests and test summary APIs
│   │   ├── T-070 Start and resume API with transaction and answer-free serializer
│   │   ├── T-071 Submit API with atomic update
│   │   └── T-073 History and result APIs with ownership filter
│   ├── Attempt and result screens
│   │   ├── T-074 Available tests page and start dialog
│   │   ├── T-075 Attempt page: answers, countdown, auto-submit, leave warning
│   │   ├── T-076 Result page
│   │   └── T-077 History page
│   └── Attempt tests
│       ├── T-078 Attempt API tests: access, leakage, concurrency, expiry, edit lock
│       └── T-079 Attempt UI tests with fake timers
├── 8. Admin Dashboard
│   ├── Admin dashboard
│   │   ├── T-084 Admin statistics API
│   │   └── T-085 Admin dashboard page
│   └── Dashboard tests
│       └── T-086 Progress and dashboard tests
├── 9. Integration and Quality Assurance
│   ├── Integration
│   │   ├── T-087 Role matrix test over every endpoint
│   │   ├── T-088 Disable and delete effects across modules
│   │   ├── T-089 End-to-end journeys with Playwright
│   │   └── T-090 Review every screen for loading, empty, error, success states
│   └── Quality
│       ├── T-091 Close coverage gaps
│       ├── T-092 Security verification: headers, logs, secrets scan, audit, injection
│       ├── T-093 Responsive, keyboard and contrast check
│       ├── T-094 Query check with explain() on larger seed data
│       └── T-095 Fix defects and re-run the suite
└── 10. Documentation and Delivery
    ├── Documents and evidence
    │   ├── T-096 API documentation (OpenAPI and Scalar)
    │   ├── T-097 README: setup, environment, run, test
    │   ├── T-098 Database documentation
    │   ├── T-105 Postman collection for every endpoint with environment variables
    │   ├── T-106 Test execution report with evidence
    │   └── T-107 Screenshots or short demo video of both journeys
    ├── Deployment and data
    │   ├── T-099 Dockerfile and SPA serving with fallback (/{*splat})
    │   ├── T-100 Atlas cluster, database user, access list
    │   ├── T-101 Railway service, volume, variables, pre-deploy indexes, admin seed
    │   ├── T-102 Backups and one restore test
    │   ├── T-103 Production verification of both journeys
    │   └── T-108 Development demo data script
    └── Submission
        ├── T-104 Test results report, AI usage document, handover
        └── T-109 Final submission check: clean clone, secrets scan, links, repository access
```

---

## 4. Complete Task Inventory

"Estimate" is the base estimate from the implementation plan in hours (judgment, not measured), including review of generated code; sections 7 and 8 call it "Base est.". "Phase" gives the phase number and the schedule block of section 8; "Spare" means only if time remains. Requirement links are in section 19.

### 1. Project Initialization

| Task ID | Phase | Module | Submodule | Task Description | Layer | Priority | Estimate (h) | Dependencies | Acceptance Criteria |
|---|---|---|---|---|---|---|---|---|---|
| T-001 | 1 / B01 | Platform | Repository and packages | Initialise git, `.gitignore`, GitHub repository, protect `main` | DevOps | P0 | 1 | none | `.env` and `node_modules` ignored; first commit pushed |
| T-002 | 1 / B01 | Platform | Project configuration | Create workspaces, four `package.json`, `.nvmrc`, `.npmrc` | DevOps | P0 | 1 | T-001 | `npm install` succeeds |
| T-003 | 1 / B01 | Platform | Repository and packages | Install blueprint packages, commit lockfile | DevOps | P0 | 1 | T-002 | `npm ci` succeeds from a clean clone |
| T-004 | 1 / B02 | Platform | Application skeletons | Set up Vite, React, Mantine, PostCSS, dev proxy | Frontend | P0 | 2 | T-003 | Page renders; `/api` proxied |
| T-005 | 1 / B02 | Platform | Application skeletons | Create `app.js` and `server.js` | Backend | P0 | 1 | T-003 | Server starts on port 4000 |
| T-006 | 1 / B02 | Platform | Development environment | Docker Compose MongoDB replica set | DevOps | P0 | 1.5 | T-001 | A test transaction commits |
| T-007 | 1 / Spare | Platform | Quality tooling | ESLint, Prettier, root scripts | DevOps | P1 | 1 | T-003 | `lint` and `format:check` pass |
| T-008 | 1 / B02 | Platform | Development environment | `.env.example` and Zod environment validation | Security | P0 | 1 | T-005 | Missing variable stops startup and names it |
| T-009 | 1 / Spare | Platform | Quality tooling | CI: lint, tests with replica set, build, audit | DevOps | P1 | 2 | T-006, T-007 | Pipeline green on a pull request |
| T-010 | 1 / B01 | Platform | AI evidence | Create `docs/ai-usage.md` and keep it during the work | Documentation | P0 | 0.5 | T-001 | Tool and first prompts recorded |

### 2. Platform Foundation

| Task ID | Phase | Module | Submodule | Task Description | Layer | Priority | Estimate (h) | Dependencies | Acceptance Criteria |
|---|---|---|---|---|---|---|---|---|---|
| T-011 | 2 / B03 | Platform | Database connection | Mongo connection and global Mongoose settings | Database | P0 | 1 | T-006, T-008 | Connects with settings active |
| T-012 | 2 / B03 | Platform | API infrastructure | Shared constants and Zod primitives (ID, pagination, strict strings) | Backend | P0 | 2 | T-003 | Imported by web and API |
| T-013 | 2 / B03 | Platform | API infrastructure | `validate()` middleware writing `req.valid` | Security | P0 | 1.5 | T-005, T-012 | Unknown field and bad ID give 400 |
| T-014 | 2 / B03 | Platform | API infrastructure | `AppError`, 404 and error middleware (11000, CastError, validation, upload) | Backend | P0 | 2 | T-005 | Envelope correct; no stack in response |
| T-015 | 2 / B03 | Platform | API infrastructure | Response envelope and pagination helper | Backend | P0 | 1 | T-012 | `meta` correct; pageSize capped at 100 |
| T-016 | 2 / B03 | Platform | Logging, security base, health | Pino logging with redaction | Backend | P0 | 1 | T-005 | No password, cookie or token in logs |
| T-017 | 2 / B03 | Platform | Logging, security base, health | Helmet, body limit, general rate limit, trust proxy | Security | P0 | 1.5 | T-005 | Headers present; 429 and 413 work |
| T-018 | 2 / B03 | Platform | Logging, security base, health | Health endpoint and graceful shutdown | Backend | P0 | 0.5 | T-011 | Health returns 200 |
| T-019 | 2 / B03 | Platform | Test harness | API test harness: database reset, factories, high rate limits in tests | Testing | P0 | 2.5 | T-011, T-014 | Sample test passes |
| T-020 | 2 / B03 | Platform | Frontend foundation | `apiClient` and query client | Frontend | P0 | 2 | T-004 | Errors parsed into one shape |
| T-021 | 2 / B03 | Platform | Frontend foundation | Router, layouts, shared components, error boundary, toasts, modals | Frontend | P0 | 4 | T-004 | Usable at 360 px and desktop |
| T-022 | 2 / Spare | Platform | Test harness | Web test setup with MSW and DOM stubs | Testing | P1 | 1.5 | T-004 | Sample component test passes |

### 3. Authentication

| Task ID | Phase | Module | Submodule | Task Description | Layer | Priority | Estimate (h) | Dependencies | Acceptance Criteria |
|---|---|---|---|---|---|---|---|---|---|
| T-023 | 3 / B04 | Authentication | Models | User model with unique email | Database | P0 | 1 | T-011 | Duplicate insert fails |
| T-024 | 3 / B04 | Authentication | Models | Refresh token model with TTL index | Database | P0 | 1 | T-011 | Indexes declared |
| T-025 | 3 / B04 | Authentication | Registration | Auth schemas in shared package | Backend | P0 | 0.5 | T-012 | `role` rejected |
| T-026 | 3 / B04 | Authentication | Registration | Argon2id helper and unit test | Security | P0 | 1 | T-023 | Right password verifies; wrong fails |
| T-027 | 3 / B04 | Authentication | Registration | Registration API | Backend | P0 | 1.5 | T-013, T-014, T-025, T-026 | 201 student; duplicate 409 |
| T-028 | 3 / B04 | Authentication | Login and session | JWT helper and refresh cookie helper | Security | P0 | 2 | T-008, T-024 | Tampered or expired token rejected |
| T-029 | 3 / B04 | Authentication | Login and session | Login API | Backend | P0 | 1.5 | T-027, T-028 | Same 401 for both failures |
| T-030 | 3 / B04 | Authentication | Login and session | Refresh rotation, reuse revocation, Origin check | Security | P0 | 3 | T-029 | Reused token revokes family |
| T-031 | 3 / B04 | Authentication | Authorization | `requireAuth`, `requireRole`, role routers | Security | P0 | 1.5 | T-028 | 401 and 403 correct |
| T-032 | 3 / B04 | Authentication | Authorization | Logout and `me` APIs | Backend | P0 | 1 | T-030, T-031 | Refresh fails after logout |
| T-033 | 3 / B04 | Authentication | Authorization | Auth rate limits | Security | P0 | 0.5 | T-017, T-029 | 11th login attempt gets 429 |
| T-034 | 3 / B04 | Authentication | Seed and indexes | Admin seed and `db:indexes` script | Database | P0 | 1 | T-023, T-026 | Re-run creates no duplicate |
| T-035 | 3 / B05 | Authentication | Auth screens | `AuthProvider`, refresh-and-retry with `navigator.locks` | Frontend | P0 | 3 | T-020, T-030 | Reload keeps session; one retry only |
| T-036 | 3 / B05 | Authentication | Auth screens | Register and login pages | Frontend | P0 | 2.5 | T-021, T-025, T-035 | Field and server errors shown |
| T-037 | 3 / B05 | Authentication | Auth screens | Route guards, role navigation, 403 page, logout button | Frontend | P0 | 2 | T-032, T-035 | Student cannot open admin pages |
| T-038 | 3 / B04 | Authentication | Auth tests | Auth and role API tests | Testing | P0 | 3 | T-019, T-032, T-033, T-034 | TC-AUTH-01 to 12 pass |
| T-039 | 3 / Spare | Authentication | Auth tests | Auth UI tests | Testing | P1 | 1.5 | T-022, T-036, T-037 | TC-AUTH-13 to 15 pass |

### 4. Course Management

| Task ID | Phase | Module | Submodule | Task Description | Layer | Priority | Estimate (h) | Dependencies | Acceptance Criteria |
|---|---|---|---|---|---|---|---|---|---|
| T-040 | 4 / B06 | Courses | Course records | Course model and shared schemas | Database | P0 | 1 | T-012, T-023 | Enum and index declared |
| T-041 | 4 / B06 | Courses | Course records | Admin create, list, detail, update APIs | Backend | P0 | 3 | T-031, T-040 | Status changes through update |
| T-042 | 4 / B06 | Courses | Course records | Soft delete API | Backend | P0 | 0.5 | T-041 | Deleted course absent from lists |
| T-043 | 4 / B06 | Courses | Thumbnail | Upload middleware with sharp; static `/uploads` | Security | P0 | 2.5 | T-014, T-031 | Renamed text file rejected |
| T-044 | 4 / B06 | Courses | Thumbnail | Thumbnail endpoint with old file cleanup | Backend | P0 | 1 | T-041, T-043 | Replace leaves one file |
| T-045 | 4 / B06 | Courses | Course screens | Admin course list with status switch and delete dialog | Frontend | P0 | 3 | T-037, T-041, T-042 | Loading, empty, error, success present |
| T-046 | 4 / B06 | Courses | Course screens | Course create and edit form with thumbnail | Frontend | P0 | 3 | T-044, T-045 | Preview and errors work |
| T-047 | 4 / B06 | Courses | Course tests | Course API tests | Testing | P0 | 2.5 | T-019, T-042, T-044 | TC-CRS-01 to 06, 08, 09 pass |
| T-048 | 4 / Spare | Courses | Course tests | Course UI tests | Testing | P1 | 1 | T-022, T-046 | Form validation covered |
| T-055 | 4 / B07 | Courses | Enrolled students | Enrolled students API | Backend | P0 | 1 | T-041, T-049 | Name, email, date only |
| T-056 | 4 / B07 | Courses | Enrolled students | Course detail with enrolled students table | Frontend | P0 | 1.5 | T-046, T-055 | Paginated; empty state |

### 5. Student Learning

| Task ID | Phase | Module | Submodule | Task Description | Layer | Priority | Estimate (h) | Dependencies | Acceptance Criteria |
|---|---|---|---|---|---|---|---|---|---|
| T-049 | 5 / B07 | Student learning | Enrollment API | Enrollment model with unique pair index | Database | P0 | 0.5 | T-040 | Duplicate insert fails |
| T-050 | 5 / B07 | Student learning | Enrollment API | Student catalogue and detail APIs | Backend | P0 | 2 | T-031, T-049 | Disabled and deleted hidden |
| T-051 | 5 / B07 | Student learning | Enrollment API | Enroll API | Backend | P0 | 1 | T-050 | 201 then 409 |
| T-052 | 5 / B07 | Student learning | Enrollment API | My courses API (without progress) | Backend | P0 | 1 | T-051 | Only own courses |
| T-053 | 5 / B07 | Student learning | Catalogue and my courses | Catalogue and detail pages with enroll | Frontend | P0 | 3 | T-037, T-051 | Badge updates after enroll |
| T-054 | 5 / B07 | Student learning | Catalogue and my courses | My courses page | Frontend | P0 | 1.5 | T-052, T-053 | Empty state links to catalogue |
| T-057 | 5 / B07 | Student learning | Enrollment tests | Enrollment and student list tests | Testing | P0 | 2 | T-019, T-052, T-055 | TC-STU-01 to 06, TC-CRS-07, 10 pass |
| T-080 | 5 / B11 | Student learning | Progress and student dashboard | Progress function with unit tests | Backend | P0 | 1 | T-067 | Zero tests handled |
| T-081 | 5 / B11 | Student learning | Progress and student dashboard | Add progress to my courses and detail (API and UI) | Integration | P0 | 2 | T-054, T-072, T-080 | Updates after submit |
| T-082 | 5 / B11 | Student learning | Progress and student dashboard | Student dashboard API | Backend | P0 | 1.5 | T-073, T-081 | Own data only |
| T-083 | 5 / B11 | Student learning | Progress and student dashboard | Student dashboard page | Frontend | P0 | 2.5 | T-082 | New student sees empty state |

### 6. Test Management

| Task ID | Phase | Module | Submodule | Task Description | Layer | Priority | Estimate (h) | Dependencies | Acceptance Criteria |
|---|---|---|---|---|---|---|---|---|---|
| T-058 | 6 / B08 | Test authoring | Test API | Test model with embedded questions and validators | Database | P0 | 1.5 | T-040 | Two correct options fail |
| T-059 | 6 / B08 | Test authoring | Test API | Test and question schemas | Backend | P0 | 1 | T-012 | Limits enforced |
| T-060 | 6 / B08 | Test authoring | Test API | Test create, list, detail, update, delete APIs | Backend | P0 | 3 | T-031, T-058, T-059 | Deleted course refused |
| T-061 | 6 / B08 | Test authoring | Test API | Save questions API with lock filter and 1 MB route parser | Backend | P0 | 2 | T-060 | 409 when `hasAttempts` |
| T-062 | 6 / B08 | Test authoring | Test API | Activation rule | Backend | P0 | 1 | T-061 | Incomplete test gives 409 |
| T-063 | 6 / B08 | Test authoring | Authoring screens | Test list and create or edit form | Frontend | P0 | 3 | T-045, T-060 | Duration validated |
| T-064 | 6 / B08 | Test authoring | Authoring screens | Question builder | Frontend | P0 | 5 | T-061, T-063 | Exactly one correct enforced |
| T-065 | 6 / B08 | Test authoring | Authoring screens | Activate, deactivate, delete UI and locked notice | Frontend | P0 | 1.5 | T-062, T-064 | Server errors shown |
| T-066 | 6 / B08 | Test authoring | Authoring tests | Test authoring tests | Testing | P0 | 2.5 | T-019, T-062 | TC-TST-01 to 07 pass |

### 7. Test Taking and Results

| Task ID | Phase | Module | Submodule | Task Description | Layer | Priority | Estimate (h) | Dependencies | Acceptance Criteria |
|---|---|---|---|---|---|---|---|---|---|
| T-067 | 7 / B09 | Test taking | Attempt model and logic | Attempt model with unique pair index | Database | P0 | 0.5 | T-058 | Duplicate insert fails |
| T-068 | 7 / B09 | Test taking | Attempt model and logic | Scoring and deadline pure functions with unit tests | Backend | P0 | 2 | T-058 | Boundaries covered |
| T-069 | 7 / B09 | Test taking | Attempt API | Available tests and test summary APIs | Backend | P0 | 2.5 | T-049, T-062, T-067 | Enrolled, active tests plus in-progress attempts; summary has no questions |
| T-070 | 7 / B09 | Test taking | Attempt API | Start and resume API with transaction and answer-free serializer | Security | P0 | 3.5 | T-068, T-069 | No `isCorrect` in the body; resume works after deactivate, disable or delete |
| T-071 | 7 / B09 | Test taking | Attempt API | Submit API with atomic update | Backend | P0 | 2.5 | T-070 | One of two parallel submits succeeds |
| T-072 | 7 / B09 | Test taking | Attempt model and logic | `expireOverdue()` function | Backend | P0 | 1 | T-067, T-068 | Overdue becomes expired, score 0 |
| T-073 | 7 / B09 | Test taking | Attempt API | History and result APIs with ownership filter | Backend | P0 | 2 | T-071, T-072 | Other student gets 404 |
| T-074 | 7 / B10 | Test taking | Attempt and result screens | Available tests page and start dialog | Frontend | P0 | 2 | T-053, T-069 | Start, Resume, Completed correct |
| T-075 | 7 / B10 | Test taking | Attempt and result screens | Attempt page: answers, countdown, auto-submit, leave warning | Frontend | P0 | 5.5 | T-071, T-074 | Direct open shows test summary before start; submits at zero |
| T-076 | 7 / B10 | Test taking | Attempt and result screens | Result page | Frontend | P0 | 2 | T-073, T-075 | Score and review shown |
| T-077 | 7 / B10 | Test taking | Attempt and result screens | History page | Frontend | P0 | 1.5 | T-073, T-076 | Rows open results |
| T-078 | 7 / B09 | Test taking | Attempt tests | Attempt API tests: access, leakage, concurrency, expiry, edit lock | Testing | P0 | 4 | T-019, T-073 | TC-ATT-01 to 12, 15, 16, TC-TST-08 pass |
| T-079 | 7 / Spare | Test taking | Attempt tests | Attempt UI tests with fake timers | Testing | P1 | 2 | T-022, T-075 | TC-ATT-13, 14 pass |

### 8. Admin Dashboard

| Task ID | Phase | Module | Submodule | Task Description | Layer | Priority | Estimate (h) | Dependencies | Acceptance Criteria |
|---|---|---|---|---|---|---|---|---|---|
| T-084 | 8 / B11 | Admin dashboard | Admin dashboard | Admin statistics API | Backend | P0 | 2 | T-049, T-067, T-072 | Totals match seeded data |
| T-085 | 8 / B11 | Admin dashboard | Admin dashboard | Admin dashboard page | Frontend | P0 | 2.5 | T-037, T-084 | Four cards, two tables |
| T-086 | 8 / B11 | Admin dashboard | Dashboard tests | Progress and dashboard tests | Testing | P0 | 2 | T-083, T-085 | TC-STU-07 to 09, TC-DASH-01 to 05 pass |

### 9. Integration and Quality Assurance

| Task ID | Phase | Module | Submodule | Task Description | Layer | Priority | Estimate (h) | Dependencies | Acceptance Criteria |
|---|---|---|---|---|---|---|---|---|---|
| T-087 | 9 / B12 | Platform | Integration | Role matrix test over every endpoint | Security | P0 | 2 | T-086 | Each route tested with no token, student, admin |
| T-088 | 9 / B12 | Platform | Integration | Disable and delete effects across modules | Integration | P0 | 2 | T-086 | TC-INT-02 and 03 pass |
| T-089 | 9 / Spare | Platform | Integration | End-to-end journeys with Playwright | Testing | P1 | 4 | T-086 | TC-INT-01 passes |
| T-090 | 9 / B12 | Platform | Integration | Review every screen for loading, empty, error, success states | Integration | P0 | 2 | T-086 | Checklist complete; TC-PLT-01 passes |
| T-091 | 9 / Spare | Platform | Quality | Close coverage gaps | Testing | P1 | 3 | T-087, T-088 | 80% lines on API modules |
| T-092 | 9 / B12 | Platform | Quality | Security verification: headers, logs, secrets scan, audit, injection | Security | P0 | 3 | T-087 | TC-PLT-03 to 05, 07 pass |
| T-093 | 9 / B12 | Platform | Quality | Responsive, keyboard and contrast check | Testing | P0 | 2 | T-090 | No blocking issue at 360, 768, 1280 px; TC-PLT-02 passes |
| T-094 | 9 / Spare | Platform | Quality | Query check with `explain()` on larger seed data | Testing | P1 | 1.5 | T-086 | TC-PLT-06 passes |
| T-095 | 9 / B12 | Platform | Quality | Fix defects and re-run the suite | Integration | P0 | 8 | T-087, T-088, T-092, T-093 | All Must tests pass |

### 10. Documentation and Delivery

| Task ID | Phase | Module | Submodule | Task Description | Layer | Priority | Estimate (h) | Dependencies | Acceptance Criteria |
|---|---|---|---|---|---|---|---|---|---|
| T-096 | 10 / B13 | Platform | Documents and evidence | API documentation (OpenAPI and Scalar) | Documentation | P0 | 3 | T-086 | Every endpoint listed |
| T-097 | 10 / B13 | Platform | Documents and evidence | README: setup, environment, run, test | Documentation | P0 | 2 | T-095 | A clean clone runs by following it |
| T-098 | 10 / Spare | Platform | Documents and evidence | Database documentation | Documentation | P1 | 1 | T-086 | Collections and indexes described |
| T-099 | 10 / Spare | Platform | Deployment and data | Dockerfile and SPA serving with fallback (`/{*splat}`) | DevOps | P1 | 2 | T-095 | Deep link reload works in the image |
| T-100 | 10 / Spare | Platform | Deployment and data | Atlas cluster, database user, access list | DevOps | P1 | 1 | T-001 | Least privilege; TLS |
| T-101 | 10 / Spare | Platform | Deployment and data | Railway service, volume, variables, pre-deploy indexes, admin seed | DevOps | P1 | 2.5 | T-099, T-100 | Site reachable over HTTPS |
| T-102 | 10 / Spare | Platform | Deployment and data | Backups and one restore test | DevOps | P2 | 1 | T-101 | Restore verified |
| T-103 | 10 / Spare | Platform | Deployment and data | Production verification of both journeys | Testing | P1 | 1 | T-101 | Secure cookie set; uploads survive redeploy |
| T-104 | 10 / B13 | Platform | Submission | Test results report, AI usage document, handover | Documentation | P0 | 2 | T-097 | Delivered |
| T-105 | 10 / B13 | Platform | Documents and evidence | Postman collection for every endpoint with environment variables | Documentation | P0 | 1 | T-096 | Imports and runs against a local server; no real credentials inside |
| T-106 | 10 / B13 | Platform | Documents and evidence | Test execution report with evidence | Documentation | P0 | 1 | T-095 | Every test ID has Pass, Fail or Not run |
| T-107 | 10 / B13 | Platform | Documents and evidence | Screenshots or short demo video of both journeys | Documentation | P0 | 1 | T-095 | Shows student and admin journeys; no secrets visible |
| T-108 | 10 / Spare | Platform | Deployment and data | Development demo data script | Database | P1 | 1 | T-034, T-058 | Repeatable; refuses production |
| T-109 | 10 / B14 | Platform | Submission | Final submission check: clean clone, secrets scan, links, repository access | DevOps | P0 | 1 | T-104, T-105, T-106, T-107 | Clean clone runs from README; link opens for the assessor |

---

## 5. Module-Wise Development Plan

For each module: A overview, B backend, C frontend, D integration, E acceptance. Controllers are the route handlers; there is no repository layer (ARCH 5.1).

### 5.1 Platform Foundation

**A. Overview.** Purpose: shared base. Features: PLT-001 to PLT-007. Roles: all. Depends on: nothing. Outcome: a running web app and API with one error shape, validation and a database that supports transactions.

| Area | Work | Tasks |
|---|---|---|
| B: schema and models | Connection settings, index script | T-011, T-034 |
| B: validation, errors | Shared primitives, `validate()`, `AppError`, envelope, pagination | T-012 to T-015 |
| B: middleware, services | helmet, limits, logging, health, shutdown | T-016 to T-018 |
| B: API tests | Harness with `_test` database guard and factories | T-019 |
| C: layouts, components, state | Router, three layouts, `StateBoundary`, `DataTable`, query client | T-021 |
| C: API integration | `apiClient`, error parsing | T-020 |
| C: states, responsive | Loading, empty, error, success in shared components; 360 px | T-021 |
| C: component tests | Setup with MSW (P1) | T-022 |

**D. Integration.** Proxy reaches `/api/health`; an invalid request shows the error envelope in the browser; a test transaction commits.

**E. Done when:** health returns 200; a bad body gives 400 with `details`; an unknown route gives 404; startup fails on a missing variable; no secret is logged. Tests: TC-PLT-03 to 05, 07.

### 5.2 Authentication and Roles

**A. Overview.** Purpose: identity and access. Features: AUTH-001 to 009. Roles: visitor, student, admin. Depends on: platform. Outcome: both roles log in; each reaches only its own area and APIs.

| Area | Work | Tasks |
|---|---|---|
| B: schema, models | `users`, `refreshTokens` | T-023, T-024 |
| B: validation | Auth schemas | T-025 |
| B: services, business logic | Hashing, JWT, register, login, rotation, logout | T-026 to T-030, T-032 |
| B: middleware, routes | `requireAuth`, `requireRole`, limiters | T-031, T-033 |
| B: seed | Admin account | T-034 |
| B: error handling | `EMAIL_TAKEN`, `INVALID_CREDENTIALS`, 401, 403 | T-027, T-029, T-031 |
| B: API tests | TC-AUTH-01 to 12 | T-038 |
| C: state, API integration | `AuthProvider`, single refresh and retry | T-035 |
| C: pages, forms | Register, login, field and server errors, loading | T-036 |
| C: layouts, access | Guards, navigation by role, 403, logout | T-037 |
| C: component tests | TC-AUTH-13 to 15 (P1; by hand if skipped) | T-039 |

**D. Integration.** Register then log in from the browser; reload keeps the session; the cookie shows `HttpOnly`, `Secure`, `SameSite=Strict`; a student token on an admin route gets 403; the user document stores a hash.

**E. Done when:** TC-AUTH-01 to 12 pass, TC-AUTH-13 to 15 are executed, and no token is in web storage.

### 5.3 Course Management

**A. Overview.** Features: CRS-001 to 007. Role: admin. Depends on: authentication; the roster needs enrollment. Outcome: admin maintains courses with images.

| Area | Work | Tasks |
|---|---|---|
| B: schema, validation | `courses`, shared schemas | T-040 |
| B: routes, services, rules | Create, list, view, edit, status, soft delete | T-041, T-042 |
| B: middleware | Upload with `sharp`; thumbnail replace | T-043, T-044 |
| B: roster | Enrolled students | T-055 |
| B: error handling | 400, 404, 413, `INVALID_FILE` | T-041, T-043 |
| B: API tests | TC-CRS-01 to 10 | T-047, T-057 |
| C: pages, components | List, form with image, detail with roster | T-045, T-046, T-056 |
| C: states, responsive | Skeleton, "No courses yet", retry, toasts; table scrolls | T-045, T-056 |
| C: component tests | P1 | T-048 |

**D. Integration.** Request and response match E06 to E12; created course persists; image failure after create keeps the course; student gets 403.

**E. Done when:** an admin can create, edit, enable, disable and delete a course, upload an image and see enrolled students; TC-CRS-01 to 10 pass.

### 5.4 Student Learning

**A. Overview.** Features: STU-001 to 006. Role: student. Depends on: courses; progress and dashboard depend on attempts. Outcome: students enroll and follow progress.

| Area | Work | Tasks |
|---|---|---|
| B: schema | `enrollments`, unique pair | T-049 |
| B: routes, services | Catalogue, detail, enroll, my courses | T-050 to T-052 |
| B: business logic | Pure progress function, dashboard | T-080 to T-082 |
| B: errors | 404 unavailable, 409 enrolled | T-051 |
| B: API tests | TC-STU-01 to 09 | T-057, T-086 |
| C: pages | Catalogue, detail, my courses, dashboard | T-053, T-054, T-081, T-083 |
| C: state, states | Invalidate after enroll; empty states with links | T-053, T-054 |

**D. Integration.** Enrolled badge updates; a second enroll gives 409 and one record; two students see only their own courses.

**E. Done when:** TC-STU-01 to 09 pass and progress changes after a submission.

### 5.5 Test Authoring

**A. Overview.** Features: TST-001 to 007. Role: admin. Depends on: courses. Outcome: complete, active tests that cannot be altered after use.

| Area | Work | Tasks |
|---|---|---|
| B: schema, validation | Embedded questions, one-correct validator | T-058, T-059 |
| B: routes, services | CRUD, save questions with lock, activation | T-060 to T-062 |
| B: errors | `TEST_LOCKED`, `TEST_INCOMPLETE`, 413 | T-061, T-062 |
| B: API tests | TC-TST-01 to 07 (08 with attempts) | T-066 |
| C: pages, forms | List, create, edit | T-063 |
| C: question builder | List fields, options, correct choice, error focus | T-064 |
| C: actions, states | Activate, deactivate, delete, locked notice | T-065 |

**D. Integration.** Server `details` paths mark the right question; 100-question save succeeds; admin response shows `hasAttempts` and `isComplete`.

**E. Done when:** an admin builds and activates a test in the UI and TC-TST-01 to 07 pass.

### 5.6 Test Taking and Results

**A. Overview.** Features: ATT-001 to 007. Role: student. Depends on: authoring, enrollment. Outcome: one timed attempt per test, scored by the server. **Highest-risk module.**

| Area | Work | Tasks |
|---|---|---|
| B: schema | `attempts`, unique pair, indexes | T-067 |
| B: business logic | `scoring`, `deadline`, `expireOverdue` (write tests first) | T-068, T-072 |
| B: routes, services | Available and summary; start and resume; submit; history and result | T-069 to T-071, T-073 |
| B: security | Answer-free serializer, ownership, enrollment | T-070, T-073 |
| B: API tests | TC-ATT-01 to 12, 15, 16, TC-TST-08 | T-078 |
| C: pages | Available tests with start dialog; attempt; result; history | T-074 to T-077 |
| C: state | Local selections, countdown from server deadline, auto-submit, retry | T-075 |
| C: component tests | TC-ATT-13, 14 (P1; by hand if skipped) | T-079 |

**D. Integration.** Inspect the network response for `isCorrect`; submit twice from two tabs; let the timer expire; open another student's result URL.

**E. Done when:** all TC-ATT and TC-TST-08 pass and the four business rules BR-1 to BR-4 are each shown by a passing test.

### 5.7 Admin Dashboard

**A. Overview.** Features: DASH-001 to 007. Role: admin. Depends on: all data modules.

| Area | Work | Tasks |
|---|---|---|
| B: services, routes | Counts and two recent lists (E19) | T-084 |
| B: API tests | TC-DASH-01 to 04 | T-086 |
| C: page | Four cards, two tables, empty and error states | T-085 |
| C: responsive | 1, 2 or 4 cards per row | T-085 |

**D. Integration.** Totals match the database after the end-to-end journey; student gets 403.

**E. Done when:** TC-DASH-01 to 05 are executed and pass.

---

## 6. Development Dependency Graph

```mermaid
flowchart TD
  INIT["B01-B02 Setup and skeletons"] --> FND["B03 Foundation: API core and UI shell"]
  FND --> AUTHB["B04 Auth API"]
  AUTHB --> AUTHF["B05 Auth screens"]
  AUTHB --> CRS["B06 Courses"]
  AUTHF --> CRS
  CRS --> ENR["B07 Enrollment and roster"]
  CRS --> TST["B08 Test authoring"]
  ENR --> ATTB["B09 Attempt API"]
  TST --> ATTB
  ATTB --> ATTF["B10 Attempt screens"]
  ATTB --> DASH["B11 Progress and dashboards"]
  ENR --> DASH
  ATTF --> QA["B12 Integration, security, fixes"]
  DASH --> QA
  QA --> DOC["B13 Documents and evidence"]
  DOC --> SUB["B14 Submission check"]
```

| Kind | Items |
|---|---|
| Blocking | T-031 (every protected API), T-021 (every screen), T-040 (courses, tests), T-058 (tests, attempts), T-067 and T-070 (taking, progress, statistics) |
| Can start independently | T-004 and T-005 after packages; T-010 from the start; T-068 and T-080 (pure functions) once models are known; T-100 (P1) any time |
| Parallel with an AI agent | A screen against the contract and MSW while the API is built; tests from the test table while code is reviewed; documents from ARCH |
| High-risk dependencies | Replica set before any transaction (T-006); refresh behaviour before all screens (T-035); answer serializer before attempt screens (T-070) |

One person reviews everything, so run at most **one** background agent task at a time, on files the foreground work does not touch.

---

## 7. Critical Path Analysis

Computed from the dependencies in section 4, P0 tasks only, in base estimate hours.

| Measure | Value |
|---|---|
| Longest dependency chain | **51 h** over 25 tasks |
| All P0 work | 177 h in 93 tasks |
| P1 and P2 | 26 h and 1 h |
| Scheduled block time for P0 | 23.75 h |

Chain: T-001 → T-002 → T-003 → T-005 → T-008 → T-011 → T-024 → T-028 → T-031 → T-060 → T-061 → T-062 → T-069 → T-070 → T-071 → T-073 → T-082 → T-083 → T-086 → T-087 → T-092 → T-095 → T-097 → T-104 → T-109

What this means:

- One developer does the **sum**, not the chain. The chain shows what cannot be overlapped even with background AI agents.
- At base estimates even the chain (51 h) exceeds the 23.75 scheduled hours.
- Delay on a chain task delays everything. Protect: tokens and guards, test authoring API, start and submit, results.
- Blocking and independent tasks are listed in section 6.

---

## 8. 48-Hour Execution Schedule

Hours are relative to the start. Day 1 and day 2 each hold 13 focused hours including buffer, which is long; shorten blocks only by lowering scope as in 8.3.

### 8.1 Base estimate against time box

| Block | Work | Base est. (h) | Time box (h) | Required speed-up |
|---|---|---|---|---|
| B01 | Review decisions, repository, packages | 3.5 | 1 | 3.5x |
| B02 | Skeletons, database, environment | 5.5 | 1.25 | 4.4x |
| B03 | API core and UI shell | 19 | 2 | 9.5x |
| B04 | Authentication API | 18.5 | 2.25 | 8.2x |
| B05 | Authentication screens | 7.5 | 1.5 | 5.0x |
| B06 | Course management end to end | 16.5 | 2.25 | 7.3x |
| B07 | Catalogue, enrollment, roster | 13.5 | 1.5 | 9.0x |
| B08 | Test authoring end to end | 20.5 | 2.25 | 9.1x |
| B09 | Attempt API | 18 | 2.5 | 7.2x |
| B10 | Attempt and result screens | 11 | 2 | 5.5x |
| B11 | Progress and dashboards | 13.5 | 1.25 | 10.8x |
| B12 | Integration, security, fixes | 19 | 1.75 | 10.9x |
| B13 | Documents and evidence | 10 | 1.75 | 5.7x |
| B14 | Submission check | 1 | 0.5 | 2.0x |
| **Total** | P0 | **177** | **23.75** | **7.5x** |

**The schedule works only if AI-assisted work runs about 7 times faster than the base estimates. Nothing shows that it will.** Measure at CP0 and CP1 and act on the result.

### 8.2 Ideal execution plan

| Time | Phase | Tasks | Expected Deliverable | Validation |
|---|---|---|---|---|
| H+0:00 to H+1:00 | B01 1 Initialization | Review decisions, repository, packages (T-001 to T-003, T-010) | Repository with workspaces and AI log | `npm ci` works |
| H+1:00 to H+2:15 | B02 1 Initialization | Skeletons, database, environment (T-004 to T-006, T-008) | Web, API and replica set run **CP0** | Health 200; transaction commits |
| H+2:15 to H+2:30 | Break | Away from the screen | none | none |
| H+2:30 to H+4:30 | B03 2 Foundation | API core and UI shell (T-011 to T-021) | Errors, validation, layouts, test harness | TC-PLT-03 to 05, 07 |
| H+4:30 to H+5:15 | Meal break | Away from the screen | none | none |
| H+5:15 to H+7:30 | B04 3 Authentication | Authentication API (T-023 to T-034, T-038) | Register, login, refresh, roles | TC-AUTH-01 to 12 |
| H+7:30 to H+7:45 | Break | Away from the screen | none | none |
| H+7:45 to H+9:15 | B05 3 Authentication | Authentication screens (T-035 to T-037) | Both roles log in **CP1** | Reload keeps session |
| H+9:15 to H+10:00 | Meal break | Away from the screen | none | none |
| H+10:00 to H+12:15 | B06 4 Courses | Course management end to end (T-040 to T-047) | Admin manages courses and images | TC-CRS-01 to 06, 08, 09 |
| H+12:15 to H+12:30 | Break | Away from the screen | none | none |
| H+12:30 to H+14:00 | B07 4 Enrollment | Catalogue, enrollment, roster (T-049 to T-057) | Student enrolls; admin sees them **CP2** | TC-STU-01 to 06, TC-CRS-07, 10 |
| H+14:00 to H+15:15 | Buffer, day 1 | Overrun and debugging | CP2 met | Commit and push |
| H+15:15 to H+24:00 | Rest and sleep | No work | Rested developer | none |
| H+24:00 to H+26:15 | B08 4 Test authoring | Test authoring end to end (T-058 to T-066) | Active test built in the UI | TC-TST-01 to 07 |
| H+26:15 to H+26:30 | Break | Away from the screen | none | none |
| H+26:30 to H+29:00 | B09 4 Test taking | Attempt API (T-067 to T-073, T-078) | Start, submit, score, history | TC-ATT-01 to 12, 15, 16, TC-TST-08 |
| H+29:00 to H+29:45 | Meal break | Away from the screen | none | none |
| H+29:45 to H+31:45 | B10 4 Test taking | Attempt and result screens (T-074 to T-077) | Student completes a test **CP3** | TC-ATT-13, 14 by hand |
| H+31:45 to H+32:00 | Break | Away from the screen | none | none |
| H+32:00 to H+33:15 | B11 5 Dashboards | Progress and dashboards (T-080 to T-086) | Both dashboards | TC-STU-07 to 09, TC-DASH |
| H+33:15 to H+34:00 | Meal break | Away from the screen | none | none |
| H+34:00 to H+35:45 | B12 6 Integration and QA | Integration, security, fixes (T-087, T-088, T-090, T-092, T-093, T-095) | Release candidate **CP4** | TC-INT, role matrix, full re-run |
| H+35:45 to H+36:00 | Break | Away from the screen | none | none |
| H+36:00 to H+37:45 | B13 8 Documentation | Documents and evidence (T-096, T-097, T-104 to T-107) | All written deliverables | Section 18 documentation |
| H+37:45 to H+38:15 | B14 8 Delivery | Submission check (T-109) | Submitted | Clean clone; link opens |
| H+38:15 to H+39:15 | Buffer, day 2 | Fix submission problems | Confirmed submission | Receipt kept |
| H+39:15 to H+48:00 | Reserve | Unplanned. Emergencies and rest | none | none |

Testing, review of generated code and integration are inside every block: plan roughly a third of each block for them. The architecture review is part of B01.

| Phase | Objective | Prerequisites | Acceptance | Testing | Time box (h) |
|---|---|---|---|---|---|
| Setup (B01, B02) | Runnable skeleton | Tools installed; decisions reviewed | Health and transaction | Smoke | 2.25 |
| Foundation (B03) | Shared core | Setup | Section 5.1 E | TC-PLT | 2 |
| Authentication (B04, B05) | Roles end to end | Foundation | Section 5.2 E | TC-AUTH | 3.75 |
| Courses (B06) | Admin courses end to end | Authentication | Section 5.3 E | TC-CRS | 2.25 |
| Enrollment (B07) | Students enroll end to end | Courses | Section 5.4 D | TC-STU-01 to 06 | 1.5 |
| Test authoring (B08) | Admin tests end to end | Courses | Section 5.5 E | TC-TST | 2.25 |
| Test taking (B09, B10) | Take, score, review | Enrollment, authoring | Section 5.6 E | TC-ATT | 4.5 |
| Dashboards (B11) | Progress and statistics | Test taking | Section 5.7 E | TC-DASH, TC-STU-07 to 09 | 1.25 |
| Integration (B12) | Release candidate | All slices | All P0 tests pass | TC-INT | 1.75 |
| Delivery (B13, B14) | Submit | Release candidate | Section 18 | Clean clone | 2.25 |

Tasks and deliverables of each phase are in the block rows above and in section 4. Deployment (P1) uses spare time or part of the reserve, never B13.

| Checkpoint | Planned | Question | If missed by more than 1 hour |
|---|---|---|---|
| CP0 | H+2:15 | Do web, API and a transaction work? | Switch database route (8.4) |
| CP1 | H+9:15 | Does login work end to end for both roles? | Apply L1 now |
| CP2 | H+14:00 | Courses and enrollment end to end? | Apply L2 |
| CP3 | H+31:45 | Can a student finish a test and see the score? | Apply L3; stop all other work until yes |
| CP4 | H+35:45 | Do all P0 tests pass? | Fix security and scoring first; list the rest |

Documentation (B13) starts no later than H+36:00 whatever the state of the code.

### 8.3 Minimum viable delivery plan

Use it when a checkpoint is missed by more than one hour. **No required feature is removed.** What shrinks is finish and automation. Apply in order.

| Level | Change |
|---|---|
| L1 | Drop all P1 and P2 tasks. No reorder buttons, no unsaved-change warnings. Plain Mantine layouts; tables everywhere |
| L2 | Frontend verified only by hand with recorded results. API tests limited to the brief's eight scenario groups plus BR-1 to BR-4. API documentation written by hand from ARCH section 7 |
| L3 | Dashboards and history as the simplest possible tables. README and AI document short but complete |

If L3 is not enough, finish whole slices rather than many half features, and list every missing item honestly under "Known limitations". Tell the assessor early if the process allows.

**Never cut:** server-side scoring, hidden correct answers, one submission, enrollment check, role checks, password hashing, input validation.

### 8.4 Contingency plan

Time-box any single problem to **30 minutes**, then take the fallback.

| Problem | First action | Fallback |
|---|---|---|
| Docker or replica set will not start | Check engine is running; read container log; check `rs.initiate` | Free Atlas cluster for development (needs an account) |
| Transaction errors | Confirm replica set and `directConnection=true` | Fix before continuing; do not remove the transaction |
| `argon2` or `sharp` install fails | Check Node 24; reinstall from a clean lockfile | Ask before changing the library: it is an approved choice |
| Package conflict or blocked new version | Check `min-release-age`; pin the previous version | Pin and record it |
| Session lost on reload in development | Check proxy, cookie path, `APP_ORIGIN`, browser (Safari rejects `Secure` on localhost) | Use Chrome or Edge |
| Queries return nothing | Check `sanitizeFilter` wrapping with `mongoose.trusted()` | Add a test for that query |
| Concurrent starts fail with write conflicts | Confirm `timestamps: false` on the `hasAttempts` update | Retry in the service; record it |
| Refresh reuse detection too costly (last resort) | Spend the 30 minutes | Keep rotation, drop reuse revocation **only with approval**; record the reduced security |
| AI tool unavailable | Switch to another assistant | Write from ARCH contracts; note it in the AI document |
| Deployment fails (P1) | Read build log | Ship local run instructions and a demo video |

### 8.5 Estimate uncertainty

- No velocity data exists. The first real measurement is checkpoint CP1.
- The boxes assume the developer knows React, Express and MongoDB and reviews AI output quickly.
- Riskiest boxes: B04, B09, B10.
- The start clock time is unknown, so hours are relative (`H+0` is the start).

---

## 9. Frontend Development Checklist

All screens are from the approved inventory; no others. Access: V visitor, S student, A admin. "States" lists loading, empty, error, success. Shared rules: control disabled while its request runs; 401 refresh once; 403 to `/403`; network or 500 shows Retry and keeps input.

### 9.1 Foundation

- [x] Application initialisation and providers (T-004)
- [x] Router with lazy student and admin areas (T-021)
- [x] `PublicLayout`, `AppLayout`, `FocusLayout` (T-021)
- [x] Mantine theme defaults; no separate design system (T-021)
- [x] Shared components: `PageHeader`, `DataTable`, `StateBoundary`, `StatCard`, `ConfirmDialog`, `SubmitButton`, `FormErrorBanner` (T-021)
- [x] `apiClient` and query client (T-020)
- [x] State management as ARCH 4.4 (T-035)
- [x] Error boundary, 404, notifications (T-021)

### 9.2 Authentication screens

| Screen, route | Components | API | State | Interactions | States | Access | Responsive | Tasks |
|---|---|---|---|---|---|---|---|---|
| [x] P01 `/login` | Form, banner | E02 | Auth context | Log in; to register | Button loader; none; banner (401, 429); redirect | V | One column | T-036 |
| [x] P02 `/register` | Form, password hint | E01 | Form | Create; to login | Loader; none; field errors, 409; toast then login | V | One column | T-036 |
| [x] Guards (all protected routes) | `RequireRole` | E03 | Auth status | Redirect | Loader; none; Retry on network; route | all | none | T-035, T-037 |
| [x] G01 `/403` | Message | none | none | Go home | static | logged in | Centered | T-037 |
| [x] G02 `*` | Message | none | none | Go home | static | any | Centered | T-021 |
| [x] G03 session loader | Loader | E03 | Auth status | Retry | loading; none; Retry; target | any | Centered | T-035 |

### 9.3 Admin screens

| Screen, route | Components | API | State | Interactions | States | Access | Responsive | Tasks |
|---|---|---|---|---|---|---|---|---|
| [x] Admin layout | `AppLayout` | E04 | Auth | Navigate, logout | none | A | Drawer under 768 px | T-021, T-037 |
| [x] A01 `/admin` | 4 `StatCard`, 2 tables | E19 | Query | Retry | Skeleton; "No activity yet"; retry; content | A | 1, 2, 4 cards | T-085 |
| [x] A02 `/admin/courses` | `DataTable`, `StatusSwitch`, dialog | E06, E09, E10 | Query, page in URL | New, view, edit, toggle, delete | Skeleton; "No courses yet"; retry; toast | A | Table scrolls | T-045 |
| [x] A03 `/admin/courses/new` | `CourseForm`, `ImageUpload` | E07, E11 | Form | Save, cancel | Loader; none; field and file errors; toast or upload warning | A | One column | T-046 |
| [x] A04 `/admin/courses/:courseId/edit` | `CourseForm` | E08, E09, E11 | Query, form | Save, replace image | Skeleton; none; errors, 404; toast | A | One column | T-046 |
| [x] A05 `/admin/courses/:courseId` | Summary, `EnrolledStudentsTable` | E08, E09, E10, E12 | Query, page | Edit, toggle, delete | Skeleton; "No students enrolled"; retry; toast | A | Stacked | T-056 |
| [x] A06 `/admin/tests` | `DataTable`, course filter | E13, E16, E17, E06 | Query, filter and page in URL | New, edit, questions, toggle, delete | Skeleton; "No tests yet"; retry; toast, incomplete reason | A | Table scrolls | T-063, T-065 |
| [x] A07 `/admin/tests/new` | `TestForm` | E06, E14 | Form | Create | Loader; "Create a course first"; errors; to builder | A | One column | T-063 |
| [x] A08 `/admin/tests/:testId/edit` | `TestForm` | E15, E16, E17 | Query, form | Save, toggle, delete | Skeleton; none; errors, locked; toast | A | One column | T-063, T-065 |
| [x] A09 `/admin/tests/:testId/questions` | `QuestionEditor`, `QuestionCard` | E15, E16, E18 | Form lists | Add, remove, mark correct, save, activate | Skeleton; "Add the first question"; per-question, locked; toast | A | Cards stack, sticky save | T-064, T-065 |

### 9.4 Student screens

| Screen, route | Components | API | State | Interactions | States | Access | Responsive | Tasks |
|---|---|---|---|---|---|---|---|---|
| [x] Student layout | `AppLayout` | E04 | Auth | Navigate, logout | none | S | Drawer | T-021, T-037 |
| [x] S01 `/student` | Stat cards, progress list, results table | E24 | Query | Open course or result | Skeleton; "Start by browsing courses"; retry; content | S | Cards stack | T-083 |
| [x] S02 `/student/courses` | `CourseCard` grid | E20 | Query, page | Open, paginate | Skeleton; "No courses available"; retry; grid | S | 1, 2, 3 columns | T-053 |
| [x] S03 `/student/courses/:courseId` | Detail, `EnrollButton`, `ProgressBar` | E21, E22 | Query, mutation | Enroll, view tests | Skeleton; none; 404, 409; enrolled toast | S | Image above text | T-053, T-081 |
| [x] S04 `/student/my-courses` | Cards with progress | E23 | Query, page | Open | Skeleton; "Not enrolled yet"; retry; list | S | 1, 2, 3 columns | T-054, T-081 |
| [x] S05 `/student/tests` | Table, start dialog | E25 | Query, page | Start, resume, view result | Skeleton; "No tests available"; 403, 404, 409; table | S | Rows as cards | T-074 |
| [x] S06 `/student/tests/:testId/attempt` | `QuestionCard`, `CountdownTimer` | E26, E27, E28 | Local selections, countdown | Start or resume, answer, submit, leave warning | Loader; none; "Not submitted" retry; result | S | One column, sticky header | T-075 |
| [x] S07 `/student/results/:attemptId` | Score card, review | E30 | Query | Back, history | Skeleton; none; 404; review | S, own | Stacked | T-076 |
| [x] S08 `/student/history` | Table | E29 | Query, page | Open result | Skeleton; "No results yet"; retry; table | S | Rows as cards | T-077 |

---

## 10. Backend Development Checklist

### 10.1 Areas

- [x] Application setup (T-005)
- [x] Database connection (T-011)
- [x] Configuration (T-008)
- [x] Validation (T-012, T-013)
- [x] Error handling (T-014, T-015)
- [x] Logging (T-016)
- [x] Security base (T-017)
- [x] Authentication (T-023 to T-030, T-032)
- [x] Authorization (T-031, T-033)
- [x] Course APIs (T-040 to T-042, T-055)
- [x] File upload (T-043, T-044)
- [x] Enrollment APIs (T-049 to T-052)
- [x] Test management APIs (T-058 to T-062)
- [x] Test attempt APIs (T-067 to T-072)
- [x] Result APIs (T-073)
- [ ] Dashboard APIs (T-080 to T-082, T-084)
- [ ] Testing (T-019, T-038, T-047, T-057, T-066, T-078, T-086)

### 10.2 Endpoints

Full request and response schemas, validation and examples: ARCH section 7.3. Paths are under `/api/v1` except health. "Errors" lists the notable codes per endpoint; the common ones are in ARCH 7.5.

| Endpoint | Method and path | Module | Auth; role | Request | Response | Business rules | Errors | Database | Tasks | Tests |
|---|---|---|---|---|---|---|---|---|---|---|
| [x] E01 | `POST /auth/register` | Auth | none; Public | name, email, password | 201 User | Role forced to student | 409 | insert users | T-025, T-026, T-027 | TC-AUTH-01 to 03 |
| [x] E02 | `POST /auth/login` | Auth | none; Public | email, password | 200 Session + cookie | One generic failure | 401, 429 | read users; insert refreshTokens | T-028, T-029, T-033 | TC-AUTH-04 to 06 |
| [x] E03 | `POST /auth/refresh` | Auth | Cookie; Public | none | 200 Session + cookie | Rotate; reuse revokes family | 401, 403 | transaction on refreshTokens | T-030 | TC-AUTH-07 |
| [x] E04 | `POST /auth/logout` | Auth | Cookie; Public | none | 204 | Safe to repeat | 403 | revoke family | T-032 | TC-AUTH-08 |
| [x] E05 | `GET /auth/me` | Auth | Bearer; Any user | none | 200 User | Current user | 401 | read users | T-032 | TC-AUTH-11 |
| [x] E06 | `GET /admin/courses` | Courses | Bearer; Admin | page, pageSize | 200 AdminCourse[] | Non-deleted only | none | find, count, aggregate | T-041 | TC-CRS-05 |
| [x] E07 | `POST /admin/courses` | Courses | Bearer; Admin | title, description, status | 201 AdminCourse | Default disabled | 400 | insert courses | T-040, T-041 | TC-CRS-01, 02, 09 |
| [x] E08 | `GET /admin/courses/:id` | Courses | Bearer; Admin | id | 200 AdminCourse | Non-deleted only | 404 | find, count | T-041 | TC-CRS-06 |
| [x] E09 | `PATCH /admin/courses/:id` | Courses | Bearer; Admin | partial fields | 200 AdminCourse | Disable blocks new activity | 404 | conditional update | T-041 | TC-CRS-06, 07, 09 |
| [x] E10 | `DELETE /admin/courses/:id` | Courses | Bearer; Admin | id | 204 | Soft delete | 404 | set deletedAt | T-042 | TC-CRS-08, 09 |
| [x] E11 | `PUT /admin/courses/:id/thumbnail` | Courses | Bearer; Admin | multipart `thumbnail` | 200 AdminCourse | Re-encode to WebP | 400, 404, 413 | update path; files | T-043, T-044 | TC-CRS-03, 04 |
| [x] E12 | `GET /admin/courses/:id/students` | Courses | Bearer; Admin | id, page | 200 Student[] | Name, email, date only | 404 | find enrollments, populate | T-055 | TC-CRS-10 |
| [x] E13 | `GET /admin/tests` | Tests | Bearer; Admin | courseId, page | 200 TestRow[] | No question text in list | 400 | aggregate tests | T-060 | TC-TST-02 |
| [x] E14 | `POST /admin/tests` | Tests | Bearer; Admin | courseId, title, durationMinutes | 201 AdminTest | Created inactive | 404 | insert tests | T-059, T-060 | TC-TST-01, 06 |
| [x] E15 | `GET /admin/tests/:id` | Tests | Bearer; Admin | id | 200 AdminTest | Includes correct answers | 404 | find test | T-060 | TC-TST-02 |
| [x] E16 | `PATCH /admin/tests/:id` | Tests | Bearer; Admin | title, durationMinutes, status | 200 AdminTest | Duration locked; activation needs a question | 404, 409 | conditional update | T-060, T-062 | TC-TST-06 to 08 |
| [x] E17 | `DELETE /admin/tests/:id` | Tests | Bearer; Admin | id | 204 | Soft delete | 404 | set deletedAt | T-060 | TC-TST-02 |
| [x] E18 | `PUT /admin/tests/:id/questions` | Tests | Bearer; Admin | questions[] | 200 AdminTest | Locked after first attempt; one correct | 400, 404, 409, 413 | conditional update | T-061 | TC-TST-03 to 05, 08 |
| [x] E19 | `GET /admin/stats` | Dashboard | Bearer; Admin | none | 200 Stats | Expire first; names only | none | counts and two queries | T-084 | TC-DASH-01 to 04 |
| [x] E20 | `GET /courses` | Courses | Bearer; Student | page | 200 CourseCard[] | Enabled, non-deleted | none | find courses and own enrollments | T-050 | TC-STU-01 |
| [x] E21 | `GET /courses/:id` | Courses | Bearer; Student | id | 200 CourseDetail | Disabled visible only if enrolled | 404 | find course, enrollment, progress | T-050, T-081 | TC-STU-02 |
| [x] E22 | `POST /courses/:id/enrollments` | Enrollments | Bearer; Student | id, empty body | 201 Enrollment | Once per course | 404, 409 | insert enrollment | T-049, T-051 | TC-STU-03 to 05 |
| [x] E23 | `GET /me/courses` | Enrollments | Bearer; Student | page | 200 MyCourse[] | Own only, with progress | none | batched reads | T-052, T-081 | TC-STU-06 to 08 |
| [x] E24 | `GET /me/dashboard` | Dashboard | Bearer; Student | none | 200 StudentDashboard | Own only | none | batched reads | T-082 | TC-STU-09 |
| [x] E25 | `GET /me/tests` | Attempts | Bearer; Student | page | 200 TestSummary[] | Available plus running attempts | none | expire; tests; attempts | T-069 | TC-ATT-01, 15 |
| [x] E26 | `GET /tests/:id` | Attempts | Bearer; Student | id | 200 TestSummary | Never questions | 403, 404 | test, enrollment, attempt | T-069 | TC-ATT-16 |
| [x] E27 | `POST /tests/:id/attempts` | Attempts | Bearer; Student | id, empty body | 201 or 200 ActiveAttempt | Resume before availability; no answers | 403, 404, 409 | transaction: test, attempt | T-070 | TC-ATT-02 to 04, 06, 15 |
| [x] E28 | `POST /attempts/:id/submit` | Attempts | Bearer; Student | answers[] | 200 Result | Server scores; once; 30 s grace | 400, 404, 409 | conditional update | T-071 | TC-ATT-05 to 09, 12 |
| [x] E29 | `GET /me/attempts` | Attempts | Bearer; Student | page | 200 AttemptRow[] | Own finished attempts | none | expire; attempts | T-073 | TC-ATT-11 |
| [x] E30 | `GET /me/attempts/:id` | Attempts | Bearer; Student | id | 200 Result | No review while running | 404 | find by id and student | T-073 | TC-ATT-09 to 11 |
| [x] E31 | `GET /api/health` | System | none; Public | none | 200 or 503 | 503 if database down | 503 | connection state | T-018 | Smoke check |

---

## 11. Database Development Checklist

Field rules are in ARCH 6.4. Do not copy them into code from memory: read that section.

| Done | Item | Task | Depends on | Validation | Indexes and constraints | Acceptance |
|---|---|---|---|---|---|---|
| [x] | Initialisation (replica set, connection settings) | T-006, T-011 | T-008 | `strictQuery`, `sanitizeFilter`, `runValidators` | none | A test transaction commits |
| [x] | `users` | T-023 | T-011 | name, lowercase email, role enum | unique email; `{role}` | Duplicate email rejected |
| [x] | `refreshTokens` | T-024 | T-011 | hash only | unique `tokenHash`; `familyId`; TTL `expiresAt` | Indexes exist |
| [x] | `courses` | T-040 | T-023 | lengths, status enum, default disabled | `{status, deletedAt}` | Bad status rejected |
| [x] | `enrollments` | T-049 | T-040 | refs required | **unique `{studentId, courseId}`**; `{courseId}`; `{enrolledAt:-1}` | Duplicate rejected |
| [x] | `tests` with embedded questions and options | T-058 | T-040 | 0 to 100 questions, 2 to 6 options, one correct, duration 1 to 300 | `{courseId, status}` | Two correct options rejected |
| [x] | `attempts` with embedded answers | T-067 | T-058 | status enum | **unique `{studentId, testId}`**; `{testId}`; `{submittedAt:-1}`; `{status, deadlineAt}` | Duplicate rejected |
| [x] | Relationships and references | In each service | models | Existence and not-deleted checks | none | Deleted course refused for new test and enrollment |
| [x] | Index script | T-034 | models | `autoIndex` off in production | creates, never drops | `npm run db:indexes` is repeatable |
| [x] | Admin initialisation | T-034 | T-023, T-026 | from environment | upsert | Second run changes nothing |
| [ ] | Demo data (P1) | T-108 | T-034, T-058 | development only; refuses production | none | Repeatable |
| [x] | Transaction: refresh rotation | T-030 | T-024 | family revocation outside the transaction | none | TC-AUTH-07 |
| [x] | Transaction: attempt start | T-070 | T-067 | set `hasAttempts` and insert | none | TC-ATT-02, TC-TST-08 |
| [ ] | Database tests | T-019, T-047, T-057, T-066, T-078 | replica set | `_test` database only | indexes created before tests | Duplicate and concurrency tests pass |

Add one test not in the earlier plan, inside T-078: **many students start the same test at once and all succeed** (ARCH note 14).

---

## 12. AI-Assisted Development Workflow

One task ID per AI request. The developer owns every line.

### 12.1 Before coding

Ask the assistant to: read the requirement ID and the ARCH section or E-number; list affected files; list dependencies; explain the intended change; list edge cases and security concerns. **Read the answer before saying "implement".**

### 12.2 During coding

Implement only the task; follow ARCH; reuse existing components and utilities; follow conventions; add validation and error handling; write the listed tests; change nothing unrelated.

### 12.3 After coding

1. Read the whole diff. Do not accept code you cannot explain: you must be able to explain it in a live discussion.
2. Check the acceptance criteria and the E-contract.
3. Check security: ownership filter, role guard, no `isCorrect` leak, no raw input in a filter.
4. Run the tests and the app.
5. Ask for missing edge cases.
6. Record changed files, problems found and corrections in `docs/ai-usage.md`.
7. Commit.

Never paste secrets, `.env` contents or credentials into an AI tool (a rule of the project brief). Verify library APIs against current documentation, because assistants can suggest old signatures.

### 12.4 `docs/ai-usage.md` format

The brief requires: tool name and version; initial prompts; follow-up prompts; debugging prompts; testing prompts; examples of AI errors and how they were corrected.

| Field | Content |
|---|---|
| Date and hour | When |
| Tool and version | As shown by the tool |
| Task ID | T-nnn |
| Prompt type | Initial, follow-up, debugging, testing, review |
| Prompt | The text used, without secrets |
| Files changed | Paths |
| Issue found | What was wrong, insecure or unnecessary |
| Correction | What was changed and why |
| Validation | Command run and result |

Write entries as you go. Record only real events; never reconstruct invented examples at the end.

---

## 13. Reusable AI Coding Prompts

Replace `<...>`. Give the assistant the repository and `docs/`.

**P-01 Backend module**

```text
Task <T-nnn>: <description>.
Read docs/system-architecture.md sections 5 and 7 (endpoints <E-numbers>) and requirement <ID>.
First list the files you will touch, edge cases and security risks. Wait for my OK.
Then implement route, service, serializer and tests for this task only.
Rules: JavaScript ESM, shared Zod schema, req.valid, AppError, student id from the token,
no new dependencies, no changes outside these files without telling me.
Acceptance: <criteria>. Run the tests and show the output.
```

**P-02 Frontend screen**

```text
Task <T-nnn>: build screen <SCR-id> at route <path>.
Read docs/ux-blueprint.md section 7 and docs/system-architecture.md section 4 and endpoints <E-numbers>.
Use Mantine, TanStack Query, existing components (StateBoundary, DataTable, PageHeader).
Implement loading, empty, error with retry and success states. Labels on all inputs, keyboard usable.
No extra screens or features. Do not copy server data into local state except form initial values.
```

**P-03 Database schema**

```text
Task <T-nnn>: create the Mongoose model for <collection> exactly as in docs/system-architecture.md 6.4:
fields, defaults, validators and indexes. Add a test proving each unique index and validator rejects bad data.
Do not add fields.
```

**P-04 API integration**

```text
Connect screen <SCR-id> to endpoints <E-numbers>. Compare the real response with the contract in section 7
and list every mismatch before changing code. Map error codes to the UI as in sections 4.5 and 4.6.
Do not change the API contract without telling me.
```

**P-05 Unit tests**

```text
Write Vitest unit tests for <file>. Cover boundaries: <list>. Inject the current time; do not use real timers.
Do not change the source file. If a test fails because the code is wrong, report it instead of editing the test.
```

**P-06 API tests**

```text
Write Vitest + Supertest tests for test cases <TC ids> from docs/implementation-plan.md section 12.
Use the factories and the _test database. Assert status, error code and the database state.
Include no-token, wrong-role and other-user cases. No database mocks.
```

**P-07 Bug fixing**

```text
Bug: <what happened>. Expected: <what should happen>. Steps: <steps>. Error: <exact text>.
Find the root cause first and explain it. Add a failing test, then make the smallest fix.
Check other callers of the changed function.
```

**P-08 Code review**

```text
Review the diff for task <T-nnn> against its acceptance criteria and the architecture.
Report only real problems with file and line: wrong behaviour, missing validation or error handling,
broken contract, unnecessary code or dependency. Do not rewrite yet.
```

**P-09 Security review**

```text
Review <files> for: missing role or ownership check, correct answers reaching a student response,
client-controlled score, role or owner, operator injection, unsafe upload, secrets or passwords in logs,
duplicate-submission races. For each finding give a request that demonstrates it.
```

**P-10 Refactoring**

```text
Refactor <files> to remove <duplication or problem> without changing behaviour or contracts.
Run the tests before and after and show both results. Keep the diff small.
```

**P-11 Documentation**

```text
Write <README section | API document | test report> from the actual code and command output.
Run every command you document. Do not describe features that are not implemented;
list them under Known limitations.
```

---

## 14. Testing and QA Plan

### 14.1 Levels

| Level | Scope | When | Evidence |
|---|---|---|---|
| Unit | Services' pure logic: scoring, deadline, progress, validation schemas | With the code | Test output |
| API | Registration, login, roles, course CRUD, enrollment, test creation, submission, score, results | Inside each slice | Test output |
| Integration | Browser to API to database; session lifecycle; enrollment to test availability | End of each slice | Checklist with date and result |
| Security | Invalid and expired tokens, student on admin APIs, other student's results, duplicate enrollment and submission, answer leakage, score tampering, bad uploads, bad payloads | In slices, repeated in B12 | Test output |
| End to end | Student journey and admin journey (ARCH 14.3) | B12 | By hand with screenshots; Playwright is P1 |

### 14.2 Checklist by block

- [x] B03: TC-PLT-03 to 05, 07
- [x] B04, B05: TC-AUTH-01 to 12 automated; 13 checked in a browser; 14, 15 in Integration and QA
- [x] B06, B07: TC-CRS-01 to 10, TC-STU-01 to 06
- [x] B08: TC-TST-01 to 07
- [x] B09, B10: TC-ATT-01 to 12, 15, 16, TC-TST-08, concurrent-start test automated; TC-ATT-13, 14 checked in a browser
- [x] B11: TC-STU-07 to 09, TC-DASH-01 to 05
- [x] B12: TC-INT-01 to 03, TC-PLT-01, 02, role matrix, full re-run (TC-PLT-06 not run: T-094 is P1 and not done)

### 14.3 Execution evidence

Commit `docs/test-report.md` with: date, commit hash, command, total, passed, failed, skipped; a row per test ID with Pass, Fail or Not run and how it was run (automated or manual); screenshots for manual journeys. A test that was not run is reported as **Not run**.

Acceptance for the release: every P0 test passes; every failure that remains is listed in Known limitations; no failing security test is accepted.

### 14.4 Test cases

"Auto" is an automated test; "Manual" is run by hand and the result recorded. P0 means it must be executed before submission. P1 tasks may later automate some manual cases. TC-PLT-06 depends on the deferred query check, so it is P1.

| Test ID | Module | Scenario | Preconditions | Steps | Expected Result | Priority |
|---|---|---|---|---|---|---|
| TC-PLT-01 | Platform | Submit invalid form; API returns an error | App running | Submit an empty form; stop the API and reload a list | Field errors; retry offered | P0 (Manual) |
| TC-PLT-02 | Platform | Every page at 360 px | Seed data | Open each screen at 360 px | Usable layout | P0 (Manual) |
| TC-PLT-03 | Platform | `{ "$ne": null }` as email; unknown field; bad ID | API running | Send operator object, extra field, bad id | 400 each | P0 (Auto) |
| TC-PLT-04 | Platform | Forced server error; malformed JSON | Test route that throws | Call it; send broken JSON | Generic 500; 400; no stack | P0 (Auto) |
| TC-PLT-05 | Platform | Start without `JWT_ACCESS_SECRET`; scan git history | Repository | Unset the secret and start; scan history | Startup stops; no secrets | P0 (Auto + manual) |
| TC-PLT-06 | Platform | Run `db:indexes`; `explain()` list queries | Larger seed data | Run index script; explain list queries | Indexes exist and are used | P1 (Manual) |
| TC-PLT-07 | Platform | Oversized body; `<script>` in a title | Admin token | Send oversized body; create title with a script tag and view it | 413; text shown literally | P0 (Auto + manual) |
| TC-AUTH-01 | Authentication | Register a valid student | Empty database | POST register | 201, role student | P0 (Auto) |
| TC-AUTH-02 | Authentication | Same email in different letter case | Registered user | Register same email in capitals | 409 | P0 (Auto) |
| TC-AUTH-03 | Authentication | Password of 7, 8, 128, 129; send `role: admin` | none | Register with each length; add role field | 400, 201, 201, 400; 400 | P0 (Auto) |
| TC-AUTH-04 | Authentication | Correct login | Registered user | Log in; inspect cookie | Token returned; cookie flags correct | P0 (Auto) |
| TC-AUTH-05 | Authentication | Wrong password; unknown email | Registered user | Wrong password, then unknown email | Identical 401 | P0 (Auto) |
| TC-AUTH-06 | Authentication | Exceed the login limit | Real limiter | Log in 11 times | 429 | P0 (Auto) |
| TC-AUTH-07 | Authentication | Refresh; reuse old token; wrong Origin | Logged in | Refresh; replay old cookie; send other Origin | 200; 401 and family revoked; 403 | P0 (Auto) |
| TC-AUTH-08 | Authentication | Logout then refresh | Logged in | Logout then refresh | 204 then 401 | P0 (Auto) |
| TC-AUTH-09 | Authentication | Inspect stored user and responses | Registered user | Read the document and API responses | Argon2id hash stored, never returned | P0 (Auto) |
| TC-AUTH-10 | Authentication | Run the seed twice | Admin variables set | Run seed twice | One admin | P0 (Auto) |
| TC-AUTH-11 | Authentication | No, expired, tampered token | none | Call a protected route with each bad token | 401 | P0 (Auto) |
| TC-AUTH-12 | Authentication | Student calls admin API; admin calls student API | Both roles | Call the other role's route | 403 | P0 (Auto) |
| TC-AUTH-13 | Authentication | Student opens admin URL; visitor opens dashboard | UI running | Open the URL as student and as visitor | 403 page; login page | P0 (Manual) |
| TC-AUTH-14 | Authentication | Access token expires during use | Short token life | Act after expiry | Silent refresh, one retry | P0 (Manual) |
| TC-AUTH-15 | Authentication | Refresh fails | Revoked session | Act after expiry | Session cleared, login page, no loop | P0 (Manual) |
| TC-CRS-01 | Courses | Create course | Admin | Create; list | 201, appears in list | P0 (Auto) |
| TC-CRS-02 | Courses | Title of 2, 3, 120, 121; bad status | Admin | Create with each boundary value | 400, ok, ok, 400; 400 | P0 (Auto) |
| TC-CRS-03 | Courses | Upload and replace image | Course | Upload, then upload another | WebP stored; old file removed | P0 (Auto) |
| TC-CRS-04 | Courses | Text renamed `.jpg`; SVG; over 2 MB | Course | Upload each bad file | 400, 400, 413 | P0 (Auto) |
| TC-CRS-05 | Courses | List with 0, 1 and more than one page | 0, 1, 21 courses | List and page | Empty state; correct paging | P0 (Auto) |
| TC-CRS-06 | Courses | Edit; edit unknown ID | Course | Edit; edit random id | Updated; 404 | P0 (Auto) |
| TC-CRS-07 | Courses | Disable, then browse and enroll as student | Course, student | Disable; browse and enroll | Hidden; enrollment refused | P0 (Auto) |
| TC-CRS-08 | Courses | Delete; delete again | Course | Delete twice | 204; 404 | P0 (Auto) |
| TC-CRS-09 | Courses | Student calls create, update, delete | Student token | Call create, update, delete | 403 | P0 (Auto) |
| TC-CRS-10 | Courses | Student list with and without students; student calls it | Course with and without students | Get list as admin and student | Correct list; empty; 403 | P0 (Auto) |
| TC-STU-01 | Student learning | Catalogue with enabled, disabled, deleted | Enabled, disabled, deleted courses | Open catalogue | Only enabled | P0 (Auto) |
| TC-STU-02 | Student learning | Detail of enabled; disabled and not enrolled | As above | Open each detail | 200; 404 | P0 (Auto) |
| TC-STU-03 | Student learning | Enroll | Enabled course | Enroll | 201 | P0 (Auto) |
| TC-STU-04 | Student learning | Enroll twice, also in parallel | Enrolled | Enroll again; send two at once | One record; 409 | P0 (Auto) |
| TC-STU-05 | Student learning | Enroll in disabled course; admin enrolls | Disabled course | Enroll as student; as admin | 404; 403 | P0 (Auto) |
| TC-STU-06 | Student learning | Two students list courses | Two students | List each one's courses | Each sees only own | P0 (Auto) |
| TC-STU-07 | Student learning | 0 tests; 1 of 2 done; all done | Enrolled course | Read progress at 0, 1 of 2, all | "No tests yet"; 50%; 100% | P0 (Auto) |
| TC-STU-08 | Student learning | Deactivate an unattempted test | Unattempted active test | Deactivate; read progress | Removed from total | P0 (Auto) |
| TC-STU-09 | Student learning | New and active student dashboard | New and active student | Open dashboard | Empty state; correct numbers | P0 (Auto) |
| TC-TST-01 | Test authoring | Create; create for deleted course | Course; deleted course | Create test for each | 201; 404 | P0 (Auto) |
| TC-TST-02 | Test authoring | List, edit, delete | Test | List, edit, delete | Works; deleted hidden | P0 (Auto) |
| TC-TST-03 | Test authoring | Save 1 and 100 long questions; 101 | Test | Save 1, 100 and 101 questions | Saved; 400 | P0 (Auto) |
| TC-TST-04 | Test authoring | 1, 2, 6, 7 options | Test | Save each option count | 400, ok, ok, 400 | P0 (Auto) |
| TC-TST-05 | Test authoring | Zero or two correct options | Test | Save zero and two correct | 400 | P0 (Auto) |
| TC-TST-06 | Test authoring | Duration 0, 1, 300, 301, 1.5 | Test | Set each duration | 400, ok, ok, 400, 400 | P0 (Auto) |
| TC-TST-07 | Test authoring | Activate a complete and an empty test | Complete and empty tests | Activate each | Active; 409 | P0 (Auto) |
| TC-TST-08 | Test authoring | Edit questions or duration after an attempt | Test with an attempt | Save questions; change duration | 409 | P0 (Auto) |
| TC-ATT-01 | Test taking | Enrolled and not enrolled students | Active test, two students | List tests as each | Listed only for enrolled | P0 (Auto) |
| TC-ATT-02 | Test taking | Start; start again | Enrolled student | Start twice | Same attempt and deadline | P0 (Auto) |
| TC-ATT-03 | Test taking | Not enrolled; inactive test; disabled course | Unenrolled; inactive; disabled | Start each | 403; 404; 404 | P0 (Auto) |
| TC-ATT-04 | Test taking | Inspect all student responses before submit | Active test | Search every student response before submit | No `isCorrect` or correct ID | P0 (Auto) |
| TC-ATT-05 | Test taking | Submit full and partial answers | Started attempt | Submit full, then partial for another student | Scored correctly | P0 (Auto) |
| TC-ATT-06 | Test taking | Submit twice and in parallel; start afterwards | Started attempt | Submit twice and in parallel; start again | One success; 409 | P0 (Auto) |
| TC-ATT-07 | Test taking | Foreign option; repeated question | Started attempt | Send foreign and repeated ids | 400; attempt stays open | P0 (Auto) |
| TC-ATT-08 | Test taking | Submit another student's attempt | Two students | Submit the other's attempt | 404 | P0 (Auto) |
| TC-ATT-09 | Test taking | All right, all wrong, none; send `score` | Started attempts | All right, all wrong, none; add score field | Full, 0, 0; 400 | P0 (Auto) |
| TC-ATT-10 | Test taking | Read another student's result | Two students | Read the other's result | 404 | P0 (Auto) |
| TC-ATT-11 | Test taking | Delete test, open history | Finished attempt | Delete test; open history | Result still shown | P0 (Auto) |
| TC-ATT-12 | Test taking | Submit at deadline +29 s and +31 s | Attempt with set deadline | Submit inside and outside grace | Accepted; 409 and expired | P0 (Auto) |
| TC-ATT-13 | Test taking | Change selection; try to leave | Attempt screen | Change an answer; navigate away | Latest kept; warning | P0 (Manual) |
| TC-ATT-14 | Test taking | Countdown reaches zero | Short attempt | Wait for zero | One auto-submit | P0 (Manual) |
| TC-ATT-15 | Test taking | Start, then deactivate or delete the test, or disable or delete the course; list and resume. Try a new start as another student | Running attempt | Deactivate, disable, delete; resume and submit | Listed; same attempt resumes and submits; new start 404 | P0 (Auto) |
| TC-ATT-16 | Test taking | Test summary before start, in progress, finished; not enrolled | Test | Read summary in each state and unenrolled | Correct status; no questions; 403 | P0 (Auto) |
| TC-DASH-01 | Admin dashboard | Empty and seeded database | Empty, then seeded | Get stats | Zeros; exact counts | P0 (Auto) |
| TC-DASH-02 | Admin dashboard | Delete a test; add attempts | Deleted test and attempts | Get stats | Deleted excluded; attempts counted | P0 (Auto) |
| TC-DASH-03 | Admin dashboard | Seven enrollments and submissions | Seven of each | Get stats | Latest 5, newest first | P0 (Auto) |
| TC-DASH-04 | Admin dashboard | Student calls stats | Student token | Get stats | 403 | P0 (Auto) |
| TC-DASH-05 | Admin dashboard | Loading, error, small screen | Admin UI | View loading, error, narrow screen | States and layout correct | P0 (Manual) |
| TC-INT-01 | Integration | Admin creates course and test; student registers, enrolls, submits; admin sees it | Clean database, seeded admin | Admin builds course and test; student completes it; admin views | Whole flow passes | P0 (Manual) |
| TC-INT-02 | Integration | Disable a course during use | Student mid-use | Disable the course | Behaves as A8 and A19 | P0 (Auto) |
| TC-INT-03 | Integration | Delete a course with history | Course with history | Delete course; check history | History kept; course gone | P0 (Auto) |

---

## 15. Git and Development Workflow

| Topic | Rule |
|---|---|
| Repository | One repository, structure of ARCH 5.2; `docs/` committed. Initialise first (T-001) |
| Visibility | The original brief documents are kept out of the public repository |
| Branching | `main` always runs. One short branch per block |
| Branch names | `feat/auth`, `feat/courses`, `feat/enrollment`, `feat/tests`, `feat/attempts`, `feat/dashboards`, `fix/<short>`, `docs/<short>` |
| Commits | Conventional Commits, small, at least one per task: `feat(auth): add refresh rotation (T-030)` |
| Pull requests | One per block, self-reviewed, then merged. Skip the PR rather than lose time; keep the branch history |
| Gate before merge | `npm run lint`, `npm test`, `npm run build`; CI when it exists (C-06) |
| Push | At least at every checkpoint, as backup |
| Environment | `.env` ignored; `.env.example` committed (ARCH 16) |
| Dependencies | Only blueprint packages. `.npmrc` with `engine-strict` and `min-release-age=7`; commit `package-lock.json`; `npm ci` to verify |

Review checklist before each merge:

- [ ] I can explain every changed line
- [ ] Matches the E-contract and error codes
- [ ] Role, ownership and validation present
- [ ] No secret, console dump or commented-out code
- [ ] No unrelated change or new dependency
- [ ] Tests pass; app starts

## 16. Definition of Ready and Definition of Done

**Ready** when: the requirement is understood; dependencies are done; the API contract (E-number) exists; the relevant architecture section is identified; acceptance criteria are written; the business assumption it relies on is accepted or recorded.

**Done** when:

- [ ] Implementation complete and follows conventions
- [ ] Validation and error handling in place
- [ ] Security requirements met
- [ ] Listed tests executed and passing
- [ ] Frontend and backend work together, where both exist
- [ ] No known critical defect
- [ ] Documents and AI log updated
- [ ] Committed

Generated code is not a finished task.

## 17. Risk Register and Contingency Plan

Probability and impact are judgments: H, M, L.

| Risk ID | Risk | Probability | Impact | Mitigation | Contingency |
|---|---|---|---|---|---|
| R-01 | Time overrun | H | H | Checkpoints, vertical slices | Levels L1 to L3 (8.3) |
| R-02 | Database connection or replica set | M | H | Prove a transaction in B02 | Atlas free cluster |
| R-03 | Authentication integration (cookie, proxy, refresh) | M | H | Test reload and expiry in B05 | 8.4 |
| R-04 | AI code that is wrong or insecure | H | H | 12.3 review, P-09 | Revert the task, redo smaller |
| R-05 | API contract mismatch | M | M | Shared schemas; check against E-contract | Fix the code, not the contract, unless the contract is wrong |
| R-06 | Test submission or scoring bugs | M | H | Pure functions and tests first | Cut finish elsewhere; never ship untested scoring |
| R-07 | Wrong relationships or indexes | L | H | Index tests early (T-023, T-049, T-067) | Fix models; reset development data |
| R-08 | File upload problems | M | M | Test a real and a fake image in B06 | Keep the course without image while fixing; the feature stays P0 |
| R-09 | Deployment problems | M | L | Deployment is P1 | Local instructions and video |
| R-10 | Documentation left too late | H | H | `ai-usage.md` from hour 0; README stub in B02 | B13 is protected: do not spend it on features |
| R-11 | Fatigue causes defects | M | H | Breaks and sleep in schedule | Stop; resume rested |
| R-12 | Secrets committed or shared | L | H | `.gitignore` first; scan in T-109 | Rotate the secret; remove from history |
| R-13 | Assumption rejected late | L | M | Confirm U-02 to U-05 at hour 0 | Rework the affected slice |
| R-14 | Exposed Atlas endpoint (if deployed) | M | H | Static outbound IP | Do not deploy |

> **Security warning.** If a deployment host has no static outbound IP, the Atlas access list must be `0.0.0.0/0`. That exposes the database endpoint to the whole internet, protected only by credentials and TLS.

High-risk tasks to validate early: T-006 (transactions), T-030 and T-035 (session), T-043 (upload), T-070 (answer secrecy), T-071 (atomic submit).

## 18. Final Delivery Checklist

M = mandatory per the project brief.

**Application (all M)**

- [ ] Working frontend
- [ ] Working backend
- [ ] Database integration
- [ ] Authentication
- [ ] Role-based access
- [ ] Course management
- [ ] Student enrollment
- [ ] Test management
- [ ] Test taking
- [ ] Score calculation
- [ ] Results and history
- [ ] Both dashboards

**Engineering**

- [ ] Organised source code (M)
- [ ] `.env.example` (M, environment configuration)
- [ ] Admin seed script
- [ ] Database models (M)
- [ ] Validation and error handling (M)
- [ ] Security controls (M)
- [ ] Test suite (M)

**Documentation**

- [ ] README (M) with: overview, stack, prerequisites, installation, environment variables, database setup, frontend commands, backend commands, API endpoints, testing
- [ ] Architecture diagrams (ARCH)
- [ ] API documentation (M)
- [ ] Postman collection or API testing document (M)
- [ ] Database documentation (P1)
- [ ] AI usage document (M)
- [ ] Test cases and execution results (M)
- [ ] Known limitations, matching what was really built

**Delivery**

- [ ] GitHub repository link, access verified (M)
- [ ] Screenshots or short demo video (M)
- [ ] Local run instructions verified from a clean clone, or a working deployment
- [ ] Demo credentials: admin comes from the evaluator's own `.env` through the seed. If a hosted demo exists, send credentials privately, never in the repository
- [ ] Submitted before the deadline

---

## 19. Requirement Traceability Matrix

| Requirement ID | Requirement | Module | Development Task IDs | API | Frontend Screen | Test Case ID | Status |
|---|---|---|---|---|---|---|---|
| FR-A1 | User registration and login | AUTH | T-025, T-027, T-029, T-033, T-036 | E01, E02 | P01, P02 | TC-AUTH-01 to 06 | Done |
| FR-A2 | Two roles: Admin and Student | AUTH | T-023, T-034 | E01, E05 | P01 | TC-AUTH-10, 12 | Done |
| FR-A3 | JWT-based authentication | AUTH | T-024, T-028, T-030, T-032, T-035 | E02, E03, E04 | P01, G03 | TC-AUTH-04, 07, 08 | Done |
| FR-A4 | Secure password storage using hashing | AUTH | T-026 | E01, E02 | P02 | TC-AUTH-09 | Done |
| FR-A5 | Restrict pages and API endpoints by role | AUTH | T-031, T-037, T-038 | E06 to E30 | G01, guards | TC-AUTH-11 to 13 | Done |
| FR-A6 | Authentication and authorization error handling | AUTH | T-014, T-035, T-039 | All | P01, G01 | TC-AUTH-14, 15 | Done |
| FR-B1 | Create new courses | CRS | T-040, T-041, T-046 | E07 | A03 | TC-CRS-01, 02 | Done |
| FR-B2 | Edit existing courses | CRS | T-041, T-046 | E08, E09 | A04 | TC-CRS-06, 09 | Done |
| FR-B3 | Delete courses | CRS | T-042, T-045, T-088 | E10 | A02, A05 | TC-CRS-08, TC-INT-03 | Done |
| FR-B4 | Course title, description, thumbnail and status | CRS | T-040, T-043, T-044, T-046, T-048 | E07, E09, E11 | A03, A04 | TC-CRS-02 to 04 | Done |
| FR-B5 | View all available courses (admin) | CRS | T-041, T-045, T-047 | E06 | A02 | TC-CRS-05 | Done |
| FR-B6 | Enable or disable courses | CRS | T-041, T-045, T-057, T-088 | E09 | A02, A05 | TC-CRS-07, TC-INT-02 | Done |
| FR-B7 | View enrolled students for each course | CRS | T-055, T-056, T-057 | E12 | A05 | TC-CRS-10 | Done |
| FR-C1 | View available courses | STU | T-050, T-053 | E20 | S02 | TC-STU-01 | Done |
| FR-C2 | View course details | STU | T-050, T-053 | E21 | S03 | TC-STU-02 | Done |
| FR-C3 | Enroll in available courses | STU | T-049, T-051, T-053, T-057 | E22 | S03 | TC-STU-03 to 05 | Done |
| FR-C4 | View enrolled courses | STU | T-052, T-054 | E23 | S04 | TC-STU-06 | Done |
| FR-C5 | View basic learning progress | STU | T-080, T-081, T-086 | E21, E23, E24 | S01, S03, S04 | TC-STU-07, 08 | Done |
| FR-C6 | Access personal dashboard | STU | T-082, T-083 | E24 | S01 | TC-STU-09 | Done |
| FR-D1 | Create and manage online tests | TST | T-058, T-060, T-063, T-065, T-066 | E13 to E17 | A06, A07, A08 | TC-TST-01, 02 | Done |
| FR-D2 | Add multiple-choice questions | TST | T-059, T-061, T-064 | E15, E18 | A09 | TC-TST-03, 08 | Done |
| FR-D3 | Add multiple answer options per question | TST | T-058, T-064 | E15, E18 | A09 | TC-TST-04 | Done |
| FR-D4 | Define the correct answer | TST | T-058, T-064 | E15, E18 | A09 | TC-TST-05 | Done |
| FR-D5 | Set the test duration | TST, ATT | T-063, T-068, T-072, T-075 | E14, E16, E27, E28 | A07, A08, S06 | TC-TST-06, TC-ATT-12, 14 | Done |
| FR-D6 | Activate or deactivate tests | TST | T-062, T-065 | E16 | A06, A08, A09 | TC-TST-07 | Done |
| FR-D7 | Student: view available tests | ATT | T-069, T-074 | E25, E26 | S05 | TC-ATT-01, 16 | Done |
| FR-D8 | Attend an online test | ATT | T-070, T-075 | E27 | S06 | TC-ATT-02, 03, 15 | Done |
| FR-D9 | Select answers for each question | ATT | T-075, T-079 | E28 | S06 | TC-ATT-13 | Done |
| FR-D10 | Submit test answers | ATT | T-071, T-075 | E27, E28 | S06 | TC-ATT-05 to 08 | Done |
| FR-D11 | View automatically calculated scores | ATT | T-068, T-071, T-076 | E28, E30 | S07 | TC-ATT-09, 10 | Done |
| FR-D12 | View test history and previous results | ATT | T-073, T-077 | E29, E30 | S08, S07 | TC-ATT-10, 11 | Done |
| BR-1 | No multiple submissions of the same test | ATT | T-067, T-071, T-078 | E27, E28 | S05, S06 | TC-ATT-06 | Done |
| BR-2 | No access to correct answers before submission | ATT | T-070, T-078 | E25 to E27, E30 | S06 | TC-ATT-04 | Done |
| BR-3 | Scores calculated securely on the backend | ATT | T-068, T-071 | E28, E30 | S07 | TC-ATT-09 | Done |
| BR-4 | Only enrolled students attend a course's tests | ATT | T-069, T-070, T-078 | E25 to E27 | S05 | TC-ATT-01, 03 | Done |
| FR-E1 | Total number of students | DASH | T-084, T-085 | E19 | A01 | TC-DASH-01, 04 | Done |
| FR-E2 | Total number of courses | DASH | T-084, T-085 | E19 | A01 | TC-DASH-01, 04 | Done |
| FR-E3 | Total number of tests | DASH | T-084, T-085 | E19 | A01 | TC-DASH-02 | Done |
| FR-E4 | Total number of test attempts | DASH | T-084, T-085 | E19 | A01 | TC-DASH-02 | Done |
| FR-E5 | Recent student enrollments | DASH | T-084, T-085 | E19 | A01 | TC-DASH-03 | Done |
| FR-E6 | Recent test submissions | DASH | T-084, T-085 | E19 | A01 | TC-DASH-03 | Done |
| FR-E7 | Simple, user-friendly dashboard | DASH | T-085, T-086 | E19 | A01 | TC-DASH-05 | Done |
| TR-F1 | React.js, JavaScript ES6+, HTML5, CSS3 | PLT | T-004 | none | All | TC-INT-01 | Done |
| TR-F2 | Responsive UI | PLT | T-021, T-093 | none | All | TC-PLT-02 | Done |
| TR-F3 | Reusable components | PLT | T-021 | none | All | TC-PLT-02 | Done |
| TR-F4 | Form validation | PLT | T-012, T-022, T-036, T-046 | Write endpoints | All | TC-PLT-01 | Done |
| TR-F5 | API integration | PLT | T-020, T-035 | All | All | TC-PLT-01, TC-INT-01 | Done |
| TR-F6 | Loading states and error handling | PLT | T-021, T-090 | All | All | TC-PLT-01, TC-DASH-05 | Done |
| TR-B1 | Node.js and Express.js, REST API | PLT | T-005, T-015, T-018 | E01 to E31 | none | TC-INT-01 | Done |
| TR-B2 | JWT authentication | AUTH | T-028, T-031 | E05 to E30 | none | TC-AUTH-11 | Done |
| TR-B3 | Role-based authorization | AUTH | T-031, T-087 | E06 to E30 | none | TC-AUTH-12 | Done |
| TR-B4 | Request validation | PLT | T-013, T-017 | All with input | none | TC-PLT-03, 07 | Done |
| TR-B5 | Centralized error handling | PLT | T-014 | All | none | TC-PLT-04 | Done |
| TR-B6 | Secure API development | PLT | T-003, T-009, T-017, T-092 | All | none | TC-PLT-04, 07, TC-AUTH-06 | Done |
| TR-D1 | Proper schema and relationships (MongoDB chosen) | PLT | T-011, T-023, T-040, T-049, T-058, T-067, T-098 | All | none | TC-PLT-06 | Done |
| TR-D2 | Data validation | PLT | T-013, T-058 | All | none | TC-PLT-03, TC-TST-05 | Done |
| TR-D3 | No duplicate records | PLT | T-023, T-034, T-049, T-067 | E01, E22, E27 | none | TC-AUTH-02, TC-STU-04, TC-ATT-06 | Done |
| TR-D4 | Data consistency | PLT | T-006, T-042, T-061, T-071, T-088 | All | none | TC-TST-08, TC-INT-03 | Done |
| TR-D5 | Efficient queries | PLT | T-015, T-094 | All | none | TC-PLT-06 | Partly done (TC-PLT-06 needs P1 T-094) |
| SR-1 | Hash passwords securely | AUTH | T-026 | E01, E02 | none | TC-AUTH-09 | Done |
| SR-2 | Validate and sanitize inputs | PLT | T-013, T-092 | All with input | none | TC-PLT-03, 07 | Done |
| SR-3 | Protect APIs with authentication middleware | AUTH | T-031, T-087 | E05 to E30 | none | TC-AUTH-11 | Done |
| SR-4 | Role-based access control | AUTH | T-031, T-037 | E06 to E30 | none | TC-AUTH-12, 13 | Done |
| SR-5 | Students cannot access admin APIs | AUTH | T-087 | E06 to E30 | none | TC-AUTH-12, TC-DASH-04 | Done |
| SR-6 | No correct answers in API responses before submission | ATT | T-070, T-078 | E25 to E27, E30 | none | TC-ATT-04 | Done |
| SR-7 | Protect against unauthorized data access | STU, ATT | T-052, T-073, T-078, T-100 | E23, E24, E29, E30 | none | TC-ATT-08, 10, TC-STU-06 | Done |
| SR-8 | Credentials in environment variables | PLT | T-001, T-008, T-016, T-101 | none | none | TC-PLT-05 | Done |
| SR-9 | Handle authentication tokens securely | AUTH | T-028, T-030, T-035 | E02, E03, E04 | none | TC-AUTH-07, 08 | Done |
| NF-1 | AI-first development: AI tools for planning, code, debugging, tests | PLT | T-010, T-104 | none | none | Review of `docs/ai-usage.md` | Done |
| NF-2 | Write test cases and deliver working software | PLT | T-019, T-089, T-095, T-103, T-104 | All | none | TC-INT-01 | Done |
| AD-1 | Frontend and backend source | Delivery | T-004, T-005, T-109 | none | none | Clean clone runs | Done |
| AD-2 | Database models or schema | Delivery | T-023, T-040, T-049, T-058, T-067 | none | none | Index tests | Done |
| AD-3 | API documentation | Delivery | T-096 | none | none | Every endpoint listed | Done |
| AD-4 | Postman collection or API test documentation | Delivery | T-105 | none | none | Import and run | Done |
| AD-5 | Test cases and results | Delivery | T-106 | none | none | Report reviewed | Done |
| AD-6 | README | Delivery | T-097 | none | none | Follow it from a clean clone | Done |
| AD-7 | AI prompts and workflow | Delivery | T-010, T-104 | none | none | Required contents present | Done |
| AD-8 | GitHub repository link | Delivery | T-001, T-109 | none | none | Link opens for the assessor | Blocked (GitHub App has no access; push refused) |
| AD-9 | Screenshots or demo video | Delivery | T-107 | none | none | Both journeys shown | Done |

Coverage check (by script): every row has at least one task and a verification method, and every source requirement has a P0 task. Weak points: FR-C5 rests on assumption U-02; requirements marked "Review" and the AD rows are verified by review, not by a test ID; 10 test cases are run by hand unless P1 automation is done.
