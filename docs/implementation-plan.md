# E-Learning Application: Implementation Plan

Inputs: the project requirements (functional, technical and security requirements) and [technical-blueprint.md](technical-blueprint.md) (finalized stack and design).

How to use this document: work through the tasks in [section 11](#11-development-task-list) in dependency order. Each requirement links to security controls, tasks and test cases in [section 13](#13-requirement-traceability-matrix).

Conventions: **M** Must-have, **S** Should-have, **C** Could-have. **(A1)** to **(A12)** refer to assumptions in blueprint section 12; **(A13)** onwards are new and listed in [section 15](#15-risks-assumptions-and-clarification-points). "Derived" marks something needed to meet a requirement but not written in it.

---

## 1. Requirement Analysis

### 1.1 Objectives and scope

| Item | Content |
|---|---|
| Business objective | A small, working E-learning application: courses, enrollment, online tests and performance tracking. |
| Delivery objective | Show the ability to build, maintain and improve a real platform using AI tools: planning, code, debugging, tests, working software. |
| In scope | Authentication and two roles; course management; student dashboard and enrollment; online tests; admin statistics. |
| Not in the requirements (do not build) | Lessons or course content, password reset, email verification, profile editing, user management screens, unenroll, certificates, payments, email notifications, search, charts. |

### 1.2 User roles

| Role | Created by | Can do |
|---|---|---|
| Visitor | None | Register, log in |
| Student | Self-registration | Browse and enroll in courses, take tests, view own results, progress and dashboard |
| Admin | Seed script (A1) | Manage courses and tests, view enrolled students and statistics |

### 1.3 Source requirement register

The source has no IDs, so these IDs are assigned here.

| ID | Original requirement |
|---|---|
| FR-A1 | User registration and login |
| FR-A2 | Two roles: Admin and Student |
| FR-A3 | JWT-based authentication |
| FR-A4 | Secure password storage using hashing |
| FR-A5 | Restrict pages and API endpoints by role |
| FR-A6 | Authentication and authorization error handling |
| FR-B1 | Create new courses |
| FR-B2 | Edit existing courses |
| FR-B3 | Delete courses |
| FR-B4 | Course title, description, thumbnail and status |
| FR-B5 | View all available courses (admin) |
| FR-B6 | Enable or disable courses |
| FR-B7 | View enrolled students for each course |
| FR-C1 | View available courses |
| FR-C2 | View course details |
| FR-C3 | Enroll in available courses |
| FR-C4 | View enrolled courses |
| FR-C5 | View basic learning progress |
| FR-C6 | Access personal dashboard |
| FR-D1 | Create and manage online tests |
| FR-D2 | Add multiple-choice questions |
| FR-D3 | Add multiple answer options per question |
| FR-D4 | Define the correct answer |
| FR-D5 | Set the test duration |
| FR-D6 | Activate or deactivate tests |
| FR-D7 | Student: view available tests |
| FR-D8 | Attend an online test |
| FR-D9 | Select answers for each question |
| FR-D10 | Submit test answers |
| FR-D11 | View automatically calculated scores |
| FR-D12 | View test history and previous results |
| BR-1 | No multiple submissions of the same test |
| BR-2 | No access to correct answers before submission |
| BR-3 | Scores calculated securely on the backend |
| BR-4 | Only enrolled students attend a course's tests |
| FR-E1 | Total number of students |
| FR-E2 | Total number of courses |
| FR-E3 | Total number of tests |
| FR-E4 | Total number of test attempts |
| FR-E5 | Recent student enrollments |
| FR-E6 | Recent test submissions |
| FR-E7 | Simple, user-friendly dashboard |
| TR-F1 | React.js, JavaScript ES6+, HTML5, CSS3 |
| TR-F2 | Responsive UI |
| TR-F3 | Reusable components |
| TR-F4 | Form validation |
| TR-F5 | API integration |
| TR-F6 | Loading states and error handling |
| TR-B1 | Node.js and Express.js, REST API |
| TR-B2 | JWT authentication |
| TR-B3 | Role-based authorization |
| TR-B4 | Request validation |
| TR-B5 | Centralized error handling |
| TR-B6 | Secure API development |
| TR-D1 | Proper schema and relationships (MongoDB chosen) |
| TR-D2 | Data validation |
| TR-D3 | No duplicate records |
| TR-D4 | Data consistency |
| TR-D5 | Efficient queries |
| SR-1 | Hash passwords securely |
| SR-2 | Validate and sanitize inputs |
| SR-3 | Protect APIs with authentication middleware |
| SR-4 | Role-based access control |
| SR-5 | Students cannot access admin APIs |
| SR-6 | No correct answers in API responses before submission |
| SR-7 | Protect against unauthorized data access |
| SR-8 | Credentials in environment variables |
| SR-9 | Handle authentication tokens securely |
| NF-1 | AI-first development: AI tools for planning, code, debugging, tests |
| NF-2 | Write test cases and deliver working software |

### 1.4 Workflows

| Actor | Workflow |
|---|---|
| Student | Register → log in → browse courses → view details → enroll → view tests of enrolled courses → start → answer → submit → see score → history, progress, dashboard |
| Admin | Log in → create course → add thumbnail → enable → create test → add questions, options, correct answers, duration → activate → view enrolled students and statistics |

### 1.5 Data, validation, integration and quality needs

| Area | Requirement |
|---|---|
| Data | users, refreshTokens, courses, enrollments, tests (embedded questions and options), attempts (embedded answers) |
| Authentication | JWT access token and rotating refresh cookie (blueprint 6.1) |
| Authorization | Role per route, ownership per record, enrollment per test |
| Validation | Shared Zod schemas on both sides; Mongoose schema rules behind them |
| Integrations | None. Only file storage on a volume. |
| Non-functional | Responsive, secure, consistent data, efficient queries. No numeric performance or availability targets are given (A9). |
| Testing and delivery | Tests and working software. The requirements state no deadline or submission format. |

### 1.6 Duplicates, conflicts, gaps and ambiguities

| Type | Finding | Resolution |
|---|---|---|
| Duplicate | Hashing appears in FR-A4 and SR-1 | One implementation: AUTH-005 |
| Duplicate | JWT appears in FR-A3, TR-B2, SR-3, SR-9 | AUTH-002, AUTH-003, AUTH-007 |
| Duplicate | Role restriction appears in FR-A5, TR-B3, SR-4, SR-5 | AUTH-007, AUTH-008 |
| Duplicate | Validation appears in TR-F4, TR-B4, TR-D2, SR-2 | PLT-002, PLT-004 |
| Duplicate | Answer secrecy appears in BR-2 and SR-6 | ATT-002 |
| Conflict | "Delete courses" against consistency and test history (TR-D4, FR-D12) | Soft delete (A7) |
| Conflict | A second, extended brief states a 48-hour limit and extra deliverables; it was not listed as an input | Not applied. See [section 14.6](#146-if-the-48-hour-limit-applies). |
| Blueprint inconsistency | Blueprint sections 6 to 8 still use `family_id`, `deadline_at`, `refresh_tokens` | Use camelCase: `familyId`, `deadlineAt`, `refreshTokens` |
| Blueprint gap | The 100 KB body limit is too small for a full test (up to about 400 KB of text) | The save-questions route gets its own 1 MB parser, mounted before the global one |
| Missing | Admin account creation, marks, pass mark, timeout behaviour | A1, A2, A5 |
| Ambiguous | "Basic learning progress" with no lessons | A3. Needs confirmation. |
| Ambiguous | "Manage online tests": which operations | List, view, edit, soft delete (A13) |
| Ambiguous | "Available" courses and tests | A14 |
| Ambiguous | "Recent" enrollments and submissions | Latest 5 (A15) |

---

## 2. Module Hierarchy

| Module | Code | Submodules | Requirements |
|---|---|---|---|
| Platform foundation | PLT | UI shell, API core, data layer, configuration | PLT-001 to PLT-007 |
| Authentication and roles | AUTH | Registration, session, authorization | AUTH-001 to AUTH-009 |
| Course management | CRS | Course records, thumbnail, enrolled students | CRS-001 to CRS-007 |
| Student learning | STU | Catalogue, enrollment, progress, dashboard | STU-001 to STU-006 |
| Test authoring | TST | Tests, questions, activation | TST-001 to TST-007 |
| Test taking and results | ATT | Availability, attempt, scoring, history | ATT-001 to ATT-007 |
| Admin dashboard | DASH | Totals, recent activity | DASH-001 to DASH-007 |

```text
E-Learning Application
├── PLT  UI shell · API core · data layer · configuration
├── AUTH
│   ├── Registration and login: register, login, hashing
│   ├── Session: refresh, restore, logout
│   └── Authorization: roles, API guard, page guard, error handling
├── CRS
│   ├── Records: create, list, edit, enable/disable, delete
│   ├── Media: thumbnail
│   └── Roster: enrolled students
├── STU
│   ├── Catalogue: available courses, details
│   ├── Enrollment: enroll, my courses
│   └── Tracking: progress, dashboard
├── TST
│   ├── Tests: create, manage, duration, activation
│   └── Questions: questions, options, correct answer
├── ATT
│   ├── Attempt: available tests, start, answer, submit, expiry
│   └── Results: score, history
└── DASH  totals · recent enrollments · recent submissions
```

The "implementation task" level is in section 11. Section 13 links each requirement to its tasks.

---

## 3. Platform Foundation (PLT)

**Purpose and business objective:** a shared, safe base so that every module behaves the same way. **Roles:** all. **Depends on:** nothing.

| ID | Requirement | Behaviour | Source | Priority |
|---|---|---|---|---|
| PLT-001 | Responsive, reusable UI | Role layouts; shared `DataTable`, `PageHeader`, `StatCard`, `StateBoundary`; usable from 360 px width; tables scroll on small screens | TR-F1, F2, F3 | M |
| PLT-002 | Frontend form validation | Every form validates with the shared Zod schema and shows field errors, including server `details` | TR-F4 | M |
| PLT-003 | API integration and UI states | One API client; every data view has loading, empty, error with retry, and success feedback | TR-F5, F6 | M |
| PLT-004 | Request validation and sanitization | `validate()` on every route with input; strict objects, trimmed and length-limited strings, ObjectId format | TR-B4, SR-2 | M |
| PLT-005 | Central error handling | One error middleware, one envelope, no stack traces in responses | TR-B5, B6 | M |
| PLT-006 | Configuration and secrets | All settings from environment variables, validated at startup; no secrets in git | SR-8 | M |
| PLT-007 | Data integrity and efficient access | Schemas, indexes, unique constraints, transactions, projections, pagination | TR-D1 to D5, TR-B1 | M |

**Frontend:** providers, router, layouts, shared components, `apiClient`, query client, error boundary, 404 page.

**Backend:** `app.js` order: helmet → request logging → rate limit → body and cookie parsing → routes → 404 → error handler. `GET /api/health`.

**Database:** connection with `strictQuery`, `sanitizeFilter`, `runValidators`; `db:indexes` script; `timestamps` on all collections.

**Error responses:** 400, 401, 403, 404, 409, 413, 429, 500 as in blueprint 9.3.

---

## 4. Module: Authentication and Roles (AUTH)

### 4.1 Overview

**Purpose:** identify users and restrict what each role can do. **Business objective:** protect accounts and data. **Roles:** visitor, student, admin. **Scope:** registration, login, session, logout, role enforcement. Password reset, email verification and account status are not in the requirements.

### 4.2 Requirement details

#### AUTH-001 Student registration

| Field | Description |
|---|---|
| Role | Visitor |
| Description | Create a student account |
| Preconditions | Email not registered |
| Input | name (2 to 80), email, password (8 to 128) |
| Processing | Validate, lowercase email, hash password, insert with role `student` |
| Output | 201 with user (no hash); client goes to login |
| Validation | Email format; unknown fields such as `role` rejected |
| Errors | 400 invalid, 409 email exists, 429 |
| Security | SEC-01, 08, 09, 14, 15 |
| Dependencies | PLT |
| Priority | M |

#### AUTH-002 Login

| Field | Description |
|---|---|
| Role | Visitor (admin and student) |
| Description | Verify credentials and open a session |
| Preconditions | Account exists |
| Input | email, password |
| Processing | Find user with hash, verify Argon2id, issue access JWT and refresh token, store refresh hash |
| Output | 200 `{ accessToken, user }` and refresh cookie; redirect by role |
| Validation | Both required, length limits |
| Errors | 401 same message for unknown email or wrong password; 400; 429 |
| Security | SEC-01, 02, 03, 14 |
| Dependencies | AUTH-001, AUTH-005 |
| Priority | M |

#### AUTH-003 Session refresh and restore (derived from SR-9)

| Field | Description |
|---|---|
| Role | Logged-in user |
| Description | Keep the session without storing the access token in browser storage |
| Preconditions | Valid refresh cookie |
| Input | Cookie only |
| Processing | Check hash, expiry and revocation; rotate in a transaction; on reuse of a revoked token revoke the whole family (outside any transaction that then fails, so the revocation is not rolled back) |
| Output | New access token and cookie; `GET /auth/me` returns the user |
| Validation | `Origin` equals `APP_ORIGIN` |
| Errors | 401 missing, expired or reused; 403 wrong origin |
| Security | SEC-03, 04, 05, 14 |
| Dependencies | AUTH-002 |
| Priority | M |

#### AUTH-004 Logout (derived from SR-9)

| Field | Description |
|---|---|
| Role | Logged-in user |
| Description | End the session |
| Preconditions | None; safe to repeat |
| Input | Cookie |
| Processing | Revoke token family, clear cookie; client clears memory token and query cache |
| Output | 204; login page |
| Validation | `Origin` check |
| Errors | 403 wrong origin |
| Security | SEC-04, 05. An issued access token stays valid until it expires (at most 15 minutes). |
| Dependencies | AUTH-003 |
| Priority | S |

#### AUTH-005 Password hashing

| Field | Description |
|---|---|
| Role | System |
| Description | Store passwords only as Argon2id hashes |
| Preconditions | None |
| Input | Plain password |
| Processing | Argon2id: 19456 KiB, timeCost 2, parallelism 1 |
| Output | `passwordHash`, never returned or logged |
| Validation | Length 8 to 128 before hashing |
| Errors | Hashing failure gives 500 |
| Security | SEC-01, 19 |
| Dependencies | PLT |
| Priority | M |

#### AUTH-006 Roles and admin account

| Field | Description |
|---|---|
| Role | System |
| Description | Two roles, `admin` and `student`; admin created by seed |
| Preconditions | `ADMIN_EMAIL`, `ADMIN_PASSWORD` set |
| Input | Environment values |
| Processing | Upsert admin by email; running twice creates no duplicate and does not reset an existing password |
| Output | One admin account |
| Validation | Role is an enum |
| Errors | Missing variables stop the seed with a message |
| Security | SEC-08, 20 |
| Dependencies | AUTH-005 |
| Priority | M |

#### AUTH-007 API access control

| Field | Description |
|---|---|
| Role | System |
| Description | Every non-public endpoint requires a valid token and the correct role |
| Preconditions | Token issued |
| Input | `Authorization: Bearer` header |
| Processing | Verify signature, algorithm, issuer, audience, expiry; then `requireRole` at router level |
| Output | Request continues with `req.user` |
| Validation | Role from the verified token only |
| Errors | 401 no or bad token; 403 wrong role |
| Security | SEC-06, 07 |
| Dependencies | AUTH-002 |
| Priority | M |

Public endpoints: register, login, refresh, logout, health, `/uploads/*`.

#### AUTH-008 Page access control

| Field | Description |
|---|---|
| Role | All |
| Description | Pages open only for the right role |
| Preconditions | Session restore finished |
| Input | Current user |
| Processing | Guards: visitor to login; wrong role to a 403 page; logged-in user away from login and register |
| Output | Correct page |
| Validation | None |
| Errors | No flash of protected content while restoring |
| Security | SEC-07 (user experience only; the API is the control) |
| Dependencies | AUTH-003 |
| Priority | M |

#### AUTH-009 Authentication and authorization error handling

| Field | Description |
|---|---|
| Role | All |
| Description | Clear, safe handling of 401, 403 and 429 |
| Preconditions | None |
| Input | Error response |
| Processing | On 401 refresh once and retry once; if that fails, clear session and go to login. Login and refresh calls are excluded from retry. |
| Output | Readable message |
| Validation | None |
| Errors | No retry loop |
| Security | SEC-17 |
| Dependencies | AUTH-003, PLT-005 |
| Priority | M |

### 4.3 Workflows

| Feature | Flow |
|---|---|
| Register | Form → Zod → `POST /auth/register` → rate limit → validate → hash → insert `users` → 201 → login page |
| Login | Form → `POST /auth/login` → verify → insert `refreshTokens` → cookie and JWT → role home |
| Reload | App start → `POST /auth/refresh` under `navigator.locks` → rotate → set user → render route |
| Protected call | Bearer header → `requireAuth` → `requireRole` → handler |
| Logout | Button → `POST /auth/logout` → revoke family → clear client state |

### 4.4 Frontend

| Item | Detail |
|---|---|
| Pages | Register, Login, 403, 404 |
| Forms | Register, login (button disabled while sending) |
| Components | `AuthProvider`, `RequireRole`, role navigation, logout button |
| States | Full-page loader during restore; form error banner; success toast after register |
| Responsive | Centered single-column forms |

### 4.5 Backend

| Item | Detail |
|---|---|
| Endpoints | `POST /auth/register`, `/login`, `/refresh`, `/logout`; `GET /auth/me` |
| Code | `auth.routes.js` (handlers act as controllers), `auth.service.js`, `lib/jwt.js`, `lib/password.js` |
| Middleware | `requireAuth`, `requireRole`, `validate`, `authLimiter`, `originCheck` |
| External | None |

### 4.6 Database

| Entity | Fields | Constraints and indexes |
|---|---|---|
| `users` | name, email, passwordHash (`select: false`), role, createdAt, updatedAt | unique email; role enum and index |
| `refreshTokens` | userId → users, familyId, tokenHash, expiresAt, revokedAt, createdAt | unique tokenHash; index familyId; TTL on expiresAt |

---

## 5. Module: Course Management (CRS)

### 5.1 Overview

**Purpose:** let admins maintain the course catalogue. **Business objective:** offer courses students can enroll in. **Roles:** admin. **Scope:** create, list, edit, delete, thumbnail, status, enrolled students.

### 5.2 Requirement details

#### CRS-001 Create course

| Field | Description |
|---|---|
| Role | Admin |
| Description | Add a course with title, description and status |
| Preconditions | Admin session |
| Input | title (3 to 120), description (1 to 5000), status |
| Processing | Validate, set `createdBy` from token, insert |
| Output | 201 with course |
| Validation | Status `enabled` or `disabled`, default `disabled` (A16) |
| Errors | 400, 401, 403 |
| Security | SEC-06, 07, 08, 10, 16 |
| Dependencies | AUTH |
| Priority | M |

Course titles need not be unique (A17).

#### CRS-002 Course thumbnail

| Field | Description |
|---|---|
| Role | Admin |
| Description | Upload or replace a course image (optional; placeholder if none, A18) |
| Preconditions | Course exists and is not deleted |
| Input | One file, JPEG, PNG or WebP, up to 2 MB |
| Processing | Decode with `sharp`, re-encode to WebP 800×450, random name, save path, delete the old file after the database update succeeds |
| Output | Updated course with `thumbnailPath` |
| Validation | Real image content, pixel limit; SVG rejected |
| Errors | 400 not an image or no file, 404, 413 |
| Security | SEC-07, 13 |
| Dependencies | CRS-001 |
| Priority | M |

#### CRS-003 View all courses

| Field | Description |
|---|---|
| Role | Admin |
| Description | Paginated list of non-deleted courses, enabled and disabled |
| Preconditions | Admin session |
| Input | page, pageSize (max 100) |
| Processing | Query newest first; enrollment counts by one aggregation |
| Output | Table with thumbnail, title, status, enrolled count, actions; detail view per course |
| Validation | Positive integers |
| Errors | 400, 401, 403 |
| Security | SEC-07 |
| Dependencies | CRS-001 |
| Priority | M |

#### CRS-004 Edit course

| Field | Description |
|---|---|
| Role | Admin |
| Description | Change title, description, status |
| Preconditions | Course exists |
| Input | Any of the fields; at least one |
| Processing | Partial update with validators |
| Output | Updated course |
| Validation | As CRS-001; `createdBy`, `deletedAt` not accepted |
| Errors | 400, 404 |
| Security | SEC-07, 08, 10 |
| Dependencies | CRS-001 |
| Priority | M |

#### CRS-005 Enable or disable course

| Field | Description |
|---|---|
| Role | Admin |
| Description | Switch course status |
| Preconditions | Course exists |
| Input | status |
| Processing | Update status. Disabled: hidden from catalogue, no enrollment, no new attempts; enrolled students see "unavailable" (A8) |
| Output | New status |
| Validation | Enum |
| Errors | 400, 404 |
| Security | SEC-07 |
| Dependencies | CRS-004; effect enforced in STU and ATT |
| Priority | M |

#### CRS-006 Delete course

| Field | Description |
|---|---|
| Role | Admin |
| Description | Remove a course from all lists, keeping history |
| Preconditions | Course exists |
| Input | Course ID; confirmation in UI |
| Processing | Set `deletedAt`. Its tests become unavailable; results stay in history; a running attempt may still submit (A19) |
| Output | 204 |
| Validation | ObjectId |
| Errors | 404 unknown or already deleted |
| Security | SEC-07, 22 |
| Dependencies | CRS-001; effect enforced in STU, TST, ATT, DASH |
| Priority | M |

#### CRS-007 View enrolled students

| Field | Description |
|---|---|
| Role | Admin |
| Description | List students enrolled in a course |
| Preconditions | Course exists |
| Input | Course ID, page |
| Processing | Query enrollments, populate name and email only |
| Output | Name, email, enrolled date |
| Validation | ObjectId, pagination |
| Errors | 404; an empty list is not an error |
| Security | SEC-07, 12 |
| Dependencies | **STU-003** |
| Priority | M |

### 5.3 Workflows

| Feature | Flow |
|---|---|
| Create, thumbnail | Form → `POST /admin/courses` → insert; if a file is chosen → `PUT .../thumbnail`. If the upload fails, the course is kept and the user is told to retry. |
| List | Page → `GET /admin/courses` → query and count aggregation |
| Edit, status | Form or switch → `PATCH /admin/courses/:id` → update → refresh list |
| Delete | Button → confirm dialog → `DELETE` → set `deletedAt` → refresh |
| Enrolled students | Course page → `GET .../students` → enrollments with student fields |

### 5.4 Frontend

| Item | Detail |
|---|---|
| Pages | Course list, create, edit, course detail with enrolled students |
| Forms and dialogs | Course form with `FileInput` and preview; delete confirmation |
| Tables | Courses, enrolled students, both paginated |
| States | Skeletons; "No courses yet"; "No students enrolled"; error with retry; success toasts |
| Responsive | Table scrolls horizontally; form stacks |

### 5.5 Backend

| Item | Detail |
|---|---|
| Endpoints | `GET, POST /admin/courses`; `GET, PATCH, DELETE /admin/courses/:id`; `PUT /admin/courses/:id/thumbnail`; `GET /admin/courses/:id/students` |
| Code | `courses.routes.js`, `courses.service.js`, `middleware/upload.js` |
| External | File volume at `UPLOAD_DIR`; static `/uploads` |
| Errors | Upload errors mapped to 400 or 413 |

### 5.6 Database

| Entity | Fields | Constraints and indexes |
|---|---|---|
| `courses` | title, description, thumbnailPath, status, createdBy → users, deletedAt, timestamps | index {status, deletedAt} |
| `enrollments` (read) | courseId, studentId, enrolledAt | index {courseId} |

---

## 6. Module: Student Learning (STU)

### 6.1 Overview

**Purpose:** let students find courses, enroll and follow progress. **Business objective:** participation and performance tracking. **Roles:** student. **Scope:** catalogue, details, enrollment, my courses, progress, dashboard.

### 6.2 Requirement details

#### STU-001 View available courses

| Field | Description |
|---|---|
| Role | Student |
| Description | List enabled, non-deleted courses |
| Preconditions | Student session |
| Input | page |
| Processing | Filtered query; mark enrolled courses using one extra query |
| Output | Cards: thumbnail, title, short description, enrolled badge |
| Validation | Pagination |
| Errors | 401, 403 |
| Security | SEC-07, 12, 16 |
| Dependencies | CRS |
| Priority | M |

#### STU-002 View course details

| Field | Description |
|---|---|
| Role | Student |
| Description | Show one course |
| Preconditions | Enabled, or student already enrolled |
| Input | Course ID |
| Processing | Load course and enrollment state |
| Output | Title, description, thumbnail, enroll button or enrolled state; unavailable notice if disabled |
| Validation | ObjectId |
| Errors | 404 deleted, or disabled and not enrolled |
| Security | SEC-12 (no student list or admin fields) |
| Dependencies | STU-001 |
| Priority | M |

#### STU-003 Enroll

| Field | Description |
|---|---|
| Role | Student |
| Description | Join an available course |
| Preconditions | Course enabled and not deleted |
| Input | Course ID in path; student from token |
| Processing | Check course, insert enrollment; unique index blocks duplicates |
| Output | 201 |
| Validation | ObjectId; empty body |
| Errors | 404 unavailable, 409 already enrolled |
| Security | SEC-07, 12, 22 |
| Dependencies | STU-002 |
| Priority | M |

#### STU-004 View enrolled courses

| Field | Description |
|---|---|
| Role | Student |
| Description | List own enrolled, non-deleted courses |
| Preconditions | Student session |
| Input | page |
| Processing | Query by student from token |
| Output | Course list with availability and progress |
| Validation | Pagination |
| Errors | Empty list shows a link to the catalogue |
| Security | SEC-12 |
| Dependencies | STU-003 |
| Priority | M |

#### STU-005 Basic learning progress

| Field | Description |
|---|---|
| Role | Student |
| Description | Show progress per enrolled course (A3) |
| Preconditions | Enrolled |
| Input | Student from token |
| Processing | Completed (submitted or expired) ÷ tests that are active or already attempted; expire overdue attempts first |
| Output | "x of y tests", percentage bar; "No tests yet" when y = 0 |
| Validation | Percentage 0 to 100 |
| Errors | Division by zero handled |
| Security | SEC-12 |
| Dependencies | **TST, ATT** |
| Priority | M |

#### STU-006 Personal dashboard

| Field | Description |
|---|---|
| Role | Student |
| Description | Landing page with own summary |
| Preconditions | Student session |
| Input | Student from token |
| Processing | Enrolled count, completed tests, course progress, latest 5 results (A20) |
| Output | Cards and lists |
| Validation | None |
| Errors | Empty state for a new student |
| Security | SEC-07, 12 |
| Dependencies | STU-004, STU-005, ATT-006 |
| Priority | M |

### 6.3 Workflows

| Feature | Flow |
|---|---|
| Browse | Catalogue → `GET /courses` → card → `GET /courses/:id` |
| Enroll | Button → `POST /courses/:id/enrollments` → check course → insert → refresh catalogue and my courses |
| My courses, progress, dashboard | Page → `GET /me/courses` or `GET /me/dashboard` → expire overdue → aggregate |

### 6.4 Frontend

| Item | Detail |
|---|---|
| Pages | Dashboard, catalogue, course detail, my courses |
| Components | Course card, progress bar, enroll button (disabled while sending) |
| States | Skeletons; "No courses available"; "You are not enrolled in any course"; success toast; error with retry |
| Responsive | Card grid of 1, 2 or 3 columns |

### 6.5 Backend

| Item | Detail |
|---|---|
| Endpoints | `GET /courses`, `GET /courses/:id`, `POST /courses/:id/enrollments`, `GET /me/courses`, `GET /me/dashboard` |
| Code | `enrollments.service.js`, student course routes, `progress.js` (pure function) |
| Middleware | `requireAuth`, `requireRole('student')` |

### 6.6 Database

| Entity | Fields | Constraints and indexes |
|---|---|---|
| `enrollments` | studentId → users, courseId → courses, enrolledAt, timestamps | **unique {studentId, courseId}**; {courseId}; {enrolledAt: -1} |
| `courses`, `tests`, `attempts` | read only | as defined in their modules |

---

## 7. Module: Test Authoring (TST)

**Purpose:** admins build multiple-choice tests for courses. **Business objective:** assess enrolled students. **Roles:** admin. **Scope:** test records, questions, options, correct answer, duration, activation.

### 7.1 Requirement details

#### TST-001 Create test

| Field | Description |
|---|---|
| Role | Admin |
| Description | Create a test belonging to one course |
| Preconditions | Course exists and is not deleted |
| Input | courseId, title (3 to 120), durationMinutes |
| Processing | Insert as `inactive` with no questions |
| Output | 201 with test |
| Validation | ObjectId, lengths |
| Errors | 400, 404 course |
| Security | SEC-06, 07, 08, 10 |
| Dependencies | CRS-001 |
| Priority | M |

#### TST-002 Manage tests (A13)

| Field | Description |
|---|---|
| Role | Admin |
| Description | List, view, edit title, soft delete |
| Preconditions | Test exists |
| Input | Filter courseId, page; edit fields |
| Processing | The course of a test cannot change; delete sets `deletedAt` |
| Output | List with course, question count, duration, status; detail with correct answers |
| Validation | As TST-001 |
| Errors | 404 |
| Security | SEC-07, 22 |
| Dependencies | TST-001 |
| Priority | M |

#### TST-003 Add multiple-choice questions

| Field | Description |
|---|---|
| Role | Admin |
| Description | Add, edit, remove and order questions |
| Preconditions | No attempt exists for the test |
| Input | Full question list (up to 100), text 1 to 1000 |
| Processing | Replace the list with filter `{ _id, hasAttempts: false }`, keeping IDs of existing questions. Saving an active test must keep it complete (A21) |
| Output | Saved test |
| Validation | Text required |
| Errors | 400, 404, 409 locked |
| Security | SEC-07, 10, 11, 16, 22 |
| Dependencies | TST-001 |
| Priority | M |

#### TST-004 Answer options

| Field | Description |
|---|---|
| Role | Admin |
| Description | Several options per question |
| Preconditions | As TST-003 |
| Input | 2 to 6 options, text 1 to 500 |
| Processing | Saved with the question; only complete questions are saved |
| Output | Options in order |
| Validation | Count and length limits |
| Errors | 400 |
| Security | SEC-10 |
| Dependencies | TST-003 |
| Priority | M |

#### TST-005 Correct answer

| Field | Description |
|---|---|
| Role | Admin |
| Description | Mark the correct option |
| Preconditions | Options exist |
| Input | `isCorrect` per option |
| Processing | Exactly one per question (A2) |
| Output | Stored; visible to admin only |
| Validation | Schema validator and Zod |
| Errors | 400 for zero or several correct |
| Security | SEC-21 |
| Dependencies | TST-004 |
| Priority | M |

#### TST-006 Test duration

| Field | Description |
|---|---|
| Role | Admin |
| Description | Set the minutes allowed |
| Preconditions | No attempt exists when changing it |
| Input | Integer 1 to 300 |
| Processing | Store; used to compute `deadlineAt` |
| Output | Shown to admin and students |
| Validation | Integer range |
| Errors | 400; 409 locked |
| Security | SEC-10 |
| Dependencies | TST-001 |
| Priority | M |

#### TST-007 Activate or deactivate

| Field | Description |
|---|---|
| Role | Admin |
| Description | Control whether students can start the test |
| Preconditions | To activate: at least one question, each valid |
| Input | status |
| Processing | Check completeness, update. A running attempt may still submit after deactivation (A6) |
| Output | New status |
| Validation | Enum |
| Errors | 409 incomplete, 404 |
| Security | SEC-07 |
| Dependencies | TST-005, TST-006 |
| Priority | M |

### 7.2 Workflows

| Feature | Flow |
|---|---|
| Create, duration | Form → `POST /admin/tests` → check course → insert `tests` |
| Manage | List → `GET /admin/tests` → `GET, PATCH, DELETE /admin/tests/:id` |
| Questions, options, correct answer | Builder → `PUT /admin/tests/:id/questions` → validate → conditional update |
| Activate | Switch → `PATCH /admin/tests/:id` → completeness check → update |

### 7.3 Frontend

| Item | Detail |
|---|---|
| Pages | Test list, create and edit form, question builder |
| Forms and tables | Test table with course filter; builder with add, remove, move buttons, option rows, radio for the correct one |
| Dialogs | Delete confirmation; unsaved-changes warning |
| States | Skeletons; "No tests yet"; "Locked: this test has attempts"; field and server errors; success toasts |
| Responsive | Builder stacks on small screens |

### 7.4 Backend and database

| Item | Detail |
|---|---|
| Endpoints | `GET, POST /admin/tests`; `GET, PATCH, DELETE /admin/tests/:id`; `PUT /admin/tests/:id/questions` (1 MB body limit) |
| Code | `tests.routes.js`, `tests.service.js` |
| Entity `tests` | courseId → courses, title, durationMinutes, status, hasAttempts, deletedAt, questions[{_id, text, options[{_id, text, isCorrect}]}], timestamps |
| Indexes and rules | {courseId, status}; option count and single-correct validators |

---

## 8. Module: Test Taking and Results (ATT)

**Purpose:** students take each test once and see results. **Business objective:** secure, fair performance tracking. **Roles:** student. **Scope:** availability, timed attempt, submission, scoring, history.

### 8.1 Requirement details

#### ATT-001 View available tests

| Field | Description |
|---|---|
| Role | Student |
| Description | Tests of enrolled courses, with own status; also gives the summary of one test |
| Preconditions | Enrolled |
| Input | Student from token |
| Processing | Enrolled, enabled, non-deleted courses → active, non-deleted tests → attach own attempt status. Expire overdue attempts first, then also include every in-progress attempt, whatever the current status or deletion of its test or course. `GET /tests/:id` returns the summary of one test and never its questions |
| Output | Title, course, duration, question count, own status, attempt ID and deadline if an attempt exists; Start, Resume, Completed or Expired |
| Validation | Pagination |
| Errors | Empty state. Summary: 403 not enrolled; 404 unknown, or unavailable with no own attempt |
| Security | SEC-12, 21, 23 |
| Dependencies | STU-003, TST-007 |
| Priority | M |

#### ATT-002 Start and attend a test

| Field | Description |
|---|---|
| Role | Student |
| Description | Open an attempt and receive questions without answers |
| Preconditions | Enrolled; no finished attempt. A new start also needs an enabled course and an active, non-deleted test. Resume does not |
| Input | Test ID |
| Processing | First return the in-progress attempt if one exists and is not overdue, without availability checks. Otherwise check availability, then, in a transaction: set `hasAttempts`, insert the attempt with `deadlineAt` and `totalQuestions` |
| Output | Attempt ID, deadline, server time, questions and option texts |
| Validation | ObjectId |
| Errors | 403 not enrolled, 404 unavailable (new start only), 409 already completed |
| Security | SEC-12, 21, 23, 24 |
| Dependencies | ATT-001 |
| Priority | M |

Two simultaneous starts: the unique index lets one insert; the other request returns that attempt.

#### ATT-003 Select answers

| Field | Description |
|---|---|
| Role | Student |
| Description | Choose one option per question and change it before submitting |
| Preconditions | Attempt in progress |
| Input | Selections |
| Processing | Kept in browser state only (A5) |
| Output | Selected options and answered count |
| Validation | One per question; unanswered allowed after confirmation (A22) |
| Errors | Warn before leaving or reloading; selections are lost on reload |
| Security | SEC-21 |
| Dependencies | ATT-002 |
| Priority | M |

#### ATT-004 Submit answers

| Field | Description |
|---|---|
| Role | Student |
| Description | Submit once |
| Preconditions | Own attempt in progress, within deadline plus 30 seconds |
| Input | `answers[{questionId, optionId}]` |
| Processing | Load own attempt and test; reject foreign or repeated IDs; score; one atomic conditional update to `submitted` |
| Output | Score and result |
| Validation | Array up to 100; unique questionId; IDs belong to the test |
| Errors | 400, 404 not own, 409 already submitted or expired |
| Security | SEC-10, 11, 12, 22, 24 |
| Dependencies | ATT-002 |
| Priority | M |

#### ATT-005 Automatic score and result

| Field | Description |
|---|---|
| Role | Student |
| Description | The server computes the score and the student sees it |
| Preconditions | Attempt finished |
| Input | Attempt ID |
| Processing | 1 mark per correct answer, no negative marks (A2) |
| Output | Score, total, percentage, per-question review with correct answers (A4) |
| Validation | Client-sent score fields rejected |
| Errors | 404 not own; no review while in progress |
| Security | SEC-12, 21, 24 |
| Dependencies | ATT-004 |
| Priority | M |

#### ATT-006 History and previous results

| Field | Description |
|---|---|
| Role | Student |
| Description | List own finished attempts and open any result |
| Preconditions | Student session |
| Input | page |
| Processing | Expire overdue; query by student; include soft-deleted tests and courses |
| Output | Test, course, date, score, status |
| Validation | Pagination |
| Errors | Empty state |
| Security | SEC-12 |
| Dependencies | ATT-005 |
| Priority | M |

#### ATT-007 Timer and expiry (derived from FR-D5)

| Field | Description |
|---|---|
| Role | System |
| Description | Enforce the duration |
| Preconditions | Attempt in progress |
| Input | `deadlineAt`, server time |
| Processing | Client counts down using the server time offset and auto-submits at zero. After deadline plus 30 s the attempt is `expired` with score 0 (A5), applied lazily by one `expireOverdue()` function |
| Output | Final status |
| Validation | Server clock only |
| Errors | A late submit gives 409 and the attempt is expired |
| Security | SEC-24 |
| Dependencies | ATT-002 |
| Priority | M |

### 8.2 Workflows

| Feature | Flow |
|---|---|
| Available tests | Page → `GET /me/tests` → enrolled courses → active tests and own attempts |
| Start, resume | `GET /tests/:id` → confirm → `POST /tests/:id/attempts` → existing attempt, else checks and transaction on `tests` and `attempts` |
| Answer | Radio selection → browser state |
| Submit, score | Confirm or timer → `POST /attempts/:id/submit` → score → conditional update |
| Result, history | `GET /me/attempts/:id`, `GET /me/attempts` |

### 8.3 Frontend

| Item | Detail |
|---|---|
| Pages | Available tests, attempt, result, history |
| Components and dialogs | Start confirmation (duration, one-attempt rule), sticky countdown, radio groups, answered count, submit confirmation |
| States | Loader; empty lists; button disabled while sending; retry on network failure while time remains; "time is up" notice |
| Accessibility | Keyboard-usable options; countdown announced at intervals, not every second |
| Responsive | Single column on phones |

### 8.4 Backend and database

| Item | Detail |
|---|---|
| Endpoints | `GET /me/tests`, `GET /tests/:id`, `POST /tests/:id/attempts`, `POST /attempts/:id/submit`, `GET /me/attempts`, `GET /me/attempts/:id` |
| Code | `attempts.routes.js`, `attempts.service.js`, `scoring.js`, `deadline.js` (pure), separate pre-submission serializer; students-only router |
| Entity `attempts` | testId → tests, studentId → users, status, startedAt, deadlineAt, submittedAt, score, totalQuestions, answers[{questionId, optionId}], timestamps |
| Constraints | **unique {studentId, testId}**; {testId}; {submittedAt: -1} |

---

## 9. Module: Admin Dashboard (DASH)

**Purpose and business objective:** give admins a quick view of platform activity. **Roles:** admin. **Depends on:** AUTH, CRS, STU, TST, ATT. All items use `GET /admin/stats`; input none; validation none; errors 401, 403, 500; the UI shows an error with retry.

| Field | DASH-001 | DASH-002 | DASH-003 | DASH-004 |
|---|---|---|---|---|
| Feature | Total students | Total courses | Total tests | Total attempts |
| Role | Admin | Admin | Admin | Admin |
| Description | Count student accounts | Count courses | Count tests | Count attempts |
| Preconditions | Admin session | Admin session | Admin session | Admin session |
| Processing | `role: student` | Not deleted | Not deleted | All statuses (A23) |
| Output | Number | Number | Number | Number |
| Security | SEC-07 | SEC-07 | SEC-07 | SEC-07 |
| Dependencies | AUTH | CRS | TST | ATT |
| Priority | M | M | M | M |

| Field | DASH-005 | DASH-006 | DASH-007 |
|---|---|---|---|
| Feature | Recent enrollments | Recent submissions | Simple dashboard UI |
| Role | Admin | Admin | Admin |
| Description | Latest 5 enrollments | Latest 5 submitted attempts | Clear, responsive layout |
| Preconditions | Admin session | Admin session | Data loaded |
| Processing | Sort `enrolledAt` descending | `status: submitted`, sort `submittedAt` descending, after `expireOverdue()` | Stat cards and two tables |
| Output | Student, course, date | Student, test, score, date | One page |
| Security | SEC-07, 12 | SEC-07, 12 | SEC-07 |
| Dependencies | STU | ATT | PLT |
| Priority | M | M | M |

**Workflow:** page → `GET /admin/stats` → parallel counts and two sorted, limited queries → one response.

**Frontend:** four `StatCard`s, two tables, skeletons, "No activity yet"; 1, 2 or 4 cards per row.

**Backend:** `dashboard.routes.js`, `dashboard.service.js`. **Database:** read only; uses {role}, {enrolledAt: -1}, {submittedAt: -1}. Populate names only, never email, hashes or answers. No new entities or audit fields.

---

## 10. Security Mapping, Dependencies and Phases

### 10.1 Security mapping

| Security ID | Security Control | Applicable Module | Applicable Feature | Implementation Location | Priority |
|---|---|---|---|---|---|
| SEC-01 | Argon2id hashing | AUTH | AUTH-001, 002, 005, 006 | `lib/password.js` | M |
| SEC-02 | Generic login failure | AUTH | AUTH-002 | `auth.service.js` | M |
| SEC-03 | Short-lived JWT, pinned algorithm, issuer, audience; token in memory | AUTH | AUTH-002, 003 | `lib/jwt.js`, `AuthProvider` | M |
| SEC-04 | Hashed refresh token, HttpOnly Secure SameSite=Strict cookie, rotation, reuse revocation | AUTH | AUTH-003, 004 | `auth.service.js` | M |
| SEC-05 | CSRF: SameSite plus `Origin` check | AUTH | AUTH-003, 004 | `middleware/auth.js` | M |
| SEC-06 | Authentication middleware | All | Every private endpoint | `requireAuth` on routers | M |
| SEC-07 | Role-based access control | All | AUTH-007, 008; admin and student routers | `requireRole`; UI guards | M |
| SEC-08 | No role or ownership fields from client | AUTH, CRS, TST | Create and update | Strict Zod schemas | M |
| SEC-09 | Duplicate account prevention | AUTH | AUTH-001 | Unique email index | M |
| SEC-10 | Input validation and sanitization; NoSQL injection prevention | All inputs | Every body, query, param | `validate()`, `sanitizeFilter` | M |
| SEC-11 | Request size limits | PLT, TST, ATT | JSON bodies | `express.json` limits | M |
| SEC-12 | Ownership checks and data minimisation | STU, ATT, CRS, DASH | Own records, student lists | Service queries | M |
| SEC-13 | Secure file upload | CRS | CRS-002 | `middleware/upload.js` | M |
| SEC-14 | Rate limiting | AUTH, all API | Login, register, refresh, general | `middleware/rateLimit.js` | M |
| SEC-15 | Password length policy | AUTH | AUTH-001 | Shared schema | M |
| SEC-16 | XSS prevention: React escaping, no raw HTML, CSP | CRS, TST, STU, ATT | Titles, descriptions, questions | React, `helmet` | M |
| SEC-17 | Sanitized error responses | PLT, AUTH | All endpoints | Error middleware | M |
| SEC-18 | Secure headers; same origin only (no CORS headers) | PLT | All responses | `helmet`, `app.js` | M |
| SEC-19 | No secrets or passwords in logs or responses | PLT, AUTH | Logging, user output | Pino redaction, `select: false` | M |
| SEC-20 | Environment variables and secrets management | PLT, AUTH | Startup, seed, deploy | `config/env.js`, host variables | M |
| SEC-21 | Correct answers hidden before submission | TST, ATT | TST-005, ATT-001 to 003, 005 | Separate serializer and projection | M |
| SEC-22 | Data consistency and duplicate prevention | CRS, STU, TST, ATT | Delete, enroll, edit, submit | Unique indexes, conditional updates, soft delete | M |
| SEC-23 | Enrollment check for tests | ATT | ATT-001, 002 | `attempts.service.js` | M |
| SEC-24 | Server-side scoring, one submission, server deadline | ATT | ATT-002, 004, 005, 007 | `attempts.service.js` | M |
| SEC-25 | Database access: TLS, least-privilege user, IP access list | PLT | Deployment | Atlas settings | M |
| SEC-26 | Dependency safety: lockfile, `npm ci`, audit | PLT | Build | CI, `.npmrc` | S |

Not applicable: password reset and account status validation (no such requirement; there is no status field, so a user cannot be disabled), field-level encryption (no data needs it; TLS in transit and host encryption at rest apply), audit logging (not required; request logs with user ID are kept). CORS is deliberately not enabled.

### 10.2 Cross-module dependencies

| Dependent | Required | Why | Must be completed first | Blocks |
|---|---|---|---|---|
| AUTH | PLT | Errors, validation, database | PLT core | Implementation |
| CRS (001 to 006) | AUTH | Admin identity and guards | AUTH-007 | Implementation |
| STU (001 to 004) | CRS | Needs courses | Course model and status | Implementation |
| CRS-007 | STU-003 | Student list needs enrollments | Enrollment model | Implementation |
| TST | CRS | A test belongs to a course | Course model | Implementation |
| ATT | TST, STU | Needs active tests and enrollment | TST-007, STU-003 | Implementation |
| STU-005, STU-006 | ATT | Progress comes from attempts | Attempt model, ATT-006 | Implementation |
| DASH | AUTH, CRS, STU, TST, ATT | Counts and activity | All models | Implementation of counts |
| CRS-005, CRS-006 | STU, ATT | Disable and delete effects | None | Integration only |
| TST edit lock | ATT | `hasAttempts` is set by ATT | Field exists in test model | Integration only |

Matrix. **I** = blocks implementation, **X** = blocks integration only.

| Needs ↓ / Provides → | PLT | AUTH | CRS | STU | TST | ATT | DASH |
|---|---|---|---|---|---|---|---|
| PLT | | | | | | | |
| AUTH | I | | | | | | |
| CRS | I | I | | I (007) | | X | |
| STU | I | I | I | | I (005) | I (005, 006) | |
| TST | I | I | I | | | X | |
| ATT | I | I | I | I | I | | |
| DASH | I | I | I | I | I | I | |

```mermaid
flowchart LR
  PLT --> AUTH --> CRS --> ENR[STU enrollment]
  CRS --> TST
  ENR --> ATT
  TST --> ATT
  ENR --> LIST[CRS-007 student list]
  ATT --> PROG[STU progress and dashboard]
  ATT --> DASH
  ENR --> DASH
  PROG --> INT[Integration]
  DASH --> INT
  LIST --> INT
  INT --> QA[Quality] --> REL[Docs and deployment]
```

### 10.3 Implementation phases

| Phase | Content | Order inside the phase |
|---|---|---|
| 1 Initialization | Repository, workspaces, packages, web and API skeletons, database, environment, CI | As listed |
| 2 Foundation | Database connection, validation, errors, envelope, logging, security base, test harnesses, UI shell | API and web in parallel |
| 3 Authentication | Models, hashing, tokens, endpoints, guards, pages, tests | API before UI |
| 4 Core modules | Courses → enrollment and student list → test authoring → test taking | Per module: database, API, rules, security, UI, integration, tests |
| 5 Dependent modules | Progress → student dashboard → admin dashboard | Same |
| 6 Integration | Role matrix, lifecycle effects, end-to-end, UI states | As listed |
| 7 Quality | Coverage, security, responsive, performance, fixes | Fixes last |
| 8 Documentation and deployment | API, database and run documents, image, hosting, verification, handover | Deploy before final report |

---

## 11. Development Task List

"Est" is hours for one developer using AI tools, including review of generated code.

### Phase 1: Project Initialization

| Task ID | Module | Task Description | Layer | Dependency | Pri | Est | Acceptance Criteria |
|---|---|---|---|---|---|---|---|
| T-001 | PLT | Initialise git, `.gitignore`, GitHub repository, protect `main` | DevOps | none | M | 1 | `.env` and `node_modules` ignored; first commit pushed |
| T-002 | PLT | Create workspaces, four `package.json`, `.nvmrc`, `.npmrc` | DevOps | T-001 | M | 1 | `npm install` succeeds |
| T-003 | PLT | Install blueprint packages, commit lockfile | DevOps | T-002 | M | 1 | `npm ci` succeeds from a clean clone |
| T-004 | PLT | Set up Vite, React, Mantine, PostCSS, dev proxy | Frontend | T-003 | M | 2 | Page renders; `/api` proxied |
| T-005 | PLT | Create `app.js` and `server.js` | Backend | T-003 | M | 1 | Server starts on port 4000 |
| T-006 | PLT | Docker Compose MongoDB replica set | DevOps | T-001 | M | 1.5 | A test transaction commits |
| T-007 | PLT | ESLint, Prettier, root scripts | DevOps | T-003 | M | 1 | `lint` and `format:check` pass |
| T-008 | PLT | `.env.example` and Zod environment validation | Security | T-005 | M | 1 | Missing variable stops startup and names it |
| T-009 | PLT | CI: lint, tests with replica set, build, audit | DevOps | T-006, T-007 | S | 2 | Pipeline green on a pull request |
| T-010 | PLT | Create `docs/ai-usage.md` and keep it during the work | Documentation | T-001 | M | 0.5 | Tool and first prompts recorded |

### Phase 2: Foundation

| Task ID | Module | Task Description | Layer | Dependency | Pri | Est | Acceptance Criteria |
|---|---|---|---|---|---|---|---|
| T-011 | PLT | Mongo connection and global Mongoose settings | Database | T-006, T-008 | M | 1 | Connects with settings active |
| T-012 | PLT | Shared constants and Zod primitives (ID, pagination, strict strings) | Backend | T-003 | M | 2 | Imported by web and API |
| T-013 | PLT | `validate()` middleware writing `req.valid` | Security | T-005, T-012 | M | 1.5 | Unknown field and bad ID give 400 |
| T-014 | PLT | `AppError`, 404 and error middleware (11000, CastError, validation, upload) | Backend | T-005 | M | 2 | Envelope correct; no stack in response |
| T-015 | PLT | Response envelope and pagination helper | Backend | T-012 | M | 1 | `meta` correct; pageSize capped at 100 |
| T-016 | PLT | Pino logging with redaction | Backend | T-005 | M | 1 | No password, cookie or token in logs |
| T-017 | PLT | Helmet, body limit, general rate limit, trust proxy | Security | T-005 | M | 1.5 | Headers present; 429 and 413 work |
| T-018 | PLT | Health endpoint and graceful shutdown | Backend | T-011 | M | 0.5 | Health returns 200 |
| T-019 | PLT | API test harness: database reset, factories, high rate limits in tests | Testing | T-011, T-014 | M | 2.5 | Sample test passes |
| T-020 | PLT | `apiClient` and query client | Frontend | T-004 | M | 2 | Errors parsed into one shape |
| T-021 | PLT | Router, layouts, shared components, error boundary, toasts, modals | Frontend | T-004 | M | 4 | Usable at 360 px and desktop |
| T-022 | PLT | Web test setup with MSW and DOM stubs | Testing | T-004 | M | 1.5 | Sample component test passes |

### Phase 3: Authentication and Authorization

| Task ID | Module | Task Description | Layer | Dependency | Pri | Est | Acceptance Criteria |
|---|---|---|---|---|---|---|---|
| T-023 | AUTH | User model with unique email | Database | T-011 | M | 1 | Duplicate insert fails |
| T-024 | AUTH | Refresh token model with TTL index | Database | T-011 | M | 1 | Indexes declared |
| T-025 | AUTH | Auth schemas in shared package | Backend | T-012 | M | 0.5 | `role` rejected |
| T-026 | AUTH | Argon2id helper and unit test | Security | T-023 | M | 1 | Right password verifies; wrong fails |
| T-027 | AUTH | Registration API | Backend | T-013, T-014, T-025, T-026 | M | 1.5 | 201 student; duplicate 409 |
| T-028 | AUTH | JWT helper and refresh cookie helper | Security | T-008, T-024 | M | 2 | Tampered or expired token rejected |
| T-029 | AUTH | Login API | Backend | T-027, T-028 | M | 1.5 | Same 401 for both failures |
| T-030 | AUTH | Refresh rotation, reuse revocation, Origin check | Security | T-029 | M | 3 | Reused token revokes family |
| T-031 | AUTH | `requireAuth`, `requireRole`, role routers | Security | T-028 | M | 1.5 | 401 and 403 correct |
| T-032 | AUTH | Logout and `me` APIs | Backend | T-030, T-031 | S | 1 | Refresh fails after logout |
| T-033 | AUTH | Auth rate limits | Security | T-017, T-029 | M | 0.5 | 11th login attempt gets 429 |
| T-034 | AUTH | Admin seed and `db:indexes` script | Database | T-023, T-026 | M | 1 | Re-run creates no duplicate |
| T-035 | AUTH | `AuthProvider`, refresh-and-retry with `navigator.locks` | Frontend | T-020, T-030 | M | 3 | Reload keeps session; one retry only |
| T-036 | AUTH | Register and login pages | Frontend | T-021, T-025, T-035 | M | 2.5 | Field and server errors shown |
| T-037 | AUTH | Route guards, role navigation, 403 page, logout button | Frontend | T-032, T-035 | M | 2 | Student cannot open admin pages |
| T-038 | AUTH | Auth and role API tests | Testing | T-019, T-032, T-033, T-034 | M | 3 | TC-AUTH-01 to 12 pass |
| T-039 | AUTH | Auth UI tests | Testing | T-022, T-036, T-037 | M | 1.5 | TC-AUTH-13 to 15 pass |

### Phase 4: Core Modules

| Task ID | Module | Task Description | Layer | Dependency | Pri | Est | Acceptance Criteria |
|---|---|---|---|---|---|---|---|
| T-040 | CRS | Course model and shared schemas | Database | T-012, T-023 | M | 1 | Enum and index declared |
| T-041 | CRS | Admin create, list, detail, update APIs | Backend | T-031, T-040 | M | 3 | Status changes through update |
| T-042 | CRS | Soft delete API | Backend | T-041 | M | 0.5 | Deleted course absent from lists |
| T-043 | CRS | Upload middleware with sharp; static `/uploads` | Security | T-014, T-031 | M | 2.5 | Renamed text file rejected |
| T-044 | CRS | Thumbnail endpoint with old file cleanup | Backend | T-041, T-043 | M | 1 | Replace leaves one file |
| T-045 | CRS | Admin course list with status switch and delete dialog | Frontend | T-037, T-041, T-042 | M | 3 | Loading, empty, error, success present |
| T-046 | CRS | Course create and edit form with thumbnail | Frontend | T-044, T-045 | M | 3 | Preview and errors work |
| T-047 | CRS | Course API tests | Testing | T-019, T-042, T-044 | M | 2.5 | TC-CRS-01 to 06, 08, 09 pass |
| T-048 | CRS | Course UI tests | Testing | T-022, T-046 | S | 1 | Form validation covered |
| T-049 | STU | Enrollment model with unique pair index | Database | T-040 | M | 0.5 | Duplicate insert fails |
| T-050 | STU | Student catalogue and detail APIs | Backend | T-031, T-049 | M | 2 | Disabled and deleted hidden |
| T-051 | STU | Enroll API | Backend | T-050 | M | 1 | 201 then 409 |
| T-052 | STU | My courses API (without progress) | Backend | T-051 | M | 1 | Only own courses |
| T-053 | STU | Catalogue and detail pages with enroll | Frontend | T-037, T-051 | M | 3 | Badge updates after enroll |
| T-054 | STU | My courses page | Frontend | T-052, T-053 | M | 1.5 | Empty state links to catalogue |
| T-055 | CRS | Enrolled students API | Backend | T-041, T-049 | M | 1 | Name, email, date only |
| T-056 | CRS | Course detail with enrolled students table | Frontend | T-046, T-055 | M | 1.5 | Paginated; empty state |
| T-057 | STU | Enrollment and student list tests | Testing | T-019, T-052, T-055 | M | 2 | TC-STU-01 to 06, TC-CRS-07, 10 pass |
| T-058 | TST | Test model with embedded questions and validators | Database | T-040 | M | 1.5 | Two correct options fail |
| T-059 | TST | Test and question schemas | Backend | T-012 | M | 1 | Limits enforced |
| T-060 | TST | Test create, list, detail, update, delete APIs | Backend | T-031, T-058, T-059 | M | 3 | Deleted course refused |
| T-061 | TST | Save questions API with lock filter and 1 MB route parser | Backend | T-060 | M | 2 | 409 when `hasAttempts` |
| T-062 | TST | Activation rule | Backend | T-061 | M | 1 | Incomplete test gives 409 |
| T-063 | TST | Test list and create or edit form | Frontend | T-045, T-060 | M | 3 | Duration validated |
| T-064 | TST | Question builder | Frontend | T-061, T-063 | M | 5 | Exactly one correct enforced |
| T-065 | TST | Activate, deactivate, delete UI and locked notice | Frontend | T-062, T-064 | M | 1.5 | Server errors shown |
| T-066 | TST | Test authoring tests | Testing | T-019, T-062 | M | 2.5 | TC-TST-01 to 07 pass |
| T-067 | ATT | Attempt model with unique pair index | Database | T-058 | M | 0.5 | Duplicate insert fails |
| T-068 | ATT | Scoring and deadline pure functions with unit tests | Backend | T-058 | M | 2 | Boundaries covered |
| T-069 | ATT | Available tests and test summary APIs | Backend | T-049, T-062, T-067 | M | 2.5 | Enrolled, active tests plus in-progress attempts; summary has no questions |
| T-070 | ATT | Start and resume API with transaction and answer-free serializer | Security | T-068, T-069 | M | 3.5 | No `isCorrect` in the body; resume works after deactivate, disable or delete |
| T-071 | ATT | Submit API with atomic update | Backend | T-070 | M | 2.5 | One of two parallel submits succeeds |
| T-072 | ATT | `expireOverdue()` function | Backend | T-067, T-068 | M | 1 | Overdue becomes expired, score 0 |
| T-073 | ATT | History and result APIs with ownership filter | Backend | T-071, T-072 | M | 2 | Other student gets 404 |
| T-074 | ATT | Available tests page and start dialog | Frontend | T-053, T-069 | M | 2 | Start, Resume, Completed correct |
| T-075 | ATT | Attempt page: answers, countdown, auto-submit, leave warning | Frontend | T-071, T-074 | M | 5.5 | Direct open shows test summary before start; submits at zero |
| T-076 | ATT | Result page | Frontend | T-073, T-075 | M | 2 | Score and review shown |
| T-077 | ATT | History page | Frontend | T-073, T-076 | M | 1.5 | Rows open results |
| T-078 | ATT | Attempt API tests: access, leakage, concurrency, expiry, edit lock | Testing | T-019, T-073 | M | 4 | TC-ATT-01 to 12, 15, 16, TC-TST-08 pass |
| T-079 | ATT | Attempt UI tests with fake timers | Testing | T-022, T-075 | M | 2 | TC-ATT-13, 14 pass |

### Phase 5: Dependent Modules

| Task ID | Module | Task Description | Layer | Dependency | Pri | Est | Acceptance Criteria |
|---|---|---|---|---|---|---|---|
| T-080 | STU | Progress function with unit tests | Backend | T-067 | M | 1 | Zero tests handled |
| T-081 | STU | Add progress to my courses and detail (API and UI) | Integration | T-054, T-072, T-080 | M | 2 | Updates after submit |
| T-082 | STU | Student dashboard API | Backend | T-073, T-081 | M | 1.5 | Own data only |
| T-083 | STU | Student dashboard page | Frontend | T-082 | M | 2.5 | New student sees empty state |
| T-084 | DASH | Admin statistics API | Backend | T-049, T-067, T-072 | M | 2 | Totals match seeded data |
| T-085 | DASH | Admin dashboard page | Frontend | T-037, T-084 | M | 2.5 | Four cards, two tables |
| T-086 | DASH | Progress and dashboard tests | Testing | T-083, T-085 | M | 2 | TC-STU-07 to 09, TC-DASH-01 to 05 pass |

### Phase 6: Integration

| Task ID | Module | Task Description | Layer | Dependency | Pri | Est | Acceptance Criteria |
|---|---|---|---|---|---|---|---|
| T-087 | PLT | Role matrix test over every endpoint | Security | T-086 | M | 2 | Each route tested with no token, student, admin |
| T-088 | PLT | Disable and delete effects across modules | Integration | T-086 | M | 2 | TC-INT-02 and 03 pass |
| T-089 | PLT | End-to-end journeys with Playwright | Testing | T-086 | S | 4 | TC-INT-01 passes |
| T-090 | PLT | Review every screen for loading, empty, error, success states | Integration | T-086 | M | 2 | Checklist complete; TC-PLT-01 passes |

### Phase 7: Testing and Quality

| Task ID | Module | Task Description | Layer | Dependency | Pri | Est | Acceptance Criteria |
|---|---|---|---|---|---|---|---|
| T-091 | PLT | Close coverage gaps | Testing | T-087, T-088 | S | 3 | 80% lines on API modules |
| T-092 | PLT | Security verification: headers, logs, secrets scan, audit, injection | Security | T-087 | M | 3 | TC-PLT-03 to 05, 07 pass |
| T-093 | PLT | Responsive, keyboard and contrast check | Testing | T-090 | M | 2 | No blocking issue at 360, 768, 1280 px; TC-PLT-02 passes |
| T-094 | PLT | Query check with `explain()` on larger seed data | Testing | T-086 | S | 1.5 | TC-PLT-06 passes |
| T-095 | PLT | Fix defects and re-run the suite | Integration | T-089, T-091, T-092, T-093, T-094 | M | 8 | All Must tests pass |

### Phase 8: Documentation and Deployment

| Task ID | Module | Task Description | Layer | Dependency | Pri | Est | Acceptance Criteria |
|---|---|---|---|---|---|---|---|
| T-096 | PLT | API documentation (OpenAPI and Scalar) | Documentation | T-086 | S | 3 | Every endpoint listed |
| T-097 | PLT | README: setup, environment, run, test | Documentation | T-095 | M | 2 | A clean clone runs by following it |
| T-098 | PLT | Database documentation | Documentation | T-086 | S | 1 | Collections and indexes described |
| T-099 | PLT | Dockerfile and SPA serving with fallback (`/{*splat}`) | DevOps | T-095 | M | 2 | Deep link reload works in the image |
| T-100 | PLT | Atlas cluster, database user, access list | DevOps | T-001 | M | 1 | Least privilege; TLS |
| T-101 | PLT | Railway service, volume, variables, pre-deploy indexes, admin seed | DevOps | T-099, T-100 | M | 2.5 | Site reachable over HTTPS |
| T-102 | PLT | Backups and one restore test | DevOps | T-101 | S | 1 | Restore verified |
| T-103 | PLT | Production verification of both journeys | Testing | T-101 | M | 1 | Secure cookie set; uploads survive redeploy |
| T-104 | PLT | Test results report, AI usage document, handover | Documentation | T-097, T-103 | M | 2 | Delivered |

---

## 12. Testing Strategy and Acceptance Criteria

Levels and tools are in blueprint section 11.1. Type: P positive, N negative, B boundary, V validation, A authorization, I integration. A requirement is accepted when all its test cases pass and its screen shows loading, empty, error and success states.

| Test ID | Requirement | Type | Scenario | Expected outcome |
|---|---|---|---|---|
| TC-PLT-01 | PLT-002, 003 | V, N | Submit invalid form; API returns an error | Field errors; retry offered |
| TC-PLT-02 | PLT-001 | B | Every page at 360 px | Usable layout |
| TC-PLT-03 | PLT-004 | N, V | `{ "$ne": null }` as email; unknown field; bad ID | 400 each |
| TC-PLT-04 | PLT-005 | N | Forced server error; malformed JSON | Generic 500; 400; no stack |
| TC-PLT-05 | PLT-006 | N | Start without `JWT_ACCESS_SECRET`; scan git history | Startup stops; no secrets |
| TC-PLT-06 | PLT-007 | I | Run `db:indexes`; `explain()` list queries | Indexes exist and are used |
| TC-PLT-07 | PLT-004 | B | Oversized body; `<script>` in a title | 413; text shown literally |
| TC-AUTH-01 | AUTH-001 | P | Register a valid student | 201, role student |
| TC-AUTH-02 | AUTH-001 | N | Same email in different letter case | 409 |
| TC-AUTH-03 | AUTH-001 | B, V | Password of 7, 8, 128, 129; send `role: admin` | 400, 201, 201, 400; 400 |
| TC-AUTH-04 | AUTH-002 | P | Correct login | Token returned; cookie flags correct |
| TC-AUTH-05 | AUTH-002 | N | Wrong password; unknown email | Identical 401 |
| TC-AUTH-06 | AUTH-002 | B | Exceed the login limit | 429 |
| TC-AUTH-07 | AUTH-003 | P, N | Refresh; reuse old token; wrong Origin | 200; 401 and family revoked; 403 |
| TC-AUTH-08 | AUTH-004 | P | Logout then refresh | 204 then 401 |
| TC-AUTH-09 | AUTH-005 | I | Inspect stored user and responses | Argon2id hash stored, never returned |
| TC-AUTH-10 | AUTH-006 | I | Run the seed twice | One admin |
| TC-AUTH-11 | AUTH-007 | A | No, expired, tampered token | 401 |
| TC-AUTH-12 | AUTH-007 | A | Student calls admin API; admin calls student API | 403 |
| TC-AUTH-13 | AUTH-008 | A | Student opens admin URL; visitor opens dashboard | 403 page; login page |
| TC-AUTH-14 | AUTH-009 | N | Access token expires during use | Silent refresh, one retry |
| TC-AUTH-15 | AUTH-009 | N | Refresh fails | Session cleared, login page, no loop |
| TC-CRS-01 | CRS-001 | P | Create course | 201, appears in list |
| TC-CRS-02 | CRS-001 | V, B | Title of 2, 3, 120, 121; bad status | 400, ok, ok, 400; 400 |
| TC-CRS-03 | CRS-002 | P | Upload and replace image | WebP stored; old file removed |
| TC-CRS-04 | CRS-002 | N, B | Text renamed `.jpg`; SVG; over 2 MB | 400, 400, 413 |
| TC-CRS-05 | CRS-003 | P, B | List with 0, 1 and more than one page | Empty state; correct paging |
| TC-CRS-06 | CRS-004 | P, N | Edit; edit unknown ID | Updated; 404 |
| TC-CRS-07 | CRS-005 | I | Disable, then browse and enroll as student | Hidden; enrollment refused |
| TC-CRS-08 | CRS-006 | P, N | Delete; delete again | 204; 404 |
| TC-CRS-09 | CRS-001, 004, 006 | A | Student calls create, update, delete | 403 |
| TC-CRS-10 | CRS-007 | P, A | Student list with and without students; student calls it | Correct list; empty; 403 |
| TC-STU-01 | STU-001 | P | Catalogue with enabled, disabled, deleted | Only enabled |
| TC-STU-02 | STU-002 | P, N | Detail of enabled; disabled and not enrolled | 200; 404 |
| TC-STU-03 | STU-003 | P | Enroll | 201 |
| TC-STU-04 | STU-003 | N, B | Enroll twice, also in parallel | One record; 409 |
| TC-STU-05 | STU-003 | N, A | Enroll in disabled course; admin enrolls | 404; 403 |
| TC-STU-06 | STU-004 | P, A | Two students list courses | Each sees only own |
| TC-STU-07 | STU-005 | B | 0 tests; 1 of 2 done; all done | "No tests yet"; 50%; 100% |
| TC-STU-08 | STU-005 | I | Deactivate an unattempted test | Removed from total |
| TC-STU-09 | STU-006 | P | New and active student dashboard | Empty state; correct numbers |
| TC-TST-01 | TST-001 | P, N | Create; create for deleted course | 201; 404 |
| TC-TST-02 | TST-002 | P | List, edit, delete | Works; deleted hidden |
| TC-TST-03 | TST-003 | P, B | Save 1 and 100 long questions; 101 | Saved; 400 |
| TC-TST-04 | TST-004 | B | 1, 2, 6, 7 options | 400, ok, ok, 400 |
| TC-TST-05 | TST-005 | V | Zero or two correct options | 400 |
| TC-TST-06 | TST-006 | B | Duration 0, 1, 300, 301, 1.5 | 400, ok, ok, 400, 400 |
| TC-TST-07 | TST-007 | P, N | Activate a complete and an empty test | Active; 409 |
| TC-TST-08 | TST-003, 006 | I | Edit questions or duration after an attempt | 409 |
| TC-ATT-01 | ATT-001 | P, A | Enrolled and not enrolled students | Listed only for enrolled |
| TC-ATT-02 | ATT-002 | P | Start; start again | Same attempt and deadline |
| TC-ATT-03 | ATT-002 | A, N | Not enrolled; inactive test; disabled course | 403; 404; 404 |
| TC-ATT-04 | ATT-002 | A | Inspect all student responses before submit | No `isCorrect` or correct ID |
| TC-ATT-05 | ATT-004 | P | Submit full and partial answers | Scored correctly |
| TC-ATT-06 | ATT-004 | N | Submit twice and in parallel; start afterwards | One success; 409 |
| TC-ATT-07 | ATT-004 | V | Foreign option; repeated question | 400; attempt stays open |
| TC-ATT-08 | ATT-004 | A | Submit another student's attempt | 404 |
| TC-ATT-09 | ATT-005 | B, V | All right, all wrong, none; send `score` | Full, 0, 0; 400 |
| TC-ATT-10 | ATT-005, 006 | A | Read another student's result | 404 |
| TC-ATT-11 | ATT-006 | I | Delete test, open history | Result still shown |
| TC-ATT-12 | ATT-007 | B | Submit at deadline +29 s and +31 s | Accepted; 409 and expired |
| TC-ATT-13 | ATT-003 | P | Change selection; try to leave | Latest kept; warning |
| TC-ATT-14 | ATT-007 | I | Countdown reaches zero | One auto-submit |
| TC-ATT-15 | ATT-001, 002 | I | Start, then deactivate or delete the test, or disable or delete the course; list and resume. Try a new start as another student | Listed; same attempt resumes and submits; new start 404 |
| TC-ATT-16 | ATT-001 | P, A | Test summary before start, in progress, finished; not enrolled | Correct status; no questions; 403 |
| TC-DASH-01 | DASH-001, 002 | P, B | Empty and seeded database | Zeros; exact counts |
| TC-DASH-02 | DASH-003, 004 | I | Delete a test; add attempts | Deleted excluded; attempts counted |
| TC-DASH-03 | DASH-005, 006 | B | Seven enrollments and submissions | Latest 5, newest first |
| TC-DASH-04 | DASH-001 to 006 | A | Student calls stats | 403 |
| TC-DASH-05 | DASH-007 | P | Loading, error, small screen | States and layout correct |
| TC-INT-01 | All | I | Admin creates course and test; student registers, enrolls, submits; admin sees it | Whole flow passes |
| TC-INT-02 | CRS-005 | I | Disable a course during use | Behaves as A8 and A19 |
| TC-INT-03 | CRS-006 | I | Delete a course with history | History kept; course gone |

Other testing: security (T-092), responsive and accessibility (T-093), performance (T-094; no numeric target exists).

---

## 13. Requirement Traceability Matrix

Status: **Not started**, or **Confirm** (buildable on an assumption that needs approval).

| Original ID | Module | Feature | Security Control | Implementation Task IDs | Test Case IDs | Status |
|---|---|---|---|---|---|---|
| FR-A1 | AUTH | AUTH-001, 002 | SEC-02, 09, 14, 15 | T-025, T-027, T-029, T-033, T-036 | TC-AUTH-01 to 06 | Not started |
| FR-A2 | AUTH | AUTH-006 | SEC-07, 08 | T-023, T-034 | TC-AUTH-10, 12 | Confirm (A1) |
| FR-A3 | AUTH | AUTH-002, 003, 004 | SEC-03, 04 | T-024, T-028, T-030, T-032, T-035 | TC-AUTH-04, 07, 08 | Not started |
| FR-A4 | AUTH | AUTH-005 | SEC-01, 19 | T-026 | TC-AUTH-09 | Not started |
| FR-A5 | AUTH | AUTH-007, 008 | SEC-06, 07 | T-031, T-037, T-038 | TC-AUTH-11 to 13 | Not started |
| FR-A6 | AUTH | AUTH-009 | SEC-17 | T-014, T-035, T-039 | TC-AUTH-14, 15 | Not started |
| FR-B1 | CRS | CRS-001 | SEC-07, 08, 10 | T-040, T-041, T-046 | TC-CRS-01, 02 | Not started |
| FR-B2 | CRS | CRS-004 | SEC-07, 08 | T-041, T-046 | TC-CRS-06, 09 | Not started |
| FR-B3 | CRS | CRS-006 | SEC-07, 22 | T-042, T-045, T-088 | TC-CRS-08, TC-INT-03 | Confirm (A7) |
| FR-B4 | CRS | CRS-001, 002 | SEC-13, 16 | T-040, T-043, T-044, T-046, T-048 | TC-CRS-02 to 04 | Not started |
| FR-B5 | CRS | CRS-003 | SEC-07 | T-041, T-045, T-047 | TC-CRS-05 | Not started |
| FR-B6 | CRS | CRS-005 | SEC-07 | T-041, T-045, T-057, T-088 | TC-CRS-07, TC-INT-02 | Confirm (A8) |
| FR-B7 | CRS | CRS-007 | SEC-07, 12 | T-055, T-056, T-057 | TC-CRS-10 | Not started |
| FR-C1 | STU | STU-001 | SEC-07 | T-050, T-053 | TC-STU-01 | Not started |
| FR-C2 | STU | STU-002 | SEC-12 | T-050, T-053 | TC-STU-02 | Not started |
| FR-C3 | STU | STU-003 | SEC-12, 22 | T-049, T-051, T-053, T-057 | TC-STU-03 to 05 | Not started |
| FR-C4 | STU | STU-004 | SEC-12 | T-052, T-054 | TC-STU-06 | Not started |
| FR-C5 | STU | STU-005 | SEC-12 | T-080, T-081, T-086 | TC-STU-07, 08 | Confirm (A3) |
| FR-C6 | STU | STU-006 | SEC-07, 12 | T-082, T-083 | TC-STU-09 | Not started |
| FR-D1 | TST | TST-001, 002 | SEC-07, 22 | T-058, T-060, T-063, T-065, T-066 | TC-TST-01, 02 | Confirm (A13) |
| FR-D2 | TST | TST-003 | SEC-10, 11 | T-059, T-061, T-064 | TC-TST-03, 08 | Not started |
| FR-D3 | TST | TST-004 | SEC-10 | T-058, T-064 | TC-TST-04 | Not started |
| FR-D4 | TST | TST-005 | SEC-21 | T-058, T-064 | TC-TST-05 | Confirm (A2) |
| FR-D5 | TST, ATT | TST-006, ATT-007 | SEC-24 | T-063, T-068, T-072, T-075 | TC-TST-06, TC-ATT-12, 14 | Confirm (A5) |
| FR-D6 | TST | TST-007 | SEC-07 | T-062, T-065 | TC-TST-07 | Not started |
| FR-D7 | ATT | ATT-001 | SEC-23 | T-069, T-074 | TC-ATT-01, 16 | Not started |
| FR-D8 | ATT | ATT-002 | SEC-21, 23 | T-070, T-075 | TC-ATT-02, 03, 15 | Not started |
| FR-D9 | ATT | ATT-003 | SEC-21 | T-075, T-079 | TC-ATT-13 | Confirm (A22) |
| FR-D10 | ATT | ATT-004 | SEC-10, 12, 24 | T-071, T-075 | TC-ATT-05 to 08 | Not started |
| FR-D11 | ATT | ATT-005 | SEC-24 | T-068, T-071, T-076 | TC-ATT-09, 10 | Confirm (A4) |
| FR-D12 | ATT | ATT-006 | SEC-12 | T-073, T-077 | TC-ATT-10, 11 | Not started |
| BR-1 | ATT | ATT-004 | SEC-22, 24 | T-067, T-071, T-078 | TC-ATT-06 | Not started |
| BR-2 | ATT | ATT-002 | SEC-21 | T-070, T-078 | TC-ATT-04 | Not started |
| BR-3 | ATT | ATT-005 | SEC-24 | T-068, T-071 | TC-ATT-09 | Not started |
| BR-4 | ATT | ATT-001, 002 | SEC-23 | T-069, T-070, T-078 | TC-ATT-01, 03 | Not started |
| FR-E1 | DASH | DASH-001 | SEC-07 | T-084, T-085 | TC-DASH-01, 04 | Not started |
| FR-E2 | DASH | DASH-002 | SEC-07 | T-084, T-085 | TC-DASH-01, 04 | Not started |
| FR-E3 | DASH | DASH-003 | SEC-07 | T-084, T-085 | TC-DASH-02 | Not started |
| FR-E4 | DASH | DASH-004 | SEC-07 | T-084, T-085 | TC-DASH-02 | Confirm (A23) |
| FR-E5 | DASH | DASH-005 | SEC-12 | T-084, T-085 | TC-DASH-03 | Confirm (A15) |
| FR-E6 | DASH | DASH-006 | SEC-12 | T-084, T-085 | TC-DASH-03 | Confirm (A15) |
| FR-E7 | DASH | DASH-007 | SEC-07 | T-085, T-086 | TC-DASH-05 | Not started |
| TR-F1 | PLT | PLT-001 | SEC-16 | T-004 | TC-INT-01 | Not started |
| TR-F2 | PLT | PLT-001 | none | T-021, T-093 | TC-PLT-02 | Not started |
| TR-F3 | PLT | PLT-001 | none | T-021 | TC-PLT-02 | Not started |
| TR-F4 | PLT | PLT-002 | SEC-10 | T-012, T-022, T-036, T-046 | TC-PLT-01 | Not started |
| TR-F5 | PLT | PLT-003 | SEC-03 | T-020, T-035 | TC-PLT-01, TC-INT-01 | Not started |
| TR-F6 | PLT | PLT-003 | SEC-17 | T-021, T-090 | TC-PLT-01, TC-DASH-05 | Not started |
| TR-B1 | PLT | PLT-007 | SEC-18 | T-005, T-015, T-018 | TC-INT-01 | Not started |
| TR-B2 | AUTH | AUTH-007 | SEC-03, 06 | T-028, T-031 | TC-AUTH-11 | Not started |
| TR-B3 | AUTH | AUTH-007 | SEC-07 | T-031, T-087 | TC-AUTH-12 | Not started |
| TR-B4 | PLT | PLT-004 | SEC-10, 11 | T-013, T-017 | TC-PLT-03, 07 | Not started |
| TR-B5 | PLT | PLT-005 | SEC-17 | T-014 | TC-PLT-04 | Not started |
| TR-B6 | PLT | PLT-004, 005 | SEC-14, 18, 26 | T-003, T-009, T-017, T-092 | TC-PLT-04, 07, TC-AUTH-06 | Not started |
| TR-D1 | PLT | PLT-007 | SEC-22, 25 | T-011, T-023, T-040, T-049, T-058, T-067, T-098 | TC-PLT-06 | Not started |
| TR-D2 | PLT | PLT-004, 007 | SEC-10 | T-013, T-058 | TC-PLT-03, TC-TST-05 | Not started |
| TR-D3 | PLT | PLT-007 | SEC-09, 22 | T-023, T-034, T-049, T-067 | TC-AUTH-02, TC-STU-04, TC-ATT-06 | Not started |
| TR-D4 | PLT | PLT-007 | SEC-22 | T-006, T-042, T-061, T-071, T-088 | TC-TST-08, TC-INT-03 | Not started |
| TR-D5 | PLT | PLT-007 | none | T-015, T-094 | TC-PLT-06 | Not started |
| SR-1 | AUTH | AUTH-005 | SEC-01 | T-026 | TC-AUTH-09 | Not started |
| SR-2 | PLT | PLT-004 | SEC-10, 16 | T-013, T-092 | TC-PLT-03, 07 | Not started |
| SR-3 | AUTH | AUTH-007 | SEC-06 | T-031, T-087 | TC-AUTH-11 | Not started |
| SR-4 | AUTH | AUTH-007, 008 | SEC-07 | T-031, T-037 | TC-AUTH-12, 13 | Not started |
| SR-5 | AUTH | AUTH-007 | SEC-07 | T-087 | TC-AUTH-12, TC-DASH-04 | Not started |
| SR-6 | ATT | ATT-002 | SEC-21 | T-070, T-078 | TC-ATT-04 | Not started |
| SR-7 | STU, ATT | STU-004, ATT-005 | SEC-12, 23, 25 | T-052, T-073, T-078, T-100 | TC-ATT-08, 10, TC-STU-06 | Not started |
| SR-8 | PLT | PLT-006 | SEC-19, 20 | T-001, T-008, T-016, T-101 | TC-PLT-05 | Not started |
| SR-9 | AUTH | AUTH-003, 004 | SEC-03, 04, 05 | T-028, T-030, T-035 | TC-AUTH-07, 08 | Not started |
| NF-1 | PLT | Process documentation | none | T-010, T-104 | Review of `docs/ai-usage.md` | Not started |
| NF-2 | PLT | All | none | T-019, T-089, T-095, T-103, T-104 | TC-INT-01 | Not started |

Supporting tasks not tied to one requirement: T-002, T-007 (tooling), T-091 (coverage), T-096, T-097, T-099, T-102 (documents and deployment).

No original requirement is unmapped. FR-C5 is the one too unclear to be sure the planned build matches the intent.

---

## 14. Execution Roadmap

### 14.1 Phases and milestones

Hours are estimates for one developer who knows the stack and uses AI tools. They are not measured. A day is 6 focused hours.

| Phase | Tasks | Hours | Deliverable | Completion criteria | Milestone |
|---|---|---|---|---|---|
| 1 Initialization | T-001 to T-010 | 12 | Running skeleton | Web, API, database start; CI green | M1, day 2 |
| 2 Foundation | T-011 to T-022 | 20.5 | Shared core | Errors, validation, test harnesses work | M2, day 6 |
| 3 Authentication | T-023 to T-039 | 27.5 | Login and roles | TC-AUTH pass | M3, day 10 |
| 4 Core modules | T-040 to T-079 | 82.5 | Courses, enrollment, tests, attempts | TC-CRS, TC-STU-01 to 06, TC-TST, TC-ATT pass | M4, day 24 |
| 5 Dependent modules | T-080 to T-086 | 13.5 | Progress and dashboards | Feature complete | M5, day 26 |
| 6 Integration | T-087 to T-090 | 10 | Verified flows | TC-INT pass | None |
| 7 Quality | T-091 to T-095 | 17.5 | Release candidate | All Must tests pass | M6, day 31 |
| 8 Documentation and deployment | T-096 to T-104 | 15.5 | Live application and documents | Production verified | M7, day 34 |
| **Total** | 104 tasks | **199** | | | **about 34 working days** |

Phase 4 by module: courses 20 h (including enrolled students), enrollment 11 h, test authoring 20.5 h, test taking 31 h.

### 14.2 Critical path

The longest dependency chain, computed from the task table, is 53.5 hours:

T-001 → T-002 → T-003 → T-005 → T-008 → T-011 → T-024 → T-028 → T-031 → T-060 → T-061 → T-062 → T-069 → T-070 → T-071 → T-073 → T-082 → T-083 → T-086 → T-087 → T-091 → T-095 → T-099 → T-101 → T-103 → T-104

In words: setup → database → tokens and guards → test authoring → start and submit → results → dashboards → quality → deployment. A delay on this chain delays delivery even with more developers. One developer working alone must do all 199 hours.

### 14.3 Parallel work (two developers)

| After | Developer A | Developer B |
|---|---|---|
| T-003 | API foundation (T-005 to T-019) | Web foundation (T-004, T-020 to T-022) |
| Authentication done | Courses, then enrollment | Test authoring, once T-040 exists |
| Attempt API contract agreed | Attempt backend | Attempt and dashboard screens against MSW |
| Feature complete | Security and role tests | UI states, responsive check, documents |

T-100 can start any time.

### 14.4 High-risk modules and bottlenecks

| Item | Risk | Mitigation |
|---|---|---|
| ATT | Concurrency, deadline, answer leakage | Pure functions and API tests first |
| Auth refresh | Rotation and multi-tab errors | Test reuse and parallel refresh early |
| Question builder | Largest form | Schema validation first |
| STU-005 | May need rebuilding | Confirm A3 before Phase 5 |
| MongoDB transactions | Replica set needed locally and in CI | Prove in T-006 |
| Deployment | Volume permissions, Atlas access list | Trial deploy after Phase 3 |
| Bottlenecks | T-031 (all APIs wait), T-021 (all screens wait), T-058 (tests and attempts wait) | Finish these early |

### 14.5 Final delivery checkpoints

1. All Must tasks and test cases complete.
2. Role matrix and answer-leakage tests pass.
3. A clean clone runs from the README.
4. Production journeys verified.
5. Test report and AI usage document delivered.

### 14.6 If the 48-hour limit applies

The extended brief gives 48 hours. The 199-hour estimate does not fit. 48 elapsed hours leave perhaps 24 to 30 working hours. Faster AI code generation shortens typing, not review and testing. Treat the full plan as not achievable in that window.

If the limit applies, keep every functional, business and security requirement and reduce the rest:

| Keep | Reduce or drop |
|---|---|
| All FR, BR and SR items | CI (T-009), Playwright (T-089), coverage target (T-091), `explain()` check (T-094) |
| API tests for the brief's test scenarios | Most UI tests |
| README, API documentation, test report, AI usage document | Docker, backups, deployment if not asked |
| Access and refresh token session | Reuse detection and multi-tab locking |
| Basic screens | Unsaved-change warning, question reordering, pagination controls beyond main tables |

These cuts alone do not close the gap between 199 and 30 hours. The estimate must also be tested against real speed after Phase 2, and the recipient told early what will be incomplete. Suggested split of 28 hours as a time box: setup and foundation 4, authentication 4, courses and enrollment 5, tests and attempts 8, dashboards 2, testing 3, documentation 2.

---

## 15.Assumptions


| ID | Assumption |
|---|---|
| A13 | "Manage tests" means list, view, edit and soft delete |
| A14 | "Available" means enabled and not deleted; tests must also be active and in an enrolled course |
| A15 | "Recent" means the latest 5 |
| A16 | New courses start disabled |
| A17 | Course titles may repeat |
| A18 | Thumbnail is optional |
| A19 | Deactivating or deleting a test, or disabling or deleting its course, does not stop a running attempt; the student can still list, resume and submit it |
| A20 | Student dashboard shows enrolled count, completed tests, progress, latest 5 results |
| A21 | An active test cannot be saved in an incomplete state |
| A22 | Unanswered questions are allowed and score 0 |
| A23 | "Total attempts" includes in-progress and expired attempts |



