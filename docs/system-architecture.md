# E-Learning Platform: System Architecture and Technical Design Document

Date: 2026-12-04. Status: for review. No application code exists yet.

This document is the technical source of truth for implementation. Where it differs from an earlier document, [section 1.4](#14-conflicts-gaps-and-ambiguities) says so and [section 18](#18-architecture-decision-records) records the decision and whether it still needs approval.

Contents: 1 Context · 2 Principles · 3 High-level architecture · 4 Frontend · 5 Backend · 6 Database · 7 API · 8 Authentication · 9 Modules · 10 Workflows · 11 Files · 12 Security · 13 Errors and logging · 14 Testing · 15 Deployment · 16 Configuration · 17 Non-functional · 18 Decisions · 19 Traceability · 20 Implementation notes · 21 Validation and open points

---

## 1. Project Context

### 1.1 Inputs

| # | Requested input | File used | Present |
|---|---|---|---|
| 1 | Original project requirements | Extended project brief (not published) | Yes |
| 2 | Functional and technical requirements | Project requirements (not published), detailed in [implementation-plan.md](implementation-plan.md) | Yes |
| 3 | Personas and role-permission matrix | [ux-blueprint.md](ux-blueprint.md) sections 1, 2 | Yes |
| 4 | Journeys and user flows | [ux-blueprint.md](ux-blueprint.md) sections 3, 4 | Yes |
| 5 | Sitemap and screen inventory | [ux-blueprint.md](ux-blueprint.md) sections 5, 6 | Yes |
| 6 | Technology Stack and Decision Document | [technical-blueprint.md](technical-blueprint.md) | Yes |

Not supplied, and not assumed to exist: visual design or brand guidelines, an existing codebase, numeric performance or availability targets, a hosting account or budget, a browser support list.

ID prefixes reused from those documents: source requirements `FR-`, `BR-`, `TR-`, `SR-`, `NF-`; features `PLT-`, `AUTH-`, `CRS-`, `STU-`, `TST-`, `ATT-`, `DASH-`; security controls `SEC-`; tests `TC-`; tasks `T-`; screens `SCR-`; flows `F-`; assumptions `A1` to `A23`; gaps `G-`.

### 1.2 Scope

In scope: authentication and two roles, course management, student catalogue, enrollment, progress and dashboard, test authoring, timed test taking with server scoring, history, admin statistics.

Out of scope because no requirement asks for them: lessons or course content, password reset, email verification, profile editing, user management screens, unenroll, certificates, payments, email, search, charts, answer autosave.

### 1.3 Module dependencies

```mermaid
flowchart LR
  PLT["Platform"] --> AUTH["Authentication"] --> CRS["Courses"]
  CRS --> ENR["Enrollment"]
  CRS --> TST["Test authoring"]
  ENR --> ATT["Test taking"]
  TST --> ATT
  ATT --> PROG["Progress and student dashboard"]
  ENR --> PROG
  ATT --> DASH["Admin dashboard"]
  ENR --> DASH
```

### 1.4 Conflicts, gaps and ambiguities

The request for this document states a 48-hour limit, so the extended brief now binds. Its extra deliverables are API documentation, a Postman collection or API test documentation, test results, a README, an AI prompt document, a GitHub repository link, and screenshots or a demo video.

| ID | Finding | Resolution here | Confirm |
|---|---|---|---|
| X-01 | The existing estimate is **199 hours**; 48 elapsed hours give about 24 to 30 working hours | All requirements kept; extras tiered in [14.6](#146-48-hour-priority). The estimate is judgment, not measured | **Yes** |
| X-02 | Approved API client is Bruno; the brief asks for a Postman collection or API testing documentation | Deliver a Postman collection | Yes |
| X-03 | `zod-openapi` and Scalar are optional in the blueprint; API documentation is a deliverable | Make them mandatory | Yes |
| X-04 | Blueprint sections 6 to 8 use `family_id`, `deadline_at`, `refresh_tokens` | Use `familyId`, `deadlineAt`, `refreshTokens` | No |
| X-05 | Blueprint body limit of 100 KB is too small for a 100-question test | 1 MB parser on the save-questions route only | No |
| X-06 | UX gaps G-09 and G-10: responses need lock, completeness and question text | Added to the API contracts | No |
| X-07 | UX flow F-02 expects the user from refresh; the plan names `GET /auth/me` | Refresh returns `accessToken` and `user`; `me` stays | No |
| X-08 | Expiring overdue attempts for all students has no supporting index | Add `{status, deadlineAt}` on `attempts` (ADR-13) | Yes |
| X-09 | Blueprint folders have no `users` module and one `dashboard` module | Add `users/`; `dashboard/` holds a student and an admin service | No |
| X-10 | "Learning progress" is undefined and courses have no lessons (A3) | Progress is finished tests over relevant tests | **Yes** |
| X-11 | Should tests of a soft-deleted course be counted and listed to admins? | Yes unless the test is deleted; flagged `courseDeleted` | Yes |
| X-12 | Should enrollments in deleted courses appear in recent enrollments? | Yes, as history | Yes |

## 2. Architecture Design Principles

| Principle | How it appears |
|---|---|
| Simplicity | One repository, one deployable service, one database |
| Modularity | Feature modules on both sides; a shared package for contracts |
| Separation of concerns | Route, service, model on the server; page, hook, component on the client |
| Secure by design | The server enforces every rule; each router denies by default |
| Reuse | One schema per input, one UI state component, one error envelope |
| Clear contracts | Section 7 |
| Consistent validation and errors | One `validate()`, one error middleware |
| Integrity | Unique indexes, conditional updates, two transactions |
| Scale without overengineering | Stateless API except in-memory rate limits and local uploads, both replaceable |
| Testability and observability | App factory, pure time and score functions, structured logs |
| Explicit RBAC | Role applied once per router |
| Maintainable workflow | Lint, format, tests, short branches |

Not used: microservices, message broker, events, cache, WebSockets, job scheduler, object storage, global state library. No requirement justifies them.

## 3. High-Level System Architecture

### 3.1 Architecture style

| Aspect | Choice | Why it fits |
|---|---|---|
| Application pattern | Modular monolith | Small domain, one developer, shared transactions |
| Frontend | React single-page application, feature folders | Almost every page is behind login; no search engine need |
| Backend | Layered Express app: routes, services, Mongoose models | Rules in one testable place without extra layers |
| Database | MongoDB 8.0: reference data that grows, embed data that is bounded | A test is read with its questions; enrollments and attempts grow |
| Communication | Synchronous REST and JSON over HTTPS, same origin | No real-time requirement; no CORS needed |
| Authentication | Short JWT access token in memory; rotating opaque refresh token in a cookie | Meets the JWT requirement with revocable sessions |
| File storage | Persistent volume on the API host; relative path in the database | One small image per course |
| Deployment | One Node service serving API and SPA; MongoDB Atlas | Fewest moving parts |

Approved stack, unchanged: React 19.3, Vite 8, Mantine 9, TanStack Query 5, React Router 8, `@mantine/form`, Zod 4, native `fetch`; Node 24 LTS, Express 5, Mongoose 9, jose, argon2, multer, sharp, helmet, cookie-parser, express-rate-limit, pino; JavaScript ESM; npm 11 workspaces; Vitest, Supertest, Testing Library, MSW, Playwright. Packages and install commands are in blueprint section 4.

### 3.2 System context

```mermaid
flowchart LR
  VIS["Visitor"]
  STU["Student"]
  ADM["Admin"]
  subgraph SYS["E-Learning Platform"]
    WEB["Frontend SPA in the browser"]
    API["Backend API"]
  end
  DB[("MongoDB Atlas")]
  FS[("File volume for thumbnails")]
  VIS -->|"register, log in"| WEB
  STU -->|"learn and take tests"| WEB
  ADM -->|"manage content, view statistics"| WEB
  WEB -->|"HTTPS JSON /api/v1"| API
  WEB -->|"HTTPS GET /uploads"| API
  API -->|"TLS, MongoDB protocol"| DB
  API -->|"read and write files"| FS
```

External services called by the application: none. Railway, Atlas and GitHub are infrastructure.

Trust boundary: everything in the browser is untrusted. Only the API reads the database or writes files.

### 3.3 Container architecture

```mermaid
flowchart TB
  subgraph BR["Browser"]
    UI["Pages and components"] --> HOOK["Query and mutation hooks"] --> CLI["API client with token refresh"]
  end
  subgraph SVC["Node.js service"]
    STAT["Static SPA and uploads"]
    EDGE["helmet, request log, rate limit, parsers"]
    AUTHZ["Authentication and role guards"]
    VAL["Request validation"]
    ROUTE["Feature routes"]
    BIZ["Services: business rules"]
    DAL["Mongoose models: data access"]
    ERR["Error middleware"]
    EDGE --> AUTHZ --> VAL --> ROUTE --> BIZ --> DAL
    ROUTE -.-> ERR
  end
  SHARED["packages/shared: Zod schemas and constants"]
  DB[("MongoDB 8.0 replica set")]
  VOL[("UPLOAD_DIR volume")]
  CLI -->|"request"| EDGE
  ROUTE -->|"data envelope"| CLI
  ERR -->|"error envelope"| CLI
  UI -->|"GET page and images"| STAT
  DAL --> DB
  BIZ --> VOL
  STAT --> VOL
  SHARED -.-> UI
  SHARED -.-> VAL
```

Supporting infrastructure: structured logs to the platform log stream, a health endpoint, a CI pipeline.

### 3.4 End-to-end request lifecycle

Example: a student submits a test. The numbers match the steps below.

```mermaid
sequenceDiagram
  actor U as Student
  participant F as Frontend
  participant M as Middleware
  participant S as Service
  participant D as MongoDB
  U->>F: 1 Click Submit and confirm
  F->>F: 2 Check payload shape
  F->>M: 3 and 4 POST submit with Bearer token
  M->>M: 5 Verify JWT
  opt Token expired
    M-->>F: 401
    F->>M: Refresh once, then retry once
  end
  M->>M: 6 Require role student
  M->>M: 7 Validate id and body
  alt Invalid input
    M-->>F: 400 with details
    F-->>U: Message, answers kept
  else Valid
    M->>S: 8 submitAttempt
    S->>D: 9 Read own attempt and test
    S->>S: Check deadline and ids, compute score
    S->>D: Update only where status is in_progress
    alt Already submitted or expired
      S-->>F: 409
      F-->>U: Show stored result
    else Updated
      S-->>F: 10 200 with result
      F->>F: 11 Invalidate queries
      F-->>U: Result screen
    end
  end
```

| Step | Success | Failure |
|---|---|---|
| 1 User acts, 2 client validates, 3 request built | Request built from validated state | Field errors; no request |
| 4 Server receives | Passes headers, limiter, parser | 429, 413, 400 `INVALID_JSON` |
| 5 Authentication, 6 authorization | `req.user` set | 401, 403 |
| 7 Validation | `req.valid` set | 400 `VALIDATION_ERROR` |
| 8 Business logic, 9 database | Rules pass; write is atomic | 403, 404, 409 |
| 10 Response, 11 UI update | `{ data }` envelope; cache invalidated | Network or 500: message and retry |

---

## 4. Frontend Architecture

### 4.1 Structure

| Concern | Design |
|---|---|
| Entry point | `src/main.jsx` mounts: Mantine theme, notifications, modals, QueryClient, `AuthProvider`, router |
| Router | `createBrowserRouter`; student and admin areas lazy loaded |
| Public routes | `/login`, `/register`, behind a logged-out-only guard |
| Protected routes | `/student/**`, `/admin/**`, behind `RequireRole` |
| Layouts | `PublicLayout`; `AppLayout` (navigation by role, used for student and admin); `FocusLayout` (attempt) |
| Organisation | Features: `auth`, `courses`, `student`, `tests`, `dashboard` |
| Types | None: JavaScript project. Shapes come from the shared Zod schemas |
| Stores | None: no global store library |

### 4.2 Folder structure

```text
application/client/
├── index.html
├── vite.config.js              # proxy /api and /uploads to :4000
├── postcss.config.cjs
├── package.json
└── src/
    ├── main.jsx
    ├── app/
    │   ├── providers.jsx
    │   ├── router.jsx
    │   ├── guards/             # RequireRole, RedirectIfAuthed
    │   ├── layouts/            # PublicLayout, AppLayout, FocusLayout
    │   └── errors/             # RouteErrorBoundary, ForbiddenPage, NotFoundPage, SessionLoader
    ├── features/
    │   ├── auth/               # api.js, AuthProvider.jsx, pages/ (Login, Register)
    │   ├── courses/            # admin. api.js, pages/ (CourseList, CourseCreate, CourseEdit, CourseDetail),
    │   │                       #   components/ (CourseForm, ImageUpload, EnrolledStudentsTable)
    │   ├── student/            # api.js, pages/ (StudentDashboard, Catalogue, CourseDetail, MyCourses),
    │   │                       #   components/ (CourseCard, EnrollButton)
    │   ├── tests/
    │   │   ├── admin/          # api.js, pages/ (TestList, TestCreate, TestEdit, QuestionBuilder),
    │   │   │                   #   components/ (TestForm, QuestionEditor)
    │   │   └── student/        # api.js, pages/ (AvailableTests, Attempt, Result, History),
    │   │                       #   components/ (CountdownTimer, StartDialog), useCountdown.js
    │   └── dashboard/          # admin. api.js, pages/ (AdminDashboard)
    ├── components/             # DataTable, PageHeader, StateBoundary, StatCard, ProgressBar,
    │                           #   CourseThumbnail, StatusBadge, StatusSwitch, QuestionCard,
    │                           #   AnswerOption, ConfirmDialog, FormErrorBanner, SubmitButton
    ├── hooks/                  # usePageParam, useUnsavedChanges
    ├── lib/                    # apiClient, queryClient, queryKeys, errors, format
    ├── assets/                 # course placeholder image
    └── test/                   # setup, msw handlers, renderWithProviders
```

API service functions are the `api.js` file of each feature. There is no `stores/` or `types/` folder (section 4.1). Schemas live in `packages/shared/src/schemas/`. Component tests sit next to their file as `*.test.jsx`.

Import rules: features may import `components`, `hooks`, `lib` and shared. Those three never import a feature. A feature does not import another feature's internals.

### 4.3 Component architecture

| Kind | Components | Responsibility | Reuse boundary |
|---|---|---|---|
| Layout | `PublicLayout`, `AppLayout`, `FocusLayout`, `PageHeader` | Chrome, navigation, titles | No data fetching |
| Form | `CourseForm`, `TestForm`, `QuestionEditor`, `ImageUpload`, `SubmitButton`, `FormErrorBanner` | Input and validation | Get initial values and `onSubmit`; no API calls inside |
| Data display | `DataTable`, `StatCard`, `CourseCard`, `CourseThumbnail`, `ProgressBar`, `StatusBadge`, `StatusSwitch`, `QuestionCard`, `AnswerOption`, `CountdownTimer` | Render props | No fetching |
| Feedback | `StateBoundary`, notifications, `SessionLoader`, `RouteErrorBoundary` | Loading, empty, error, success | One implementation each |
| Modal and dialog | `ConfirmDialog`, start dialog, submit confirmation | State the consequence; focus Cancel by default | Caller supplies text and action |
| Pages | One per screen `SCR-P01` to `SCR-A09` | Call hooks, compose components | Not reused |

`QuestionCard` has modes `edit`, `answer` and `review`. In `answer` mode it has no correctness prop.

### 4.4 State management

| State | Mechanism | Notes |
|---|---|---|
| Global application state | None beyond authentication | |
| Authentication, user, session (`restoring`, `authed`, `anon`) | React Context in `AuthProvider`; access token in a module variable of `apiClient` | Never in web storage |
| Server data | TanStack Query | The only copy. Not mirrored into context or state, except initial form values |
| Form state | `@mantine/form` | List fields for the question builder |
| Page number, course filter | URL query string | UX-09 |
| Selected answers | State of the attempt page | Not persisted (A5) |
| Countdown | `useCountdown` from `deadlineAt` and server time offset | Recomputed each tick and on tab focus |
| Dialogs, toggles | Local component state | |

Query keys: `['courses', params]`, `['course', id]`, `['myCourses', params]`, `['dashboard','student']`, `['myTests', params]`, `['testSummary', id]`, `['attempts', params]`, `['attempt', id]`, `['admin','courses', params]`, `['admin','course', id]`, `['admin','students', id, params]`, `['admin','tests', params]`, `['admin','test', id]`, `['admin','stats']`.

Proposed defaults: `staleTime` 30 s; no retry on 4xx; one retry of queries on network errors; no automatic mutation retry (except submit, UX-06); no refetch on window focus on the attempt page.

The response of `POST /tests/:id/attempts` is held by the attempt page and not refetched.

### 4.5 API integration

| Topic | Design |
|---|---|
| Client | One function `apiFetch(path, { method, body, query, signal, auth })` |
| Base URL | Constant `/api/v1`. Same origin; Vite proxies in development. No frontend environment variable |
| Request step (interceptor equivalent) | Add `Authorization`; set JSON content type unless `FormData`; `credentials: 'same-origin'` |
| Response step | 204 gives `null`; success returns `{ data, meta }`; otherwise throw `ApiError { status, code, message, details }` |
| Authentication | For protected calls on 401: refresh once, retry once. Login, register, refresh and logout are excluded |
| Token refresh | One shared promise per tab; `navigator.locks.request('elearn-refresh', …)` serialises tabs. Logout takes the same lock |
| Refresh refused | Clear token and cache, status `anon`, `/login` with "Your session ended". A network failure is not a refusal: show Retry (UX-12) |
| Cancellation | Pass the query `signal` to `fetch`. Never abort a submit on navigation |
| States | `StateBoundary` takes `isPending`, `isError`, `isEmpty`, `onRetry` |
| Success feedback | Notification, then invalidate keys |

| Mutation | Invalidate |
|---|---|
| Course create, update, status, delete, thumbnail | `admin courses`, `admin course`, `admin tests`, `admin stats`, `courses`, `course` |
| Enroll | `courses`, `course`, `myCourses`, `myTests`, `dashboard` |
| Test create, update, questions, status, delete | `admin tests`, `admin test`, `admin stats` |
| Start attempt | `myTests`, `testSummary` |
| Submit | `myTests`, `testSummary`, `attempts`, `attempt`, `myCourses`, `course`, `dashboard` |
| Logout or session loss | `queryClient.clear()` |

### 4.6 Validation

| Topic | Design |
|---|---|
| Strategy | One Zod schema per input in `packages/shared`, used by the form through `schemaResolver` and by the API |
| Client validation | On submit; then on change for fields in error |
| Server errors | `details[].path` (for example `questions.2.options.0.text`) mapped with `form.setFieldError` |
| Form-level errors | `FormErrorBanner` |
| Codes with special handling | `EMAIL_TAKEN` marks the email field; `TEST_LOCKED` makes the form read only |
| Files | Type and 2 MB checked before upload; the server check decides |
| Question builder | Mark each invalid question; focus the first error |

### 4.7 Navigation and access control

| Path | Screen | Access |
|---|---|---|
| `/` | redirect | Visitor to `/login`, student to `/student`, admin to `/admin` |
| `/login`, `/register` | SCR-P01, P02 | Public (logged out) |
| `/student` | S01 | Student |
| `/student/courses`, `/student/courses/:courseId` | S02, S03 | Student |
| `/student/my-courses` | S04 | Student |
| `/student/tests`, `/student/tests/:testId/attempt` | S05, S06 | Student |
| `/student/results/:attemptId`, `/student/history` | S07, S08 | Student |
| `/admin` | A01 | Admin |
| `/admin/courses`, `/admin/courses/new`, `/admin/courses/:courseId`, `/admin/courses/:courseId/edit` | A02, A03, A05, A04 | Admin |
| `/admin/tests`, `/admin/tests/new`, `/admin/tests/:testId/edit`, `/admin/tests/:testId/questions` | A06, A07, A08, A09 | Admin |
| `/403` | G01 | Logged in |
| `*` | G02 | Any |

| Situation | Behaviour |
|---|---|
| Restoring session | `SessionLoader` (G03); render nothing protected |
| Visitor opens a protected path | `/login`, path remembered |
| Wrong role | `/403` |
| After login | Remembered path only if it is internal and allowed for the role; else role home |
| API 404 on a record | Not-found view inside the layout |
| API 403 on page load | `/403` |
| API 403 `NOT_ENROLLED` on test start | Stay; "Enroll first" |

Route guards are user experience only. The API repeats every check.

---

## 5. Backend Architecture

### 5.1 Pattern and responsibilities

| Layer | Responsibility | Must not |
|---|---|---|
| Routes | Path, middleware chain, call one service function, shape the response | Hold business rules or query the database |
| Controllers | **Not a separate layer.** The route handler is the controller | |
| Middleware | Cross-cutting: authentication, role, validation, upload, rate limit, errors | Know feature rules |
| Services | Business rules, ownership, enrollment checks, queries, transactions | Read `req` or `res` |
| Repositories | **Not used** (blueprint 9.1). Services call models | |
| Models | Mongoose schemas, indexes, document validators | Call services |
| Validators | Zod schemas in `packages/shared` | Touch the database |
| Serializers | Plain functions that pick response fields, separate for admin, student before submission and student after submission | Pass documents through unfiltered |
| Utilities | Pure functions: `scoring`, `deadline`, `progress`, `pagination` | Perform input or output |
| Configuration | `config/env.js`, the only reader of `process.env` | |
| Error handling | `AppError(status, code, message, details)` and one error middleware | |

Request flow: middleware, then route handler reads `req.user` and `req.valid`, then service, then serializer, then `{ data, meta }`. A service signals failure by throwing `AppError`; Express 5 forwards rejected promises.

### 5.2 Folder structure

```text
application/server/
├── package.json
├── src/
│   ├── server.js               # load env, connect, listen, graceful shutdown
│   ├── app.js                  # createApp(options): middleware and routers
│   ├── config/env.js           # Zod-validated environment
│   ├── db/                     # connect.js, syncIndexes.js, seed.js, migrations/
│   ├── middleware/             # requestId, auth.js (requireAuth, requireRole, originCheck),
│   │                           #   validate.js, upload.js, rateLimit.js, notFound.js, error.js
│   ├── routes/                 # admin.router.js, student.router.js (apply auth once per role)
│   ├── modules/
│   │   ├── auth/               # auth.routes, auth.service, refreshToken.model, cookies
│   │   ├── users/              # user.model, user.serializer
│   │   ├── courses/            # course.model, courses.admin.routes, courses.student.routes,
│   │   │                       #   courses.service, thumbnail.service, course.serializer
│   │   ├── enrollments/        # enrollment.model, enrollments.service
│   │   ├── tests/              # test.model, tests.admin.routes, tests.service, test.serializer
│   │   ├── attempts/           # attempt.model, attempts.routes, attempts.service,
│   │   │                       #   scoring, deadline, attempt.serializer
│   │   └── dashboard/          # student.routes, studentDashboard.service, progress,
│   │                           #   admin.routes, adminStats.service
│   ├── lib/                    # AppError, logger, jwt, password, tokens, pagination, respond
│   └── docs/openapi.js         # built from shared schemas; non-production only
└── test/                       # setup, factories, auth.test, courses.test, tests.test,
                                #   attempts.test, security.test, errors.test

packages/shared/src/
├── schemas/                    # common, auth, course, test, attempt
├── constants.js                # roles, statuses, limits, error codes
└── index.js
```

Repository root: `application/`, `packages/`, `e2e/`, `docs/`, `docker-compose.yml`, `Dockerfile`, `playwright.config.js`, `eslint.config.js`, `.prettierrc`, `.nvmrc`, `.npmrc`, `.env.example`, `.github/workflows/ci.yml`.

Unit tests sit next to the file (`scoring.test.js`). Integration tests sit in `application/server/test/`.

### 5.3 Module responsibilities

#### Authentication (`modules/auth`)

| Item | Design |
|---|---|
| Purpose | Identify users and keep sessions |
| Responsibilities | Register, login, refresh, logout, current user |
| Input | Name, email, password; refresh cookie |
| Output | User, access token, cookie |
| Business rules | Registration creates students only; one generic login error; rotation; reuse revokes the family |
| Dependencies | `users`, `lib/jwt`, `lib/password`, `lib/tokens` |
| Database | Read and insert `users`; insert and update `refreshTokens` (transaction on rotation) |
| Security | SEC-01 to 05, 08, 09, 14, 15 |
| APIs | `/auth/register`, `/auth/login`, `/auth/refresh`, `/auth/logout`, `/auth/me` |

#### Users (`modules/users`)

| Item | Design |
|---|---|
| Purpose | Own the user record |
| Responsibilities | Model, safe serializer, admin seed |
| Input | Data from auth and seed |
| Output | `{ id, name, email, role }` |
| Business rules | Email unique and lowercase; role `admin` only from the seed (A1) |
| Dependencies | `lib/password` |
| Database | `users` |
| Security | `passwordHash` is `select: false` and never serialized |
| APIs | None (no user management requirement) |

#### Courses (`modules/courses`)

| Item | Design |
|---|---|
| Purpose | Maintain and show courses |
| Responsibilities | Admin create, list, view, edit, status, soft delete, thumbnail, roster; student catalogue and detail |
| Input | Course fields, one image, ids, pagination |
| Output | Course objects by audience; student rows |
| Business rules | New course disabled (A16); soft delete (A7); disabled hidden from catalogue (A8) |
| Dependencies | `enrollments` (counts, roster, enrolled flag), `dashboard/progress` |
| Database | `courses`; read `enrollments` |
| Security | SEC-07, 08, 10, 12, 13, 16 |
| APIs | `/admin/courses…`, `/courses`, `/courses/:id` |

#### Enrollments (`modules/enrollments`)

| Item | Design |
|---|---|
| Purpose | Link students to courses |
| Responsibilities | Enroll, my courses, `isEnrolled`, counts, roster query |
| Input | Course id; student id from the token |
| Output | Enrollment; course list with progress |
| Business rules | Course must be enabled and not deleted; one per pair; no unenroll |
| Dependencies | `courses`, `progress` |
| Database | `enrollments` |
| Security | SEC-12, 22 |
| APIs | `/courses/:id/enrollments`, `/me/courses` |

#### Tests (`modules/tests`)

| Item | Design |
|---|---|
| Purpose | Author tests |
| Responsibilities | Create, list, view, edit, delete, save questions, activate, deactivate |
| Input | Test fields and the full question list |
| Output | Admin test objects including correct answers |
| Business rules | Created inactive; one correct option; active test needs at least one question; questions and duration locked once `hasAttempts` |
| Dependencies | `courses` |
| Database | `tests`; read `courses` |
| Security | SEC-07, 08, 10, 11, 21, 22 |
| APIs | `/admin/tests…` |

#### Test attempts (`modules/attempts`)

| Item | Design |
|---|---|
| Purpose | Run tests once per student and score them |
| Responsibilities | Available list, summary, start, resume, submit, expiry, history, result |
| Input | Test id, attempt id, answers |
| Output | Answer-free questions; results |
| Business rules | Enrollment required; one attempt per test; server deadline plus 30 s; server scoring; resume survives later disable or delete (A19) |
| Dependencies | `tests`, `courses`, `enrollments`, `scoring`, `deadline` |
| Database | `attempts`; set `tests.hasAttempts` (transaction) |
| Security | SEC-10 to 12, 21, 23, 24 |
| APIs | `/me/tests`, `/tests/:id`, `/tests/:id/attempts`, `/attempts/:id/submit`, `/me/attempts…` |

#### Student dashboard (`modules/dashboard`, student part)

| Item | Design |
|---|---|
| Purpose | Student summary and progress |
| Responsibilities | Counts, progress per course, latest 5 results |
| Input | Student id from the token |
| Output | Dashboard object |
| Business rules | Progress per A3; expire overdue first; latest 5 (A20) |
| Dependencies | `enrollments`, `tests`, `attempts` |
| Database | Read only, except expiry |
| Security | SEC-12 |
| APIs | `/me/dashboard` |

#### Admin dashboard (`modules/dashboard`, admin part)

| Item | Design |
|---|---|
| Purpose | Platform statistics |
| Responsibilities | Four totals, recent enrollments, recent submissions |
| Input | None |
| Output | Statistics object |
| Business rules | Deleted courses and tests not counted; all attempt statuses counted (A23); latest 5 (A15) |
| Dependencies | All models |
| Database | Counts and two sorted, limited queries |
| Security | SEC-07, 12 |
| APIs | `/admin/stats` |

### 5.4 Middleware

Order in `app.js`:

| # | Middleware | Applies to | Purpose |
|---|---|---|---|
| 1 | `app.set('trust proxy', 1)` (production) | All | Correct client IP behind Railway |
| 2 | Request id and `pino-http` | All | Log with redaction; header `X-Request-Id` |
| 3 | `helmet` | All | Security headers |
| 4 | Static: SPA build and `/uploads` | GET | Files |
| 5 | `generalLimiter` | `/api` | 300 per 15 min per IP |
| 6 | 1 MB JSON parser | `PUT /api/v1/admin/tests/:id/questions` only | Large test; must precede 7 |
| 7 | `express.json({ limit: '100kb' })`, `cookieParser` | `/api` | Parsing |
| 8 | `originCheck` | refresh, logout | CSRF |
| 9 | `authLimiter` (10), `registerLimiter` (10), `refreshLimiter` (60) per 15 min | login, register, refresh | Brute force |
| 10 | `requireAuth`, then `requireRole(role)` | Admin and student routers; `requireAuth` only on `/auth/me` | Access |
| 11 | `validate({ params, query, body })` | Every route with input | Writes `req.valid` (Express 5 `req.query` is read only) |
| 12 | `upload.single('thumbnail')` | Thumbnail route, after 10 | Multipart in memory |
| 13 | API 404, then SPA fallback `/{*splat}` | Unmatched | `/api` never returns HTML |
| 14 | Error middleware | All | One envelope |

When the 1 MB parser has already read a body, the global parser skips it. The large parser runs before authentication; the 1 MB cap bounds unauthenticated cost. Rate limit options are injected into `createApp()` so tests can raise them or test them.

CORS middleware: **none**. Same origin.

### 5.5 Where business rules live

| Rule | Enforced in | Also guarded by |
|---|---|---|
| Student registration | `auth.service`: sets role `student` | Strict schema rejects `role`; unique email |
| Admin initialisation | `db/seed.js`: upsert with `$setOnInsert` | Unique email |
| Course create and update | `courses.service` | Zod; schema validators |
| Course enable and disable | `courses.service`; effect in catalogue, enroll and start queries | Status enum |
| Enrollment and duplicates | `enrollments.service` | Unique `{studentId, courseId}` |
| Test creation and activation | `tests.service`: conditional update | Filter `questions.0` exists |
| Test availability | `attempts.service` (one function used by list, summary, start) | |
| Submission | `attempts.service.submit` | Conditional update on status and deadline |
| Score | `scoring.js` | Client score fields rejected |
| Duplicate attempt | `attempts.service.start` | Unique `{studentId, testId}` |
| Result access | `attempts.service`: filter includes `studentId` | 404 for others |
| Dashboard statistics | `dashboard` services | Admin router guard |
| Edit lock | `tests.service`: filter `hasAttempts: false` | Transaction on start |

Nothing above relies on the frontend.

---

## 6. Database Architecture and Data Modeling

### 6.1 Design

| Topic | Decision |
|---|---|
| Technology | MongoDB 8.0 with Mongoose 9. Atlas in production; single-node replica set locally and in CI |
| Modeling | Reference unbounded relations; embed bounded data read with its parent |
| Collections | `users`, `refreshTokens`, `courses`, `enrollments`, `tests`, `attempts` |
| Referential integrity | No foreign keys. Services check references; courses and tests are never hard deleted; users have no delete function |
| Validation | Zod at the API, Mongoose schema rules behind it; `runValidators` on updates |
| Settings | `strictQuery`, `sanitizeFilter` (wrap intended operators in `mongoose.trusted()`), `autoIndex: false` in production, `timestamps: true` |
| Transactions | Two: refresh rotation; attempt start |
| Indexes | Declared on schemas; `npm run db:indexes` creates them and never drops |

### 6.2 Entities

| Entity | Storage | Why |
|---|---|---|
| User | Collection `users` | Account |
| Session | Collection `refreshTokens` | Revocation |
| Course | Collection `courses` | |
| Enrollment | Collection `enrollments` | Unbounded many-to-many |
| Test | Collection `tests` | |
| Question | Embedded in test (at most 100) | Read with the test |
| Answer option | Embedded in question (2 to 6) | Read with the question |
| Test attempt | Collection `attempts` | Grows per student and test |
| Submitted answer | Embedded in attempt (at most 100) | Read with the attempt |

No other entity: no progress, score or statistics collections (computed), no file collection (a path on the course).

### 6.3 Relationship diagram

`PK` is `_id`. `FK` is an `ObjectId` reference checked by services. Embedded arrays are shown as contained entities.

```mermaid
erDiagram
  users ||--o{ refreshTokens : "owns"
  users ||--o{ courses : "creates"
  users ||--o{ enrollments : "has"
  courses ||--o{ enrollments : "has"
  courses ||--o{ tests : "contains"
  users ||--o{ attempts : "makes"
  tests ||--o{ attempts : "receives"
  tests ||--o{ questions : "embeds"
  questions ||--|{ options : "embeds"
  attempts ||--o{ answers : "embeds"

  users {
    ObjectId _id PK
    string name
    string email UK
    string passwordHash
    string role
  }
  refreshTokens {
    ObjectId _id PK
    ObjectId userId FK
    string familyId
    string tokenHash UK
    date expiresAt
    date revokedAt
  }
  courses {
    ObjectId _id PK
    string title
    string description
    string thumbnailPath
    string status
    ObjectId createdBy FK
    date deletedAt
  }
  enrollments {
    ObjectId _id PK
    ObjectId studentId FK
    ObjectId courseId FK
    date enrolledAt
  }
  tests {
    ObjectId _id PK
    ObjectId courseId FK
    string title
    int durationMinutes
    string status
    boolean hasAttempts
    date deletedAt
  }
  questions {
    ObjectId _id PK
    string text
  }
  options {
    ObjectId _id PK
    string text
    boolean isCorrect
  }
  attempts {
    ObjectId _id PK
    ObjectId testId FK
    ObjectId studentId FK
    string status
    date startedAt
    date deadlineAt
    date submittedAt
    int score
    int totalQuestions
  }
  answers {
    ObjectId questionId FK
    ObjectId optionId FK
  }
```

Uniqueness across two fields: `enrollments (studentId, courseId)` and `attempts (studentId, testId)`.

### 6.4 Schemas

Every collection also has `_id` (ObjectId, generated), `createdAt` and `updatedAt` (date, set by Mongoose). Examples omit the two timestamps.

#### `users`

| Field | Type | Req | Default | Validation | Unique / index |
|---|---|---|---|---|---|
| name | string | Yes | none | trim, 2 to 80 | |
| email | string | Yes | none | lowercase, trim, email format, at most 254 | **unique** |
| passwordHash | string | Yes | none | Argon2id encoded string; `select: false` | |
| role | string | Yes | `student` | `admin` or `student`; immutable | `{role:1}` |

```json
{ "_id": { "$oid": "6750a1000000000000000001" }, "name": "Asha Rao", "email": "asha@example.test",
  "passwordHash": "<argon2id hash>", "role": "student" }
```

#### `refreshTokens`

| Field | Type | Req | Default | Validation | Unique / index |
|---|---|---|---|---|---|
| userId | ObjectId → users | Yes | none | | |
| familyId | string (UUID) | Yes | new per login | | `{familyId:1}` |
| tokenHash | string | Yes | none | SHA-256 hex of 32 random bytes | **unique** |
| expiresAt | date | Yes | now + 7 days | | TTL, `expireAfterSeconds: 0` |
| revokedAt | date or null | No | null | | |

```json
{ "_id": { "$oid": "6750a1000000000000000002" }, "userId": { "$oid": "6750a1000000000000000001" },
  "familyId": "0b0d6c1e-8f0e-4b57-9a51-2f6d1b0c7a11", "tokenHash": "<sha256 hex>",
  "expiresAt": { "$date": "2026-12-11T09:00:00Z" }, "revokedAt": null }
```

#### `courses`

| Field | Type | Req | Default | Validation | Index |
|---|---|---|---|---|---|
| title | string | Yes | none | trim, 3 to 120; repeats allowed (A17) | |
| description | string | Yes | none | trim, 1 to 5000, plain text | |
| thumbnailPath | string or null | No | null | server-generated, relative | |
| status | string | Yes | `disabled` | `enabled` or `disabled` | `{status:1, deletedAt:1}` |
| createdBy | ObjectId → users | Yes | token user | immutable | |
| deletedAt | date or null | No | null | | in index above |

```json
{ "_id": { "$oid": "6750a1000000000000000010" }, "title": "JavaScript Basics",
  "description": "Variables, functions and arrays.",
  "thumbnailPath": "courses/9f3c1a7e2b4d4c0e.webp", "status": "enabled",
  "createdBy": { "$oid": "6750a1000000000000000009" }, "deletedAt": null }
```

#### `enrollments`

| Field | Type | Req | Default | Validation | Index |
|---|---|---|---|---|---|
| studentId | ObjectId → users | Yes | token user | immutable | **unique `{studentId:1, courseId:1}`** |
| courseId | ObjectId → courses | Yes | none | course exists, enabled, not deleted | `{courseId:1}` |
| enrolledAt | date | Yes | now | | `{enrolledAt:-1}` |

```json
{ "_id": { "$oid": "6750a1000000000000000020" }, "studentId": { "$oid": "6750a1000000000000000001" },
  "courseId": { "$oid": "6750a1000000000000000010" }, "enrolledAt": { "$date": "2026-12-04T09:10:00Z" } }
```

#### `tests`

| Field | Type | Req | Default | Validation | Index |
|---|---|---|---|---|---|
| courseId | ObjectId → courses | Yes | none | immutable | `{courseId:1, status:1}` |
| title | string | Yes | none | trim, 3 to 120 | |
| durationMinutes | int | Yes | none | integer 1 to 300; locked when `hasAttempts` | |
| status | string | Yes | `inactive` | `active` or `inactive`; `active` needs a question | in index above |
| hasAttempts | boolean | Yes | false | set only by attempt start; never reset | |
| deletedAt | date or null | No | null | | |
| questions | array | Yes | `[]` | 0 to 100; locked when `hasAttempts` | |
| questions[]._id | ObjectId | Yes | generated, kept on edit | | |
| questions[].text | string | Yes | none | trim, 1 to 1000 | |
| questions[].options | array | Yes | none | 2 to 6, exactly one `isCorrect` | |
| options[]._id | ObjectId | Yes | generated, kept on edit | | |
| options[].text | string | Yes | none | trim, 1 to 500 | |
| options[].isCorrect | boolean | Yes | false | | |

```json
{ "_id": { "$oid": "6750a1000000000000000030" }, "courseId": { "$oid": "6750a1000000000000000010" },
  "title": "Functions quiz", "durationMinutes": 15, "status": "active", "hasAttempts": true, "deletedAt": null,
  "questions": [ { "_id": { "$oid": "6750a1000000000000000031" }, "text": "Which keyword declares a constant?",
    "options": [ { "_id": { "$oid": "6750a1000000000000000032" }, "text": "const", "isCorrect": true },
                 { "_id": { "$oid": "6750a1000000000000000033" }, "text": "var", "isCorrect": false } ] } ] }
```

#### `attempts`

| Field | Type | Req | Default | Validation | Index |
|---|---|---|---|---|---|
| testId | ObjectId → tests | Yes | none | immutable | `{testId:1}` |
| studentId | ObjectId → users | Yes | token user | immutable | **unique `{studentId:1, testId:1}`** |
| status | string | Yes | `in_progress` | `in_progress`, `submitted`, `expired` | `{status:1, deadlineAt:1}` (proposed) |
| startedAt | date | Yes | server now | | |
| deadlineAt | date | Yes | startedAt + duration | immutable | in index above |
| submittedAt | date or null | No | null | set on submit only | `{submittedAt:-1}` |
| score | int or null | No | null | 0 to totalQuestions | |
| totalQuestions | int | Yes | at start | 1 to 100 | |
| answers | array | Yes | `[]` | at most 100; one per question | |
| answers[].questionId | ObjectId | Yes | | belongs to the test | |
| answers[].optionId | ObjectId | Yes | | belongs to that question | |

```json
{ "_id": { "$oid": "6750a1000000000000000040" }, "testId": { "$oid": "6750a1000000000000000030" },
  "studentId": { "$oid": "6750a1000000000000000001" }, "status": "submitted",
  "startedAt": { "$date": "2026-12-04T09:20:00Z" }, "deadlineAt": { "$date": "2026-12-04T09:35:00Z" },
  "submittedAt": { "$date": "2026-12-04T09:28:00Z" }, "score": 1, "totalQuestions": 1,
  "answers": [ { "questionId": { "$oid": "6750a1000000000000000031" }, "optionId": { "$oid": "6750a1000000000000000032" } } ] }
```

State: `in_progress` goes to `submitted` or `expired`. Both are final. An expired attempt has `score: 0`, no answers and `submittedAt: null`; responses show `finishedAt = submittedAt ?? deadlineAt`.

### 6.5 Data integrity

| Concern | Strategy |
|---|---|
| Duplicate enrollment | Unique index; error 11000 becomes 409 `ALREADY_ENROLLED`. No read-then-insert check |
| Duplicate attempt | Unique index; the losing parallel start re-reads and returns the existing attempt |
| Duplicate submission | One `findOneAndUpdate` filtered by `_id`, `studentId`, `status: 'in_progress'`, `deadlineAt >= now - 30 s` |
| Unique email | Unique index on the lowercased value; 409 `EMAIL_TAKEN` |
| Course deletion and history | Set `deletedAt` only; history and results still resolve course and test |
| Start versus question edit | Start runs `findOneAndUpdate` on the test (filter active, not deleted; set `hasAttempts: true`; `timestamps: false`) inside the transaction, takes `totalQuestions` and `durationMinutes` from the returned document, then inserts. Admin edits filter `hasAttempts: false`, so one side loses cleanly |
| Activation versus emptying | Activate filters `questions.0` exists. Saving an empty list filters `status: 'inactive'`. Zod and schema accept only complete questions, so "complete" equals "has at least one question" |
| Refresh rotation | Transaction: revoke old (filter `revokedAt: null`), insert new. Family revocation on reuse runs **outside** that transaction |
| Concurrent starts of one test | `timestamps: false` makes `hasAttempts: true` a no-op after the first start, which avoids write conflicts. `withTransaction` retries transient errors |
| Disable versus enroll | Check then insert; a very small race is accepted. Test start checks the course again |
| Ownership | Student id always from the token and part of the filter |
| Safe updates | Whitelisted fields only; `courseId`, `createdBy`, `deletedAt`, `hasAttempts`, `role` never accepted from clients |
| Concurrent admin edits | Last save wins (G-07, accepted) |

### 6.6 Queries and indexes

| Query | Filter and sort | Index used |
|---|---|---|
| Login | `{email}` | unique email |
| Refresh | `{tokenHash}`; revoke `{familyId}` | tokenHash, familyId |
| Catalogue | `{status:'enabled', deletedAt:null}` sort `createdAt` desc, paged | `{status, deletedAt}`; sort in memory |
| Admin course list | `{deletedAt:null}` sort `createdAt` desc | Collection scan, accepted at hundreds of documents |
| Enrolled flag and counts | `{studentId, courseId ∈ page}`; group by `courseId` | unique pair; `{courseId}` |
| Student enrolled courses | `{studentId}`, then courses by id | unique pair (prefix) |
| Enrolled students of a course | `{courseId}` sort `enrolledAt` desc, populate name and email | `{courseId}` |
| Tests of courses | `{courseId ∈ ids, status:'active', deletedAt:null}` | `{courseId, status}` |
| Own attempts and history | `{studentId, status ∈ finished}` sort `startedAt` desc | unique pair (prefix) |
| Expire overdue | `{status:'in_progress', deadlineAt < cutoff}` | `{status, deadlineAt}` |
| Total students | count `{role:'student'}` | `{role}` |
| Totals of courses, tests, attempts | count `{deletedAt:null}`; estimated count | Small scan; accepted |
| Recent enrollments | sort `enrolledAt` desc limit 5 | `{enrolledAt:-1}` |
| Recent submissions | `{status:'submitted'}` sort `submittedAt` desc limit 5 | `{submittedAt:-1}` |

Rules: project only needed fields (never the whole `questions` array for lists; use `$size` for counts), `lean()` for reads, page size default 20 and maximum 100, no query inside a loop.

---

## 7. API Architecture and Specification

### 7.1 Conventions

| Topic | Convention |
|---|---|
| Base URL | Same origin as the SPA; prefix `/api/v1`. Health is `/api/health` |
| Versioning | In the path. A breaking change needs `/api/v2` |
| Methods | GET read, POST create or action, PATCH partial update, PUT replace, DELETE soft delete or end |
| Naming | Plural nouns, lowercase. `/admin/...` for admin, `/me/...` for the caller's own data |
| Format | JSON, UTF-8, camelCase. Ids are 24-character hex strings named `id`. Dates are ISO 8601 UTC |
| Success | `{ "data": … }`, plus `"meta"` for lists. 204 has no body |
| Pagination | `page` (default 1), `pageSize` (default 20, maximum 100). A page past the end returns an empty list |
| Filtering and sorting | Only `courseId` on the admin test list. Sort order is fixed per endpoint |
| Unknown input | Unknown body or query fields give 400 |
| Status codes | 200, 201, 204, 400, 401, 403, 404, 409, 413, 429, 500; 503 for health |

**Errors common to all endpoints** (not repeated below): 400 `VALIDATION_ERROR` when there is input; 401 `UNAUTHENTICATED` and 403 `FORBIDDEN` on protected endpoints; 429 `RATE_LIMITED`; 500 `INTERNAL_ERROR`.

### 7.2 Endpoint inventory

Access: P public, S student, A admin, U any logged-in user. "Auth": Bearer token, Cookie, or none.

| # | Method and endpoint (under `/api/v1`) | Module | Purpose | Access | Auth | Request | Response | Validation |
|---|---|---|---|---|---|---|---|---|
| E01 | `POST /auth/register` | Auth | Create student | P | none | name, email, password | 201 User | lengths, email |
| E02 | `POST /auth/login` | Auth | Open session | P | none | email, password | 200 Session + cookie | required |
| E03 | `POST /auth/refresh` | Auth | Rotate and restore | P | Cookie | none | 200 Session + cookie | Origin |
| E04 | `POST /auth/logout` | Auth | End session | P | Cookie | none | 204 | Origin |
| E05 | `GET /auth/me` | Auth | Current user | U | Bearer | none | 200 User | none |
| E06 | `GET /admin/courses` | Courses | List courses | A | Bearer | page, pageSize | 200 AdminCourse[] | pagination |
| E07 | `POST /admin/courses` | Courses | Create | A | Bearer | title, description, status | 201 AdminCourse | lengths, enum |
| E08 | `GET /admin/courses/:id` | Courses | View one | A | Bearer | id | 200 AdminCourse | id |
| E09 | `PATCH /admin/courses/:id` | Courses | Edit, enable, disable | A | Bearer | partial fields | 200 AdminCourse | at least one |
| E10 | `DELETE /admin/courses/:id` | Courses | Soft delete | A | Bearer | id | 204 | id |
| E11 | `PUT /admin/courses/:id/thumbnail` | Courses | Upload image | A | Bearer | multipart `thumbnail` | 200 AdminCourse | type, 2 MB |
| E12 | `GET /admin/courses/:id/students` | Courses | Roster | A | Bearer | id, page | 200 Student[] | id, pagination |
| E13 | `GET /admin/tests` | Tests | List tests | A | Bearer | courseId, page | 200 TestRow[] | id, pagination |
| E14 | `POST /admin/tests` | Tests | Create | A | Bearer | courseId, title, durationMinutes | 201 AdminTest | ranges |
| E15 | `GET /admin/tests/:id` | Tests | View with answers | A | Bearer | id | 200 AdminTest | id |
| E16 | `PATCH /admin/tests/:id` | Tests | Edit, activate | A | Bearer | title, durationMinutes, status | 200 AdminTest | at least one |
| E17 | `DELETE /admin/tests/:id` | Tests | Soft delete | A | Bearer | id | 204 | id |
| E18 | `PUT /admin/tests/:id/questions` | Tests | Replace questions | A | Bearer | questions[] | 200 AdminTest | limits, one correct |
| E19 | `GET /admin/stats` | Dashboard | Statistics | A | Bearer | none | 200 Stats | none |
| E20 | `GET /courses` | Courses | Catalogue | S | Bearer | page | 200 CourseCard[] | pagination |
| E21 | `GET /courses/:id` | Courses | Details | S | Bearer | id | 200 CourseDetail | id |
| E22 | `POST /courses/:id/enrollments` | Enrollments | Enroll | S | Bearer | id, empty body | 201 Enrollment | id |
| E23 | `GET /me/courses` | Enrollments | My courses | S | Bearer | page | 200 MyCourse[] | pagination |
| E24 | `GET /me/dashboard` | Dashboard | Student summary | S | Bearer | none | 200 StudentDashboard | none |
| E25 | `GET /me/tests` | Attempts | Available tests | S | Bearer | page | 200 TestSummary[] | pagination |
| E26 | `GET /tests/:id` | Attempts | One test summary | S | Bearer | id | 200 TestSummary | id |
| E27 | `POST /tests/:id/attempts` | Attempts | Start or resume | S | Bearer | id, empty body | 201 or 200 ActiveAttempt | id |
| E28 | `POST /attempts/:id/submit` | Attempts | Submit and score | S | Bearer | answers[] | 200 Result | ids, unique |
| E29 | `GET /me/attempts` | Attempts | History | S | Bearer | page | 200 AttemptRow[] | pagination |
| E30 | `GET /me/attempts/:id` | Attempts | One result | S | Bearer | id | 200 Result | id |
| E31 | `GET /api/health` | System | Liveness | P | none | none | 200 or 503 | none |

Static: `GET /uploads/courses/<file>.webp`, public.

### 7.3 Detailed contracts

The role is stated per group. An item not mentioned (path, query or body) does not exist for that endpoint. A 204 has no example. Where a response is a shared object (User, AdminCourse, AdminTest, TestSummary), its example is shown once.

#### Authentication

**E01 `POST /api/v1/auth/register`**: create a student account.

| Item | Contract |
|---|---|
| Authentication and role | None |
| Parameters | None |
| Body and validation | `name` trimmed 2 to 80; `email` trimmed, lowercased, valid, at most 254; `password` 8 to 128, not trimmed. No other fields |
| Success | 201 User |
| Errors | 409 `EMAIL_TAKEN` |
| Rules | Role is always `student` |
| Database | Insert `users`; unique index decides duplicates |

```json
{ "name": "Asha Rao", "email": "asha@example.test", "password": "<password>" }
```
```json
{ "data": { "id": "6750a1000000000000000001", "name": "Asha Rao", "email": "asha@example.test", "role": "student" } }
```

**E02 `POST /api/v1/auth/login`**: verify credentials.

| Item | Contract |
|---|---|
| Authentication and role | None |
| Body and validation | `email`, `password` (1 to 128) |
| Success | 200 Session; `Set-Cookie` refresh token |
| Errors | 401 `INVALID_CREDENTIALS` for unknown email or wrong password |
| Rules | Run a hash verification even for unknown email, so timing does not reveal accounts |
| Database | Read `users` with `+passwordHash`; insert `refreshTokens` |

```json
{ "email": "asha@example.test", "password": "<password>" }
```
```json
{ "data": { "accessToken": "<jwt>", "user": { "id": "6750a1000000000000000001", "name": "Asha Rao", "email": "asha@example.test", "role": "student" } } }
```

Cookie: `refreshToken=<opaque>; HttpOnly; Secure; SameSite=Strict; Path=/api/v1/auth; Max-Age=604800`

**E03 `POST /api/v1/auth/refresh`**: rotate the refresh token and return a new session.

| Item | Contract |
|---|---|
| Authentication | Refresh cookie; `Origin` must equal `APP_ORIGIN` |
| Body | None |
| Success | 200 Session and new cookie |
| Errors | 401 `UNAUTHENTICATED` (missing, expired, unknown, reused); 403 `ORIGIN_NOT_ALLOWED` |
| Rules | Reuse of a revoked token revokes its family. Each rotation gives a new 7 days |
| Database | Transaction: revoke old, insert new. Read `users` for the current role |

```json
{ "data": { "accessToken": "<jwt>", "user": { "id": "6750a1000000000000000001", "name": "Asha Rao", "email": "asha@example.test", "role": "student" } } }
```

**E04 `POST /api/v1/auth/logout`**: end the session. Authentication: cookie and `Origin`. No body. Success 204 and cleared cookie, also when there is no valid cookie. Error 403 `ORIGIN_NOT_ALLOWED`. Database: revoke every token of the family.

**E05 `GET /api/v1/auth/me`**: current user. Bearer, any role. Success 200 User. Database: read `users`; 401 if the user no longer exists.

#### Admin courses (Bearer, role admin)

`AdminCourse`:

```json
{ "data": { "id": "6750a1000000000000000010", "title": "JavaScript Basics", "description": "Variables, functions and arrays.",
  "status": "enabled", "thumbnailUrl": "/uploads/courses/9f3c1a7e2b4d4c0e.webp", "enrolledCount": 3,
  "createdAt": "2026-12-04T09:00:00Z", "updatedAt": "2026-12-04T09:05:00Z" } }
```

**E06 `GET /admin/courses`**

| Item | Contract |
|---|---|
| Query | `page`, `pageSize` |
| Success | 200 list of non-deleted courses, newest first, with `enrolledCount` |
| Database | Find `{deletedAt:null}`; count; one aggregation on `enrollments` for the page ids |

```json
{ "data": [ { "id": "6750a1000000000000000010", "title": "JavaScript Basics", "description": "Variables, functions and arrays.", "status": "enabled", "thumbnailUrl": null, "enrolledCount": 3, "createdAt": "2026-12-04T09:00:00Z", "updatedAt": "2026-12-04T09:05:00Z" } ],
  "meta": { "page": 1, "pageSize": 20, "total": 1 } }
```

**E07 `POST /admin/courses`**

| Item | Contract |
|---|---|
| Body and validation | `title` 3 to 120; `description` 1 to 5000; `status` optional `enabled` or `disabled`, default `disabled` |
| Success | 201 AdminCourse |
| Rules | `createdBy` from token; titles may repeat |
| Database | Insert `courses` |

```json
{ "title": "JavaScript Basics", "description": "Variables, functions and arrays.", "status": "disabled" }
```

Response: AdminCourse with `enrolledCount: 0`.

**E08 `GET /admin/courses/:id`**: path `id`. Success 200 AdminCourse. Error 404 `NOT_FOUND` (unknown or deleted). Database: find; count enrollments.

**E09 `PATCH /admin/courses/:id`**

| Item | Contract |
|---|---|
| Path | `id` |
| Body and validation | At least one of `title`, `description`, `status`; same limits as E07 |
| Success | 200 AdminCourse |
| Errors | 404 `NOT_FOUND` |
| Rules | Disabling hides from catalogue, blocks enrollment and new attempts |
| Database | `findOneAndUpdate({_id, deletedAt:null})` with validators |

```json
{ "status": "enabled" }
```

Response: AdminCourse.

**E10 `DELETE /admin/courses/:id`**: soft delete. Success 204. Error 404 (unknown or already deleted). Rules: tests become unavailable for new attempts; running attempts may finish; history stays. Database: set `deletedAt`. The thumbnail file is kept.

**E11 `PUT /admin/courses/:id/thumbnail`**

| Item | Contract |
|---|---|
| Path | `id` |
| Body | `multipart/form-data`, one file field `thumbnail`, no other fields |
| Validation | At most 2 MB; decodes as JPEG, PNG or WebP |
| Success | 200 AdminCourse |
| Errors | 400 `INVALID_FILE`; 404; 413 `PAYLOAD_TOO_LARGE` |
| Database and files | See [section 11](#11-file-upload-architecture) |

```json
{ "data": { "id": "6750a1000000000000000010", "title": "JavaScript Basics", "description": "Variables, functions and arrays.", "status": "enabled", "thumbnailUrl": "/uploads/courses/1b2c3d4e5f6a7b8c.webp", "enrolledCount": 3, "createdAt": "2026-12-04T09:00:00Z", "updatedAt": "2026-12-04T09:30:00Z" } }
```

**E12 `GET /admin/courses/:id/students`**

| Item | Contract |
|---|---|
| Path and query | `id`; `page`, `pageSize` |
| Success | 200 list, newest enrollment first |
| Errors | 404 course unknown or deleted |
| Database | Find `{courseId}`, populate `name email` only |

```json
{ "data": [ { "studentId": "6750a1000000000000000001", "name": "Asha Rao", "email": "asha@example.test", "enrolledAt": "2026-12-04T09:10:00Z" } ],
  "meta": { "page": 1, "pageSize": 20, "total": 1 } }
```

#### Admin tests (Bearer, role admin)

`AdminTest`:

```json
{ "data": { "id": "6750a1000000000000000030", "courseId": "6750a1000000000000000010", "courseTitle": "JavaScript Basics", "courseStatus": "enabled", "courseDeleted": false,
  "title": "Functions quiz", "durationMinutes": 15, "status": "active", "hasAttempts": false, "questionCount": 1, "isComplete": true,
  "questions": [ { "id": "6750a1000000000000000031", "text": "Which keyword declares a constant?", "options": [
    { "id": "6750a1000000000000000032", "text": "const", "isCorrect": true },
    { "id": "6750a1000000000000000033", "text": "var", "isCorrect": false } ] } ] } }
```

`TestRow` is `AdminTest` without `questions`. `isComplete` equals `questionCount > 0`.

**E13 `GET /admin/tests`**: query `courseId` (optional), `page`, `pageSize`. Success 200 TestRow list, newest first, non-deleted tests. Database: aggregation projecting `$size` of questions; one query for course titles.

```json
{ "data": [ { "id": "6750a1000000000000000030", "courseId": "6750a1000000000000000010", "courseTitle": "JavaScript Basics", "courseStatus": "enabled", "courseDeleted": false, "title": "Functions quiz", "durationMinutes": 15, "status": "active", "hasAttempts": false, "questionCount": 1, "isComplete": true } ],
  "meta": { "page": 1, "pageSize": 20, "total": 1 } }
```

**E14 `POST /admin/tests`**

| Item | Contract |
|---|---|
| Body and validation | `courseId` id; `title` 3 to 120; `durationMinutes` integer 1 to 300 |
| Success | 201 AdminTest, `inactive`, no questions |
| Errors | 404 course unknown or deleted |
| Database | Read `courses`; insert `tests` |

```json
{ "courseId": "6750a1000000000000000010", "title": "Functions quiz", "durationMinutes": 15 }
```

**E15 `GET /admin/tests/:id`**: success 200 AdminTest including correct answers. Error 404. Database: find non-deleted; read course.

**E16 `PATCH /admin/tests/:id`**

| Item | Contract |
|---|---|
| Body and validation | At least one of `title`, `durationMinutes`, `status` (`active`, `inactive`). `courseId` is rejected |
| Success | 200 AdminTest |
| Errors | 404; 409 `TEST_LOCKED` (duration sent and `hasAttempts`); 409 `TEST_INCOMPLETE` (activating with no question) |
| Rules | The whole request succeeds or fails. Deactivation does not stop running attempts |
| Database | One conditional `findOneAndUpdate`; filter adds `hasAttempts:false` for duration and `questions.0` exists for activation. On no match, re-read to choose 404 or 409 |

```json
{ "status": "active" }
```

Response: AdminTest.

**E17 `DELETE /admin/tests/:id`**: soft delete. Success 204. Error 404. Rules: results stay; running attempts may finish.

**E18 `PUT /admin/tests/:id/questions`**

| Item | Contract |
|---|---|
| Body | `questions`: complete ordered list; replaces the stored list. Body limit 1 MB |
| Validation | 0 to 100 questions; text 1 to 1000; 2 to 6 options; option text 1 to 500; exactly one `isCorrect`; optional `id`s must already belong to this test and be unique |
| Success | 200 AdminTest |
| Errors | 400; 404; 409 `TEST_LOCKED`; 409 `TEST_INCOMPLETE` (empty list on an active test); 413 |
| Database | Update filtered by `_id`, `deletedAt:null`, `hasAttempts:false`, plus `status:'inactive'` when the list is empty |

```json
{ "questions": [ { "text": "Which keyword declares a constant?", "options": [
  { "text": "const", "isCorrect": true }, { "text": "var", "isCorrect": false } ] } ] }
```

Response: AdminTest.

#### Admin statistics

**E19 `GET /admin/stats`** (admin). No input. Database: `expireOverdue()`, then four counts and two sorted queries limited to 5, in parallel. Names only: no email.

```json
{ "data": { "totals": { "students": 12, "courses": 3, "tests": 4, "attempts": 20 },
  "recentEnrollments": [ { "studentName": "Asha Rao", "courseTitle": "JavaScript Basics", "enrolledAt": "2026-12-04T09:10:00Z" } ],
  "recentSubmissions": [ { "studentName": "Asha Rao", "testTitle": "Functions quiz", "score": 1, "totalQuestions": 1, "submittedAt": "2026-12-04T09:28:00Z" } ] } }
```

#### Student courses (Bearer, role student)

**E20 `GET /courses`**

| Item | Contract |
|---|---|
| Query | `page`, `pageSize` |
| Success | 200 enabled, non-deleted courses, newest first, with `enrolled` |
| Database | Find courses; one query on `enrollments` for the page ids |

```json
{ "data": [ { "id": "6750a1000000000000000010", "title": "JavaScript Basics", "description": "Variables, functions and arrays.", "thumbnailUrl": null, "enrolled": false } ],
  "meta": { "page": 1, "pageSize": 20, "total": 1 } }
```

**E21 `GET /courses/:id`**

| Item | Contract |
|---|---|
| Success | 200 CourseDetail. `progress` is null when not enrolled |
| Errors | 404 unknown, deleted, or disabled and not enrolled |
| Rules | Enrolled student sees a disabled course with `available:false`. No student list, no admin fields |
| Database | Read course, own enrollment, progress inputs |

```json
{ "data": { "id": "6750a1000000000000000010", "title": "JavaScript Basics", "description": "Variables, functions and arrays.", "thumbnailUrl": null,
  "available": true, "enrolled": true, "progress": { "completed": 1, "total": 2, "percent": 50 } } }
```

**E22 `POST /courses/:id/enrollments`**

| Item | Contract |
|---|---|
| Body | None or `{}` |
| Success | 201 Enrollment |
| Errors | 404 course unavailable; 409 `ALREADY_ENROLLED` |
| Database | Read course; insert `enrollments`; unique index decides |

```json
{ "data": { "courseId": "6750a1000000000000000010", "enrolledAt": "2026-12-04T09:10:00Z" } }
```

#### Student area (Bearer, role student; own data only)

**E23 `GET /me/courses`**: query `page`, `pageSize`. Success 200 enrolled, non-deleted courses, newest enrollment first. Database: `expireOverdue({studentId})`, enrollments, courses, tests, attempts in batches. `percent` is null when `total` is 0.

```json
{ "data": [ { "id": "6750a1000000000000000010", "title": "JavaScript Basics", "thumbnailUrl": null, "available": true, "enrolledAt": "2026-12-04T09:10:00Z", "progress": { "completed": 0, "total": 0, "percent": null } } ],
  "meta": { "page": 1, "pageSize": 20, "total": 1 } }
```

**E24 `GET /me/dashboard`**: no input. Success 200. Rules: `enrolledCount` counts non-deleted courses; `completedTests` counts all finished own attempts; `courses` holds at most 100; `latestResults` at most 5.

```json
{ "data": { "enrolledCount": 1, "completedTests": 1,
  "courses": [ { "id": "6750a1000000000000000010", "title": "JavaScript Basics", "available": true, "progress": { "completed": 1, "total": 2, "percent": 50 } } ],
  "latestResults": [ { "attemptId": "6750a1000000000000000040", "testTitle": "Functions quiz", "courseTitle": "JavaScript Basics", "status": "submitted", "score": 1, "totalQuestions": 1, "finishedAt": "2026-12-04T09:28:00Z" } ] } }
```

#### Tests and attempts (Bearer, role student)

`TestSummary` (never contains questions):

```json
{ "data": { "id": "6750a1000000000000000030", "title": "Functions quiz", "courseId": "6750a1000000000000000010", "courseTitle": "JavaScript Basics",
  "durationMinutes": 15, "questionCount": 1, "myStatus": "not_started", "attemptId": null, "deadlineAt": null } }
```

`myStatus`: `not_started`, `in_progress`, `submitted`, `expired`.

**E25 `GET /me/tests`**

| Item | Contract |
|---|---|
| Query | `page`, `pageSize` |
| Success | 200 TestSummary list, newest test first |
| Rules | Active non-deleted tests of enrolled, enabled, non-deleted courses, **plus** every test with an in-progress attempt |
| Database | `expireOverdue({studentId})`; one tests query with `$or` of the two sets; own attempts for the page |

```json
{ "data": [ { "id": "6750a1000000000000000030", "title": "Functions quiz", "courseId": "6750a1000000000000000010", "courseTitle": "JavaScript Basics", "durationMinutes": 15, "questionCount": 1, "myStatus": "in_progress", "attemptId": "6750a1000000000000000040", "deadlineAt": "2026-12-04T09:35:00Z" } ],
  "meta": { "page": 1, "pageSize": 20, "total": 1 } }
```

**E26 `GET /tests/:id`**: success 200 TestSummary. Errors: 404 unknown, or unavailable and no own attempt; 403 `NOT_ENROLLED`. Database: test, enrollment, own attempt.

**E27 `POST /tests/:id/attempts`**: start or resume.

| Item | Contract |
|---|---|
| Body | None or `{}` |
| Success | 201 new attempt; 200 resumed attempt. Both `ActiveAttempt` |
| Errors | 404 `NOT_FOUND` (unknown; or unavailable on a new start); 403 `NOT_ENROLLED`; 409 `ATTEMPT_ALREADY_COMPLETED` (submitted or expired) |
| Order of checks | 1 test exists, deleted included. 2 enrolled. 3 existing attempt: running and in time returns it; overdue is expired then 409; finished 409. 4 available: test active and not deleted, course enabled and not deleted. 5 create |
| Rules | `deadlineAt = startedAt + durationMinutes`. No `isCorrect` anywhere in the response |
| Database | Transaction: set `hasAttempts`, insert attempt. Duplicate key: abort, read the existing attempt, return 200 |

```json
{ "data": { "attemptId": "6750a1000000000000000040", "testId": "6750a1000000000000000030", "title": "Functions quiz",
  "startedAt": "2026-12-04T09:20:00Z", "deadlineAt": "2026-12-04T09:35:00Z", "serverTime": "2026-12-04T09:20:00Z",
  "questions": [ { "id": "6750a1000000000000000031", "text": "Which keyword declares a constant?",
    "options": [ { "id": "6750a1000000000000000032", "text": "const" }, { "id": "6750a1000000000000000033", "text": "var" } ] } ] } }
```

**E28 `POST /attempts/:id/submit`**

| Item | Contract |
|---|---|
| Body and validation | `answers`: 0 to 100 items of `{questionId, optionId}`; `questionId` unique; each pair belongs to the test. Any other field (such as `score`) is rejected |
| Success | 200 Result |
| Errors | 400 (invalid ids; attempt stays open); 404 not own; 409 `ATTEMPT_ALREADY_COMPLETED`; 409 `ATTEMPT_EXPIRED` (after deadline plus 30 s; the attempt is marked expired) |
| Rules | Unanswered scores 0. Deactivation, disable or delete after start does not block |
| Database | Read own attempt and test; score; one conditional update |

```json
{ "answers": [ { "questionId": "6750a1000000000000000031", "optionId": "6750a1000000000000000032" } ] }
```

Response: Result, as in E30.

**E29 `GET /me/attempts`**: query `page`, `pageSize`. Success 200 finished own attempts, newest start first, including deleted tests and courses. Database: `expireOverdue({studentId})`; attempts; tests and courses in batches.

```json
{ "data": [ { "attemptId": "6750a1000000000000000040", "testTitle": "Functions quiz", "courseTitle": "JavaScript Basics", "status": "submitted", "score": 1, "totalQuestions": 1, "percent": 100, "finishedAt": "2026-12-04T09:28:00Z" } ],
  "meta": { "page": 1, "pageSize": 20, "total": 1 } }
```

**E30 `GET /me/attempts/:id`**

| Item | Contract |
|---|---|
| Success | 200 Result when finished. While running, 200 with only `attemptId`, `testId`, `status`, `deadlineAt` |
| Errors | 404 unknown or another student's |
| Rules | Review with correct answers only for `submitted` or `expired` |
| Database | `expireOverdue({studentId})`; `findOne({_id, studentId})`; test |

```json
{ "data": { "attemptId": "6750a1000000000000000040", "testId": "6750a1000000000000000030", "testTitle": "Functions quiz", "courseTitle": "JavaScript Basics",
  "status": "submitted", "score": 1, "totalQuestions": 1, "percent": 100, "finishedAt": "2026-12-04T09:28:00Z",
  "questions": [ { "id": "6750a1000000000000000031", "text": "Which keyword declares a constant?", "selectedOptionId": "6750a1000000000000000032",
    "options": [ { "id": "6750a1000000000000000032", "text": "const", "isCorrect": true }, { "id": "6750a1000000000000000033", "text": "var", "isCorrect": false } ] } ] } }
```

```json
{ "data": { "attemptId": "6750a1000000000000000040", "testId": "6750a1000000000000000030", "status": "in_progress", "deadlineAt": "2026-12-04T09:35:00Z" } }
```

#### System

**E31 `GET /api/health`**: public. 200 when the database is connected, else 503. No version or configuration detail.

```json
{ "data": { "status": "ok" } }
```

### 7.4 API security rules

| Rule | Enforcement |
|---|---|
| Authentication | Every endpoint except E01 to E04, E31 and static files needs a valid Bearer token |
| Role | Applied on the admin and student routers, not per handler |
| Ownership | Attempt queries include `studentId` from the token; others get 404 |
| Enrollment | E26 and E27 check enrollment; E25 builds from enrollments |
| Correct answers | Only E15, E16, E18 (admin), and E28, E30 after finishing, can return `isCorrect` |
| Duplicate submission | Conditional update and unique index |
| Scoring | Server only; strict schema rejects score fields |
| Input | Zod strict objects; ids checked before queries |
| Errors | No stack, query or internal message in responses |

### 7.5 Error standard

```json
{ "error": { "code": "VALIDATION_ERROR", "message": "Check the highlighted fields.", "details": [ { "path": "title", "message": "Title must be at least 3 characters." } ] } }
```

`details` is `[]` unless there are field errors.

| Class | Status | Codes |
|---|---|---|
| Validation | 400 | `VALIDATION_ERROR`, `INVALID_JSON`, `INVALID_FILE` |
| Authentication | 401 | `UNAUTHENTICATED`, `INVALID_CREDENTIALS` |
| Authorization | 403 | `FORBIDDEN`, `NOT_ENROLLED`, `ORIGIN_NOT_ALLOWED` |
| Not found | 404 | `NOT_FOUND` |
| Conflict | 409 | `EMAIL_TAKEN`, `ALREADY_ENROLLED`, `ATTEMPT_ALREADY_COMPLETED`, `ATTEMPT_EXPIRED`, `TEST_LOCKED`, `TEST_INCOMPLETE` |
| Size | 413 | `PAYLOAD_TOO_LARGE` |
| Rate limit | 429 | `RATE_LIMITED` (with `Retry-After`) |
| Server | 500 | `INTERNAL_ERROR` |

```json
{ "error": { "code": "UNAUTHENTICATED", "message": "Please log in again.", "details": [] } }
```
```json
{ "error": { "code": "FORBIDDEN", "message": "You do not have access to this action.", "details": [] } }
```
```json
{ "error": { "code": "NOT_FOUND", "message": "We could not find that item.", "details": [] } }
```
```json
{ "error": { "code": "ALREADY_ENROLLED", "message": "You are already enrolled in this course.", "details": [] } }
```
```json
{ "error": { "code": "RATE_LIMITED", "message": "Too many requests. Try again later.", "details": [] } }
```
```json
{ "error": { "code": "INTERNAL_ERROR", "message": "Something went wrong.", "details": [] } }
```

---

## 8. Authentication and Authorization Architecture

### 8.1 Design

| Topic | Design |
|---|---|
| Password hashing | Argon2id, memory 19456 KiB, time 2, parallelism 1 |
| Access token | JWT HS256, 15 minutes; claims `sub`, `role`, `iat`, `exp`, `iss`, `aud`. Verify pins algorithm, issuer, audience |
| Access token handling | Browser memory only; `Authorization: Bearer` |
| Refresh token | 32 random bytes, 7 days, stored as SHA-256 hash, HttpOnly cookie |
| Rotation and reuse | New token each refresh in the same family; reuse revokes the family |
| Logout | Revoke family, clear cookie, clear client state. An issued access token lives at most 15 minutes more |
| Session restoration | `POST /auth/refresh` at app start |
| Authentication middleware | `requireAuth` sets `req.user = { id, role }` or 401 |
| Authorization | `requireRole` on routers; ownership and enrollment in services |
| Admin initialisation | `npm run db:seed` upserts from `ADMIN_EMAIL`, `ADMIN_PASSWORD`; a second run changes nothing |
| Frontend | Guards hide pages and controls; they grant nothing |

Role changes and account disabling are not requirements, so a role in a token is trusted until it expires.

### 8.2 Student registration

```mermaid
sequenceDiagram
  actor U as Visitor
  participant F as Frontend
  participant A as Auth routes
  participant S as Auth service
  participant D as MongoDB
  U->>F: Submit name, email, password
  F->>F: Validate with shared schema
  F->>A: POST /auth/register
  A->>A: Rate limit and validate
  A->>S: register
  S->>S: Argon2id hash
  S->>D: Insert user with role student
  alt Email already used
    D-->>S: Duplicate key
    S-->>F: 409 EMAIL_TAKEN
  else Created
    D-->>S: User
    S-->>F: 201 user without hash
    F-->>U: Go to login
  end
```

### 8.3 User login

```mermaid
sequenceDiagram
  actor U as User
  participant F as Frontend
  participant S as Auth service
  participant D as MongoDB
  U->>F: Email and password
  F->>S: POST /auth/login
  S->>D: Find user with passwordHash
  S->>S: Verify hash, dummy verify if no user
  alt Wrong credentials
    S-->>F: 401 INVALID_CREDENTIALS
    F-->>U: Generic message
  else Correct
    S->>D: Insert refresh token hash with new family
    S-->>F: 200 access token and user, Set-Cookie
    F->>F: Keep token in memory
    F-->>U: Role home
  end
```

### 8.4 Authenticated request

```mermaid
sequenceDiagram
  participant F as Frontend
  participant AU as requireAuth
  participant RO as requireRole
  participant V as validate
  participant S as Service
  participant D as MongoDB
  F->>AU: Request with Bearer token
  AU->>AU: Verify signature, alg, iss, aud, exp
  AU->>RO: req.user
  RO->>V: Role allowed
  V->>S: req.valid
  S->>D: Query filtered by owner where needed
  D-->>S: Documents
  S-->>F: 200 data through serializer
```

### 8.5 Token refresh and session restoration

```mermaid
sequenceDiagram
  participant F as Frontend
  participant L as Tab lock
  participant S as Auth service
  participant D as MongoDB
  F->>L: Acquire elearn-refresh
  L->>S: POST /auth/refresh with cookie and Origin
  S->>S: Check Origin, hash the cookie value
  S->>D: Transaction, revoke if unrevoked and unexpired
  alt Revoked successfully
    S->>D: Insert new token in same family
    S-->>F: 200 access token and user, new cookie
    F->>F: Retry original request once
  else Token was already revoked
    S->>D: Revoke whole family, outside the transaction
    S-->>F: 401
    F->>F: Clear state, go to login
  else Missing or expired
    S-->>F: 401
    F->>F: Go to login if page is protected
  end
```

### 8.6 Logout

```mermaid
sequenceDiagram
  actor U as User
  participant F as Frontend
  participant S as Auth service
  participant D as MongoDB
  U->>F: Click Logout
  F->>S: POST /auth/logout, same tab lock
  alt Request succeeds
    S->>D: Revoke token family
    S-->>F: 204 and cleared cookie
    F->>F: Clear token and query cache
    F-->>U: Login page
  else Network or server error
    F-->>U: Error, still logged in
  end
```

### 8.7 Unauthorized request

```mermaid
sequenceDiagram
  participant C as Client
  participant AU as requireAuth
  participant RO as requireRole
  participant E as Error middleware
  C->>AU: Request to an admin route
  alt No or invalid token
    AU->>E: UNAUTHENTICATED
    E-->>C: 401
  else Valid token, role student
    AU->>RO: req.user
    RO->>E: FORBIDDEN
    E-->>C: 403
  end
```

---

## 9. Module-Level Architecture

Backend responsibilities and database detail per code module are in [section 5.3](#53-module-responsibilities); contracts are in section 7.

### 9.1 Platform Foundation (PLT-001 to PLT-007)

| Item | Design |
|---|---|
| Objective | A shared, safe base so every module behaves the same way |
| Responsibilities | Configuration, database connection, validation, errors, envelope, logging, security headers, UI shell, shared components |
| Internal components | `env`, `connect`, `validate`, `AppError`, error middleware, `logger`, `respond`, `pagination`; `apiClient`, `queryClient`, layouts, `StateBoundary`, `DataTable` |
| Frontend | Providers, router, layouts, shared components |
| Backend | `app.js`, `middleware/`, `lib/`, `config/`, `db/` |
| Database | Connection settings, index script |
| API dependencies | E31 |
| Business rules | One envelope; one error shape; strict input |
| Security | SEC-10, 11, 17 to 20, 26 |
| Error scenarios | Missing variable stops startup; database down gives health 503; unknown route 404; malformed JSON 400 |
| Dependencies | None |

```mermaid
flowchart LR
  A["Start"] --> B{"Environment valid?"}
  B -- No --> X["Exit with variable names"]
  B -- Yes --> C["Connect MongoDB"] --> D["createApp"] --> E["Listen"]
  E --> F["SIGTERM"] --> G["Stop accepting, close server and database"]
```

### 9.2 Authentication and Roles (AUTH-001 to AUTH-009)

| Item | Design |
|---|---|
| Objective | Identify users and restrict actions by role |
| Responsibilities | Register, login, session, logout, role guards, admin seed |
| Internal components | `auth.service`, `lib/jwt`, `lib/password`, `lib/tokens`, cookie helper, `requireAuth`, `requireRole`, `originCheck`, limiters, `AuthProvider`, `RequireRole` |
| Frontend | SCR-P01, P02, G01, G03 |
| Backend | `modules/auth`, `modules/users` |
| Database | `users`, `refreshTokens` |
| API dependencies | E01 to E05 |
| Business rules | Students self-register; admin seeded; one generic login error |
| Security | SEC-01 to 09, 14, 15 |
| Error scenarios | 409 email, 401 credentials or session, 403 role or origin, 429 |
| Dependencies | PLT |

```mermaid
flowchart LR
  V["Visitor"] --> R["Register"] --> L["Login"]
  L --> T["Access token and refresh cookie"]
  T --> G{"Role"}
  G -- admin --> A["Admin area"]
  G -- student --> S["Student area"]
  T --> E{"Token expired?"}
  E -- Yes --> F["Refresh"] --> T
  F -- Refused --> L
```

### 9.3 Course Management (CRS-001 to CRS-007)

| Item | Design |
|---|---|
| Objective | Admins maintain the catalogue |
| Responsibilities | Create, list, edit, status, soft delete, thumbnail, roster |
| Internal components | `courses.service`, `thumbnail.service`, `upload`, `course.serializer`; `CourseForm`, `ImageUpload`, `EnrolledStudentsTable` |
| Frontend | SCR-A02 to A05 |
| Backend | `modules/courses` |
| Database | `courses`; reads `enrollments`, `users` |
| API dependencies | E06 to E12 |
| Business rules | New course disabled; delete is soft; disable and delete block new activity |
| Security | SEC-07, 08, 10, 12, 13, 16 |
| Error scenarios | 400 fields or file, 404 deleted, 413; image failure after create keeps the course |
| Dependencies | AUTH; roster needs enrollments |

```mermaid
flowchart LR
  N["Create, disabled"] --> I{"Image?"}
  I -- Yes --> U["Upload"] --> EN["Enable"]
  I -- No --> EN
  EN <--> DIS["Disable"]
  EN --> DEL["Soft delete"]
  DIS --> DEL
```

### 9.4 Student Learning (STU-001 to STU-006)

| Item | Design |
|---|---|
| Objective | Students find courses, enroll and see progress |
| Responsibilities | Catalogue, detail, enroll, my courses, progress, dashboard |
| Internal components | `courses.service` (student queries), `enrollments.service`, `progress` (pure), `studentDashboard.service`; `CourseCard`, `EnrollButton`, `ProgressBar` |
| Frontend | SCR-S01 to S04 |
| Backend | `modules/courses`, `enrollments`, `dashboard` |
| Database | `courses`, `enrollments`; reads `tests`, `attempts` |
| API dependencies | E20 to E24 |
| Business rules | Only enabled courses can be enrolled; once; progress = finished tests ÷ (active tests ∪ attempted tests) |
| Security | SEC-07, 12, 16, 22 |
| Error scenarios | 404 unavailable, 409 enrolled, empty states, `percent: null` |
| Dependencies | CRS; progress needs TST and ATT |

```mermaid
flowchart LR
  C["Catalogue"] --> D["Detail"] --> E{"Enrolled?"}
  E -- No --> EN["Enroll"] --> M["My courses"]
  E -- Yes --> M
  M --> P["Progress"] --> DB["Dashboard"]
```

### 9.5 Test Authoring (TST-001 to TST-007)

| Item | Design |
|---|---|
| Objective | Admins build multiple-choice tests |
| Responsibilities | Test records, questions, options, correct answer, duration, activation |
| Internal components | `tests.service`, admin `test.serializer`; `TestForm`, `QuestionEditor` |
| Frontend | SCR-A06 to A09 |
| Backend | `modules/tests` |
| Database | `tests`; reads `courses` |
| API dependencies | E13 to E18, E06 for the course selector |
| Business rules | Inactive on create; 2 to 6 options, one correct; active needs a question; locked after first attempt; course fixed |
| Security | SEC-07, 08, 10, 11, 21, 22 |
| Error scenarios | 409 locked or incomplete, 400 per field, 413 |
| Dependencies | CRS; the lock flag is set by ATT |

```mermaid
flowchart LR
  C["Create inactive"] --> Q["Save questions"] --> A["Activate"]
  A <--> D["Deactivate"]
  A --> L["First attempt"] --> LK["Questions and duration locked"]
```

### 9.6 Test Taking and Results (ATT-001 to ATT-007)

| Item | Design |
|---|---|
| Objective | Each student takes a test once and sees a trustworthy score |
| Responsibilities | Availability, start, resume, answer, submit, expiry, result, history |
| Internal components | `attempts.service`, `scoring`, `deadline`, `expireOverdue`, student serializers; `CountdownTimer`, `QuestionCard`, `useCountdown` |
| Frontend | SCR-S05 to S08 |
| Backend | `modules/attempts` |
| Database | `attempts`; reads `tests`, `courses`, `enrollments`; sets `hasAttempts` |
| API dependencies | E25 to E30 |
| Business rules | BR-1 to BR-4, A2, A4, A5, A6, A19, A22 |
| Security | SEC-10 to 12, 21, 23, 24 |
| Error scenarios | Not enrolled, unavailable, already completed, late, network loss, session loss (G-03) |
| Dependencies | TST, STU |

```mermaid
stateDiagram-v2
  [*] --> in_progress : start
  in_progress --> in_progress : resume
  in_progress --> submitted : submit in time
  in_progress --> expired : deadline plus 30 s passed
  submitted --> [*]
  expired --> [*]
```

Expiry is lazy: `expireOverdue(scope)` runs before attempts are read (my tests, my courses, dashboards, history, result) and inside start and submit.

### 9.7 Admin Dashboard (DASH-001 to DASH-007)

| Item | Design |
|---|---|
| Objective | A quick view of platform activity |
| Responsibilities | Four totals, two recent lists |
| Internal components | `adminStats.service`; `StatCard`, `DataTable` |
| Frontend | SCR-A01 |
| Backend | `modules/dashboard` |
| Database | Counts and sorted queries on `users`, `courses`, `tests`, `attempts`, `enrollments` |
| API dependencies | E19 |
| Business rules | X-11, X-12, A15, A23 |
| Security | SEC-07, 12 |
| Error scenarios | 403; failure shows retry; empty system shows zeros |
| Dependencies | All modules |

```mermaid
flowchart LR
  R["GET stats"] --> X["Expire overdue"] --> P["Counts and two queries in parallel"] --> S["Serialize names"] --> UI["Cards and tables"]
```

---

## 10. Critical Business Workflows

Participants: **F** frontend, **API** routes and middleware, **S** service (business logic), **DB** MongoDB.

| Requested workflow | Diagram |
|---|---|
| Student: registration and login | SW-1 (details 8.2, 8.3) |
| Student: browsing, enrollment, enrolled courses | SW-2, SW-3, SW-4 |
| Student: available tests, start, answer | SW-5, SW-6, SW-7 |
| Student: submit, score, results and history | SW-8 (submit and scoring), SW-9 |
| Admin: login; create; update; enable or disable; students | AW-1 to AW-5 |
| Admin: create test; questions; activate; statistics | AW-6 to AW-9 |

### Student workflows

**SW-1 Registration and login**

```mermaid
sequenceDiagram
  participant F
  participant API
  participant S
  participant DB
  F->>API: POST /auth/register
  API->>S: Validated input
  S->>DB: Insert student with password hash
  S-->>F: 201
  F->>API: POST /auth/login
  S->>DB: Verify user, insert refresh token
  S-->>F: Access token and cookie
```

**SW-2 Browsing available courses**

```mermaid
sequenceDiagram
  participant F
  participant API
  participant S
  participant DB
  F->>API: GET /courses?page=1
  API->>S: Student id from token
  S->>DB: Enabled, non-deleted courses
  S->>DB: Own enrollments for those ids
  S-->>F: Courses with enrolled flag
```

**SW-3 Course enrollment**

```mermaid
sequenceDiagram
  participant F
  participant API
  participant S
  participant DB
  F->>API: POST /courses/id/enrollments
  API->>S: Student id, course id
  S->>DB: Find enabled, non-deleted course
  alt Not available
    S-->>F: 404
  else Available
    S->>DB: Insert enrollment
    alt Duplicate
      S-->>F: 409 ALREADY_ENROLLED
    else Inserted
      S-->>F: 201
    end
  end
```

**SW-4 Viewing enrolled courses**

```mermaid
sequenceDiagram
  participant F
  participant S
  participant DB
  F->>S: GET /me/courses
  S->>DB: Expire own overdue attempts
  S->>DB: Enrollments, courses, tests, attempts
  S->>S: Compute progress per course
  S-->>F: Courses with progress
```

**SW-5 Accessing available tests**

```mermaid
sequenceDiagram
  participant F
  participant S
  participant DB
  F->>S: GET /me/tests
  S->>DB: Expire own overdue attempts
  S->>DB: Enrolled available courses and running attempts
  S->>DB: Matching tests and own attempts
  S-->>F: Summaries with status, no questions
```

**SW-6 Starting a test**

```mermaid
sequenceDiagram
  participant F
  participant S
  participant DB
  F->>S: POST /tests/id/attempts
  S->>DB: Test, enrollment, own attempt
  alt Not enrolled
    S-->>F: 403
  else Running attempt in time
    S-->>F: 200 same attempt, answer-free questions
  else Finished
    S-->>F: 409
  else No attempt
    S->>S: Check availability
    alt Unavailable
      S-->>F: 404
    else Available
      S->>DB: Transaction, set hasAttempts and insert attempt
      S-->>F: 201 deadline and answer-free questions
    end
  end
```

**SW-7 Answering questions** (no server call)

```mermaid
sequenceDiagram
  actor U as Student
  participant F
  U->>F: Choose or change an option
  F->>F: Update local selections and count
  loop Every second
    F->>F: Remaining equals deadline minus server-adjusted now
  end
  alt Remaining reaches zero
    F->>F: Lock inputs and submit once
  end
```

**SW-8 Submitting and backend score calculation**

```mermaid
sequenceDiagram
  participant F
  participant API
  participant S
  participant DB
  F->>API: POST /attempts/id/submit with ids only
  API->>S: Validated answers
  S->>DB: Own attempt and its test
  S->>S: Check status and deadline plus 30 s
  alt Late
    S->>DB: Mark expired, score 0
    S-->>F: 409 ATTEMPT_EXPIRED
  else In time
    S->>S: Check ids belong to the test
    S->>S: Score equals count of correct selections
    S->>DB: Conditional update to submitted
    alt No match
      S-->>F: 409
    else Updated
      S-->>F: 200 score and review
    end
  end
```

**SW-9 Viewing results and history**

```mermaid
sequenceDiagram
  participant F
  participant S
  participant DB
  F->>S: GET /me/attempts
  S->>DB: Expire overdue, then own finished attempts
  S-->>F: History rows
  F->>S: GET /me/attempts/id
  S->>DB: Find by id and student id
  alt Not own or unknown
    S-->>F: 404
  else Finished
    S-->>F: Score and review
  end
```

### Admin workflows

**AW-1 Admin login**

```mermaid
sequenceDiagram
  participant F
  participant S
  participant DB
  F->>S: POST /auth/login
  S->>DB: Seeded admin record
  S->>S: Verify hash
  S-->>F: Token with role admin
  F->>F: Open /admin
```

**AW-2 Creating a course**

```mermaid
sequenceDiagram
  participant F
  participant S
  participant DB
  participant FS as Files
  F->>S: POST /admin/courses
  S->>DB: Insert with createdBy
  S-->>F: 201 course
  opt Image chosen
    F->>S: PUT thumbnail
    S->>FS: Write re-encoded WebP
    S->>DB: Save relative path
    S-->>F: 200 course
  end
```

**AW-3 Updating course details**

```mermaid
sequenceDiagram
  participant F
  participant S
  participant DB
  F->>S: PATCH /admin/courses/id
  S->>DB: Update non-deleted course with validators
  alt No match
    S-->>F: 404
  else Updated
    S-->>F: 200
  end
```

**AW-4 Enabling and disabling**

```mermaid
sequenceDiagram
  actor A as Admin
  participant F
  participant S
  participant DB
  A->>F: Toggle status
  opt Disabling
    F->>A: Confirm effects
  end
  F->>S: PATCH status
  S->>DB: Update status
  S-->>F: 200, switch changes only now
```

**AW-5 Viewing enrolled students**

```mermaid
sequenceDiagram
  participant F
  participant S
  participant DB
  F->>S: GET /admin/courses/id/students
  S->>DB: Course exists and not deleted
  S->>DB: Enrollments with name and email
  S-->>F: Paged list
```

**AW-6 Creating a test**

```mermaid
sequenceDiagram
  participant F
  participant S
  participant DB
  F->>S: GET /admin/courses for the selector
  F->>S: POST /admin/tests
  S->>DB: Course exists and not deleted
  S->>DB: Insert inactive test
  S-->>F: 201, open question builder
```

**AW-7 Adding questions and options**

```mermaid
sequenceDiagram
  participant F
  participant S
  participant DB
  F->>F: Edit list locally and validate
  F->>S: PUT /admin/tests/id/questions
  S->>S: Check ids and one correct option each
  S->>DB: Update where hasAttempts is false
  alt No match because locked
    S-->>F: 409 TEST_LOCKED
  else Saved
    S-->>F: 200 test
  end
```

**AW-8 Activating a test**

```mermaid
sequenceDiagram
  participant F
  participant S
  participant DB
  F->>S: PATCH status active
  S->>DB: Update where a first question exists
  alt No question
    S-->>F: 409 TEST_INCOMPLETE
  else Updated
    S-->>F: 200
  end
```

**AW-9 Viewing dashboard statistics**

```mermaid
sequenceDiagram
  participant F
  participant S
  participant DB
  F->>S: GET /admin/stats
  S->>DB: Expire all overdue attempts
  par Counts
    S->>DB: Students, courses, tests, attempts
  and Recent
    S->>DB: Latest 5 enrollments and submissions
  end
  S-->>F: Statistics
```

---

## 11. File Upload Architecture

Course thumbnails are required (FR-B4). Storage is the approved persistent volume; no cloud storage.

| Topic | Design |
|---|---|
| Flow | Create course, then `PUT …/thumbnail` as a second request |
| Who | Admin only; guards run before multer |
| Accepted types | JPEG, PNG, WebP, decided by decoding the content. SVG rejected |
| Size | 2 MB, one file, no extra fields; pixel limit of 24 million on `sharp` (proposed) |
| Processing | multer memory storage, then `sharp`: apply orientation, cover-crop to 800×450, encode WebP, metadata dropped |
| Naming | `courses/<random hex>.webp`. The client name is never used |
| Location | `UPLOAD_DIR` (volume); database stores the relative path |
| Access | Public `GET /uploads/...`, static, `X-Content-Type-Options: nosniff`, long cache (names never reused), no directory listing. A missing file gives 404, not the SPA |
| Update | Write new file, update database, then delete the old file |
| Delete | Soft-deleted courses keep their file. No remove-image control |
| Security | Re-encoding removes embedded content; random names prevent path traversal; files are public, so no private data belongs in them |

| Failure | Result |
|---|---|
| Not an image, no file | 400 `INVALID_FILE`; nothing written |
| Over 2 MB | 413 |
| Course missing | 404, checked before writing |
| Disk write fails | 500; database unchanged |
| Database update fails after write | Delete the new file; 500 |
| Old file delete fails | Log a warning; request succeeds |
| Upload fails after course creation | Course kept; the UI offers retry from edit |

---

## 12. Security Architecture

### 12.1 Controls

| Area | Design | Control |
|---|---|---|
| Password hashing | Argon2id with the parameters in 8.1 | SEC-01, 15 |
| JWT | Pinned HS256, issuer, audience, 15 minutes; secret of at least 32 random bytes | SEC-03 |
| Refresh token | Hashed, rotated, reuse revoked, HttpOnly Secure SameSite=Strict | SEC-04 |
| Role-based access | Router-level `requireRole` | SEC-06, 07 |
| Resource ownership | `studentId` from token in the filter | SEC-12 |
| Input validation | Zod strict objects, length limits, id format | SEC-08, 10, 11 |
| NoSQL injection | Typed schemas, `sanitizeFilter`, `strictQuery`, no `$where`, never pass raw input into a filter | SEC-10 |
| XSS | React escaping, no `dangerouslySetInnerHTML`, CSP, plain text only | SEC-16 |
| CSRF | Bearer header for the API; cookie endpoints use SameSite=Strict and an Origin check | SEC-05 |
| Headers | `helmet`: CSP `default-src 'self'`, `img-src 'self' blob: data:`, `style-src 'self' 'unsafe-inline'`; HSTS in production. Relax CSP only on the non-production docs route | SEC-18 |
| Rate limiting | Section 5.4 | SEC-14 |
| Uploads | Section 11 | SEC-13 |
| Secrets | Environment only; `.env` ignored; validated at start | SEC-20 |
| Error disclosure | Generic 500; no stack or database message | SEC-17 |
| Sensitive data | `passwordHash` unselectable; roster exposes name and email to admins only; statistics expose names only | SEC-12, 19 |
| Logging | Redact `authorization`, `cookie`, `set-cookie`, `password`, `accessToken`; never log bodies | SEC-19 |
| Database access | TLS, least-privilege user, IP access list | SEC-25 |
| Dependencies | Lockfile, `npm ci`, `npm audit`, `min-release-age=7` | SEC-26 |

### 12.2 Threats and mitigations

| Threat | Affected component | Risk | Mitigation | Verification |
|---|---|---|---|---|
| Password guessing | Login | High | Rate limit, Argon2id, generic error | TC-AUTH-05, 06 |
| Stolen database | `users` | High | Argon2id hashes; token hashes only | TC-AUTH-09 |
| Forged or altered token | API | High | Signature and claim verification | TC-AUTH-11 |
| Refresh token theft | Session | Medium | HttpOnly cookie, rotation, reuse revocation | TC-AUTH-07 |
| Role escalation at registration | E01 | High | Role not accepted | TC-AUTH-03 |
| Student calls admin API | Admin routes | High | Router guard | TC-AUTH-12, TC-DASH-04 |
| Reading another's results | E30 | High | Ownership filter, 404 | TC-ATT-10 |
| Submitting another's attempt | E28 | High | Ownership filter | TC-ATT-08 |
| Correct answers leaked early | E25 to E27, E30 | High | Separate serializer builds only allowed fields; DB projection excludes `isCorrect` | TC-ATT-04 |
| Score tampering | E28 | High | Server scoring; strict schema | TC-ATT-09 |
| Test without enrollment | E26, E27 | High | Enrollment check | TC-ATT-03 |
| Multiple submissions | E27, E28 | High | Unique index, conditional update | TC-ATT-06 |
| Extending time | Client clock | Medium | Server deadline | TC-ATT-12 |
| Operator injection | All inputs | High | Zod types, `sanitizeFilter` | TC-PLT-03 |
| Stored XSS | Titles, questions | Medium | Escaping, CSP | TC-PLT-07 |
| CSRF on refresh or logout | Cookie endpoints | Medium | SameSite, Origin | TC-AUTH-07 |
| Malicious upload | E11 | Medium | Decode and re-encode, limits | TC-CRS-04 |
| Oversized requests | Parsers | Low | Body limits | TC-PLT-07 |
| Secrets in repository or logs | Repo, logs | High | `.gitignore`, redaction, scan | TC-PLT-05 |
| Exposed database endpoint | Atlas | High if open | Static outbound IP in the access list | Deployment check |
| Vulnerable dependency | Build | Medium | Audit, lockfile | `npm audit` |
| Answers shared after finishing | Results | Accepted | None; follows A4 | Confirm A4 |
| Answers read through an expired attempt | E30 | Accepted | The student cannot take the test again | Confirm U-03 |

> **Security warning.** If the host gives no static outbound IP, the Atlas access list must be `0.0.0.0/0`. That exposes the database endpoint to the whole internet, protected only by the database credentials and TLS. Prefer a plan with a static IP before putting real data in it.

### 12.3 Test module: the five guarantees

1. **No answers before finishing.** Student queries exclude `questions.options.isCorrect`; the serializer lists allowed fields; an integration test searches the whole response for `isCorrect`.
2. **Scores only on the server.** The client sends ids; `scoring.js` reads correct options from the database.
3. **Enrollment checked** before summary, start and listing.
4. **One submission.** Unique `{studentId, testId}` plus a status-conditional update.
5. **Own results only.** Every attempt query includes the token's student id.

---

## 13. Error Handling, Logging and Observability

### 13.1 Classification

| Class | Source | Response | Log level |
|---|---|---|---|
| Expected client error | `AppError`, Zod | 4xx envelope | `info` (`warn` for 401 bursts and token reuse) |
| Known library error | Duplicate key 11000, CastError, Mongoose validation, multer, body parser | Mapped to 400, 409 or 413 | `info` |
| Unexpected | Anything else | 500, generic | `error` with stack |
| Fatal | Unhandled rejection, bad configuration | Process exits; platform restarts | `fatal` |

A duplicate key is mapped by the service that knows its meaning; the middleware fallback is 409.

### 13.2 Frontend presentation

| Error | Presentation |
|---|---|
| Field | Under the field; focus first |
| Form | Banner |
| Page load | Inline message with Retry |
| Mutation | Notification; input kept |
| Render crash | Route error boundary with "Reload" |
| Session lost | Login with message |

### 13.3 Logging and monitoring

| Topic | Design |
|---|---|
| Format | pino JSON; `pino-pretty` in development |
| Request log | Request id, method, path, status, duration, user id and role when known |
| Redaction | As in 12.1 |
| Security events | Failed login (no password), refresh reuse, role denial |
| Health | E31 |
| Monitoring | Platform logs and a free external uptime check. Sentry deferred. No metrics platform |

---

## 14. Testing Architecture

Test case IDs and expected outcomes are in [implementation-plan.md](implementation-plan.md) section 12. They are not repeated here.

### 14.1 Backend

| Kind | Tool | Covers |
|---|---|---|
| Unit | Vitest | `scoring`, `deadline`, `progress`, `pagination`, cookie options |
| Service | Vitest with real MongoDB | Conditional updates, transactions, concurrency |
| API integration | Vitest + Supertest on `createApp()` | Contracts, status codes, error envelope |
| Authentication | Same | TC-AUTH-01 to 11 |
| Authorization | Table-driven: every protected endpoint with no token, student, admin | TC-AUTH-12, T-087 |
| Database integration | Replica set | Unique indexes, duplicate handling, transaction |
| Business rules | Same | TC-CRS, TC-STU, TC-TST, TC-ATT, TC-DASH |
| Error handling | Same | Invalid requests and forced server error (TC-PLT-03, 04) |

### 14.2 Frontend

| Kind | Tool | Covers |
|---|---|---|
| Component | Vitest + Testing Library + jsdom | `QuestionCard` modes, `CountdownTimer`, `StateBoundary` |
| Form validation | Same | Register, course, question builder |
| Routing and access | Memory router | Guards and redirects (TC-AUTH-13) |
| API behaviour | MSW | Refresh once and retry (TC-AUTH-14, 15) |
| Loading and error states | MSW delays and failures | TC-PLT-01, TC-DASH-05 |

Mantine needs `matchMedia` and `ResizeObserver` stubs.

### 14.3 End-to-end scenarios

| ID | Scenario | Key assertion |
|---|---|---|
| E2E-1 | Student registers | Lands on login |
| E2E-2 | Student logs in | Student dashboard |
| E2E-3 | Student enrolls | Course in My courses |
| E2E-4 | Student takes a test | Result shown; second attempt refused |
| E2E-5 | Score calculation | Known answers give the known score |
| E2E-6 | Admin creates a course | Visible to students once enabled |
| E2E-7 | Admin creates a test | Active test visible to an enrolled student |
| E2E-8 | Admin views statistics | Totals reflect the actions above |

One Playwright journey can chain E2E-6, 7, 1 to 5, 8 (TC-INT-01).

### 14.4 Tools

Vitest 5, Supertest 7, Testing Library, user-event, jest-dom, jsdom, MSW, Playwright 1.x, Postman (for the submission collection). The brief names Jest only as one option.

### 14.5 Organisation

| Topic | Design |
|---|---|
| Folders | Unit and component tests beside source; API tests in `application/server/test/`; browser tests in `e2e/` |
| Test database | `elearn_test` on a replica set. Setup **refuses to clear a database whose name does not end in `_test`** |
| Isolation | Clear all collections before each test; run API test files one at a time |
| Mocking | No database mocks. MSW for the frontend. Inject `now` into time functions |
| Time boundaries | Exact +29 s and +31 s in unit tests with injected time; integration tests set `deadlineAt` well inside or outside the grace |
| Data factories | Plain functions: `makeUser`, `makeCourse`, `makeTest`, `makeAttempt`. No faker |
| Environment | `NODE_ENV=test`, a test-only secret, raised rate limits through `createApp` options; one limiter test uses real limits |
| CI | `npm ci`, lint, format check, tests with a MongoDB service started as a replica set, build, audit |
| Results | Commit a test report with command, date, pass and fail counts |

### 14.6 48-hour priority

Requires approval (ADR-12). No functional, business or security requirement is cut.

| Core (must ship) | Deferrable (only if time remains) |
|---|---|
| All FR, BR and SR items | Playwright automation: run E2E-1 to 8 by hand and record results |
| API tests for the brief's eight scenario groups | Most frontend tests, coverage target, `explain()` check |
| README, API documentation, Postman collection, test report | CI pipeline, Dockerfile for the app, hosting, backups |
| `docs/ai-usage.md` kept from the first hour | Refresh reuse revocation and multi-tab lock (rotation stays) |
| Git and GitHub from the first hour; screenshots or video | Unsaved-change warning, question reordering, Sentry |

The brief's deliverables do not include a hosted deployment.

Reuse revocation is part of approved control SEC-04, so deferring it is a security reduction. Keep it if at all possible.

Suggested time box (28 working hours, from the plan): setup and foundation 4, authentication 4, courses and enrollment 5, tests and attempts 8, dashboards 2, testing 3, documentation 2. Build in that order. Check real speed after authentication and report early what will be incomplete. This time box has not been shown to be achievable.

---

## 15. Deployment and Infrastructure Architecture

```mermaid
flowchart LR
  DEV["Developer"] -->|"push"| GH["GitHub"]
  GH -->|"CI passes, auto deploy"| RW
  USER["Browser"] -->|"HTTPS"| PROXY["Railway edge with TLS"]
  subgraph RW["Railway service, one instance"]
    NODE["Node 24: API and static SPA"]
    VOL[("Volume UPLOAD_DIR")]
    NODE --- VOL
  end
  PROXY --> NODE
  NODE -->|"TLS, IP access list"| ATLAS[("MongoDB Atlas 8.0")]
  NODE -->|"stdout JSON"| LOGS["Platform logs"]
  MON["Uptime monitor"] -->|"GET /api/health"| PROXY
```

### 15.1 Environments

| Item | Local development | Testing (local and CI) | Production |
|---|---|---|---|
| Frontend | Vite on 5173 with proxy | jsdom; built SPA for browser tests | Static build served by Express |
| Backend | `node --watch` on 4000 | In-process app | One Railway service |
| Database | Docker Compose `mongo:8.0` replica set; an Atlas free cluster also works | `elearn_test` replica set | Atlas |
| Files | `./uploads` | Temporary directory | Volume |
| `APP_ORIGIN` | `http://localhost:5173` | Test value | Public HTTPS URL |
| API docs | On | Off | Off |
| HTTPS | Not needed: browsers treat localhost as secure for `Secure` cookies (Safari may not) | n/a | Required |
| Logs | Pretty | Silent | JSON |

### 15.2 Production

| Topic | Design |
|---|---|
| Frontend and backend hosting | Same service; SPA fallback `/{*splat}` excluding `/api` and `/uploads` |
| Database hosting | Atlas, same region; user limited to this database |
| File storage | Railway volume; check write permission for the container user |
| Build | `npm ci`, `npm run build` (web), production dependencies only; multi-stage Dockerfile |
| Pre-deploy | `npm run db:indexes`; run `npm run db:seed` once |
| Configuration | `NODE_ENV=production`, secrets in Railway variables, `trust proxy` 1, graceful shutdown |
| CORS | **Not configured.** One origin |
| HTTPS | Managed by Railway |
| Logging | stdout JSON |
| Backups | Atlas backups on a paid tier; otherwise scheduled `mongodump`. Volume backed up separately. Test one restore |
| Limits | One instance only, because of in-memory rate limits and a local volume |

Railway pricing, volume behaviour, static outbound IP and Atlas free-tier limits were **not checked**.

---

## 16. Environment and Configuration Management

### 16.1 Variables

The frontend needs none.

| Variable | Side | Required | Default | Purpose | Example placeholder |
|---|---|---|---|---|---|
| `NODE_ENV` | Backend | Yes | none | `development`, `test`, `production` | `development` |
| `PORT` | Backend | No | `4000` | Listen port | `4000` |
| `APP_ORIGIN` | Backend | Yes | none | Allowed origin for cookie endpoints | `http://localhost:5173` |
| `MONGODB_URI` | Backend | Yes | none | Database connection (secret) | `mongodb://127.0.0.1:27017/elearn?directConnection=true` |
| `JWT_ACCESS_SECRET` | Backend | Yes | none | Signs access tokens (secret, at least 32 characters) | `replace-with-random-value` |
| `ACCESS_TOKEN_TTL` | Backend | No | `15m` | Access token life | `15m` |
| `REFRESH_TOKEN_TTL_DAYS` | Backend | No | `7` | Refresh token life | `7` |
| `UPLOAD_DIR` | Backend | No in development, yes in production | `./uploads` | Thumbnail folder | `/data/uploads` |
| `LOG_LEVEL` | Backend | No | `info` | Log verbosity | `info` |
| `ADMIN_EMAIL` | Seed script | Yes for seed | none | First admin | `admin@example.test` |
| `ADMIN_PASSWORD` | Seed script | Yes for seed | none | First admin password (secret) | `set-a-strong-password` |
| `SENTRY_DSN`, `VITE_SENTRY_DSN` | Both | No | unset | Deferred error tracking | |

### 16.2 `.env.example`

```ini
NODE_ENV=development
PORT=4000
APP_ORIGIN=http://localhost:5173
MONGODB_URI=mongodb://127.0.0.1:27017/elearn?directConnection=true
JWT_ACCESS_SECRET=replace-with-at-least-32-random-characters
ACCESS_TOKEN_TTL=15m
REFRESH_TOKEN_TTL_DAYS=7
UPLOAD_DIR=./uploads
LOG_LEVEL=info
ADMIN_EMAIL=admin@example.test
ADMIN_PASSWORD=set-a-strong-password
```

Generate a secret:

```powershell
node -e "console.log(require('node:crypto').randomBytes(32).toString('base64url'))"
```

### 16.3 Management

| Topic | Rule |
|---|---|
| Secrets | Never in git, logs, frontend bundle, AI prompts or screenshots |
| Loading | `node --env-file-if-exists=<root>/.env`; the platform supplies variables in production |
| Validation | `config/env.js` parses with Zod; only reader of `process.env` |
| Startup | On invalid input, print the variable names (not values) and exit 1 |
| Separation | Different database and secret per environment |
| Safe defaults | Docs off unless development; secure cookie flags always on; log level `info` |
| Placeholder guard | In production, refuse to start if the secret equals the example text |

---

## 17. Non-Functional Requirements

The requirements give **no numeric targets**. Numbers marked "proposed" are suggestions, not commitments.

| Quality | Expectation | Source | Proposed target | Verification |
|---|---|---|---|---|
| Security | Controls SEC-01 to 26 | SR-1 to 9 | All security tests pass | Section 14 |
| Maintainability | Feature modules, lint, format | TR-F3, evaluation criteria | Zero lint errors | CI or local run |
| Responsiveness | Usable on phone to desktop | TR-F2 | 360, 768, 1280 px (proposed) | TC-PLT-02 |
| Performance | Efficient queries | TR-D5 | List responses under 500 ms at seed scale (proposed) | Timing and `explain()` |
| Scale | Small | A9 | Hundreds of users, one instance (assumed) | Not tested |
| Reliability | No double submission or lost scores after acceptance | BR-1, TR-D4 | Concurrency tests pass | TC-ATT-06, TC-STU-04 |
| Availability | Not stated | none | No target | Uptime check only |
| Data consistency | Unique indexes, conditional updates | TR-D3, D4 | As 6.5 | Tests |
| Error handling | One envelope, UI states | TR-B5, F6 | Every data view has four states | TC-PLT-01 |
| Testability | Pure logic, app factory | NF-2 | 80% lines on API modules (deferrable) | Coverage report |
| Accessibility | Labels, keyboard, focus, announcements | A12 | WCAG 2.1 AA basics (assumed) | Manual check |
| Browsers | Not stated | A12 | Current Chrome, Edge, Firefox, Safari (assumed) | Manual check |

---

## 18. Architecture Decision Records

"Approved" means the decision is in the technology blueprint you supplied. "Proposed" needs your approval.

### ADR-01 Architecture pattern

| Field | Description |
|---|---|
| Decision | Modular monolith, one deployable service |
| Context | Small domain, one developer |
| Options considered | Monolith, microservices, serverless |
| Selected option | Modular monolith |
| Rationale | Least infrastructure; transactions stay local |
| Trade-offs | Simple to run and debug; parts cannot scale or deploy separately |
| Status | Approved |

### ADR-02 Frontend framework and language

| Field | Description |
|---|---|
| Decision | React with Vite, JavaScript ESM, Mantine |
| Context | MERN preference; pages behind login |
| Options considered | Next.js; TypeScript; other UI libraries |
| Selected option | Vite SPA in JavaScript |
| Rationale | No server rendering need; requirement asks for JavaScript |
| Trade-offs | Simple build; fewer compile-time checks |
| Status | Approved |

### ADR-03 Database and modeling

| Field | Description |
|---|---|
| Decision | MongoDB 8.0 with Mongoose; embed questions and answers, reference the rest |
| Context | Owner chose MongoDB; data is relational |
| Options considered | MySQL; all-referenced; all-embedded |
| Selected option | Hybrid |
| Rationale | Bounded data is read with its parent; growing data stays separate |
| Trade-offs | Fast reads; no foreign keys; transactions need a replica set |
| Status | Approved |

### ADR-04 API style

| Field | Description |
|---|---|
| Decision | REST and JSON, `/api/v1`, one envelope |
| Context | RESTful API is required |
| Options considered | REST, GraphQL, RPC |
| Selected option | REST |
| Rationale | Required, and easy to document and test |
| Trade-offs | Plain tooling; some screens need purpose-built endpoints |
| Status | Approved |

### ADR-05 Authentication strategy

| Field | Description |
|---|---|
| Decision | 15-minute JWT in memory; rotating hashed refresh token in a cookie |
| Context | JWT required; secure token handling |
| Options considered | Long JWT in `localStorage`; server sessions |
| Selected option | Access and refresh pair |
| Rationale | Limits token theft by script; allows revocation |
| Trade-offs | More logic; access token valid up to 15 minutes after logout |
| Status | Approved |

### ADR-06 State management

| Field | Description |
|---|---|
| Decision | TanStack Query for server data, Context for auth, form library for forms |
| Context | Avoid duplicated server data |
| Options considered | Redux Toolkit, Zustand |
| Selected option | No global store |
| Rationale | Little client-only state exists |
| Trade-offs | Fewer parts; revisit if client state grows |
| Status | Approved |

### ADR-07 Validation

| Field | Description |
|---|---|
| Decision | Zod schemas in a shared package; Mongoose rules behind |
| Context | Both sides must validate |
| Options considered | Separate schemas; Joi; express-validator |
| Selected option | Shared Zod |
| Rationale | One definition of every limit |
| Trade-offs | Consistent; couples both apps to one package |
| Status | Approved |

### ADR-08 File storage

| Field | Description |
|---|---|
| Decision | Local persistent volume |
| Context | One thumbnail per course |
| Options considered | Cloudinary, S3, database storage |
| Selected option | Volume |
| Rationale | No extra service |
| Trade-offs | Cheap; single instance; separate backup |
| Status | Approved |

### ADR-09 Testing strategy

| Field | Description |
|---|---|
| Decision | Vitest, Supertest against a real replica set, Testing Library, MSW, Playwright |
| Context | Tests and results are deliverables |
| Options considered | Jest; in-memory fakes |
| Selected option | Vitest with real database |
| Rationale | Index and transaction behaviour is the thing being tested |
| Trade-offs | Real confidence; needs a database to run tests |
| Status | Approved |

### ADR-10 Deployment

| Field | Description |
|---|---|
| Decision | One Railway service plus Atlas, same origin |
| Context | Demo-scale demo |
| Options considered | Split static and API hosting; own server |
| Selected option | Single service |
| Rationale | No CORS, one pipeline |
| Trade-offs | Simple; no CDN; web and API deploy together |
| Status | Approved |

### ADR-11 Attempt expiry

| Field | Description |
|---|---|
| Decision | Lazy expiry on read and write |
| Context | Abandoned attempts must close |
| Options considered | Scheduled job; TTL index |
| Selected option | `expireOverdue(scope)` |
| Rationale | No scheduler to run |
| Trade-offs | Stored status can lag until next read |
| Status | Approved |

### ADR-12 48-hour scope tiers

| Field | Description |
|---|---|
| Decision | Defer engineering extras listed in 14.6 |
| Context | 199-hour estimate against a 48-hour limit |
| Options considered | Build everything; cut requirements; cut extras |
| Selected option | Cut extras first |
| Rationale | Requirements and deliverables are what is assessed |
| Trade-offs | Shippable scope grows; weaker automation and, if reuse detection is deferred, weaker session security. Extras alone may not close the gap |
| Status | Proposed |

### ADR-13 Expiry index

| Field | Description |
|---|---|
| Decision | Add `attempts {status:1, deadlineAt:1}` |
| Context | Admin statistics expire all overdue attempts |
| Options considered | No index; this index |
| Selected option | Add it |
| Rationale | Avoids scanning all attempts |
| Trade-offs | Slightly slower writes |
| Status | Proposed |

### ADR-14 API documentation and client

| Field | Description |
|---|---|
| Decision | `zod-openapi` and Scalar mandatory; commit the generated `openapi.json`; Postman replaces Bruno |
| Context | Project deliverables |
| Options considered | Hand-written docs; keep Bruno |
| Selected option | Generated docs and Postman |
| Rationale | Meets the deliverable wording. Postman can import the OpenAPI file |
| Trade-offs | Little extra work; generation must be kept current |
| Status | Proposed |

### ADR-15 Concurrency by conditional update

| Field | Description |
|---|---|
| Decision | Express lock, activation and completeness rules as update filters; `hasAttempts` set without timestamp change |
| Context | Admin edits and student starts can overlap |
| Options considered | Read then write; application locks; filtered updates |
| Selected option | Filtered updates and two transactions |
| Rationale | The database decides races |
| Trade-offs | A failed update needs a second read to choose the error code |
| Status | Proposed |

---

## 19. Architecture-to-Requirement Traceability

Requirement texts are in [implementation-plan.md](implementation-plan.md) section 1.3; the security and test columns come from its section 13. Screen names omit the `SCR-` prefix. Endpoints are the E-numbers of section 7.2.

| Requirement | User flow | Frontend | Backend module | API | Database | Security | Test |
|---|---|---|---|---|---|---|---|
| FR-A1 | F-01 | P01, P02, AuthProvider | auth, users | E01, E02 | users, refreshTokens | SEC-02, 09, 14, 15 | TC-AUTH-01 to 06 |
| FR-A2 | F-02 | RequireRole | users, seed | E01, E05 | users | SEC-07, 08 | TC-AUTH-10, 12 |
| FR-A3 | F-02 | AuthProvider, apiClient | auth | E02, E03, E04 | refreshTokens | SEC-03, 04 | TC-AUTH-04, 07, 08 |
| FR-A4 | F-01 | P02 | auth, lib/password | E01, E02 | users | SEC-01, 19 | TC-AUTH-09 |
| FR-A5 | F-02 | RequireRole, layouts | middleware/auth, routers | E06 to E30 | users | SEC-06, 07 | TC-AUTH-11 to 13 |
| FR-A6 | F-02 | apiClient, G01 | middleware/error | All | none | SEC-17 | TC-AUTH-14, 15 |
| FR-B1 | F-07 | A03, CourseForm | courses | E07 | courses | SEC-07, 08, 10 | TC-CRS-01, 02 |
| FR-B2 | F-08 | A04, CourseForm | courses | E08, E09 | courses | SEC-07, 08 | TC-CRS-06, 09 |
| FR-B3 | F-08 | A02, ConfirmDialog | courses | E10 | courses | SEC-07, 22 | TC-CRS-08, TC-INT-03 |
| FR-B4 | F-07 | CourseForm, ImageUpload | courses, thumbnail.service | E07, E09, E11 | courses | SEC-13, 16 | TC-CRS-02 to 04 |
| FR-B5 | F-08 | A02, DataTable | courses | E06 | courses, enrollments | SEC-07 | TC-CRS-05 |
| FR-B6 | F-08 | StatusSwitch | courses | E09 | courses | SEC-07 | TC-CRS-07, TC-INT-02 |
| FR-B7 | F-08 | A05, EnrolledStudentsTable | courses, enrollments | E12 | enrollments, users | SEC-07, 12 | TC-CRS-10 |
| FR-C1 | F-03 | S02, CourseCard | courses | E20 | courses, enrollments | SEC-07 | TC-STU-01 |
| FR-C2 | F-03 | S03 | courses | E21 | courses | SEC-12 | TC-STU-02 |
| FR-C3 | F-03 | EnrollButton | enrollments | E22 | enrollments | SEC-12, 22 | TC-STU-03 to 05 |
| FR-C4 | F-03 | S04 | enrollments | E23 | enrollments, courses | SEC-12 | TC-STU-06 |
| FR-C5 | F-03 | ProgressBar | dashboard/progress | E21, E23, E24 | tests, attempts | SEC-12 | TC-STU-07, 08 |
| FR-C6 | F-03 | S01, StatCard | dashboard | E24 | enrollments, attempts | SEC-07, 12 | TC-STU-09 |
| FR-D1 | F-09 | A06, A07, A08, TestForm | tests | E13 to E17 | tests | SEC-07, 22 | TC-TST-01, 02 |
| FR-D2 | F-09 | A09, QuestionEditor | tests | E15, E18 | tests.questions | SEC-10, 11 | TC-TST-03, 08 |
| FR-D3 | F-09 | A09, QuestionEditor | tests | E15, E18 | tests.questions | SEC-10 | TC-TST-04 |
| FR-D4 | F-09 | A09, QuestionEditor | tests | E15, E18 | tests.questions | SEC-21 | TC-TST-05 |
| FR-D5 | F-09, F-05 | TestForm, CountdownTimer | tests, attempts/deadline | E14, E16, E27, E28 | tests, attempts | SEC-24 | TC-TST-06, TC-ATT-12, 14 |
| FR-D6 | F-09 | StatusSwitch | tests | E16 | tests | SEC-07 | TC-TST-07 |
| FR-D7 | F-04 | S05 | attempts | E25, E26 | tests, attempts, enrollments | SEC-23 | TC-ATT-01, 16 |
| FR-D8 | F-04 | S06, StartDialog | attempts | E27 | attempts, tests | SEC-21, 23 | TC-ATT-02, 03, 15 |
| FR-D9 | F-05 | QuestionCard answer mode | attempts | E28 | attempts.answers | SEC-21 | TC-ATT-13 |
| FR-D10 | F-05 | S06 | attempts | E27, E28 | attempts | SEC-10, 12, 24 | TC-ATT-05 to 08 |
| FR-D11 | F-05, F-06 | S07 | attempts/scoring | E28, E30 | attempts | SEC-24 | TC-ATT-09, 10 |
| FR-D12 | F-06 | S08, S07 | attempts | E29, E30 | attempts, tests, courses | SEC-12 | TC-ATT-10, 11 |
| BR-1 | F-05 | S06 | attempts | E27, E28 | attempts | SEC-22, 24 | TC-ATT-06 |
| BR-2 | F-04 | QuestionCard answer mode | attempts/serializer | E25 to E27, E30 | tests | SEC-21 | TC-ATT-04 |
| BR-3 | F-05, F-06 | S07 | attempts/scoring | E28, E30 | attempts | SEC-24 | TC-ATT-09 |
| BR-4 | F-04 | S05 | attempts, enrollments | E25 to E27 | enrollments | SEC-23 | TC-ATT-01, 03 |
| FR-E1 | F-10 | A01, StatCard | dashboard | E19 | users, courses, tests, attempts | SEC-07 | TC-DASH-01, 04 |
| FR-E2 | F-10 | A01, StatCard | dashboard | E19 | users, courses, tests, attempts | SEC-07 | TC-DASH-01, 04 |
| FR-E3 | F-10 | A01, StatCard | dashboard | E19 | users, courses, tests, attempts | SEC-07 | TC-DASH-02 |
| FR-E4 | F-10 | A01, StatCard | dashboard | E19 | users, courses, tests, attempts | SEC-07 | TC-DASH-02 |
| FR-E5 | F-10 | A01, DataTable | dashboard | E19 | enrollments | SEC-12 | TC-DASH-03 |
| FR-E6 | F-10 | A01, DataTable | dashboard | E19 | attempts | SEC-12 | TC-DASH-03 |
| FR-E7 | F-10 | A01 | dashboard | E19 | none | SEC-07 | TC-DASH-05 |
| TR-F1 | All | application/client | none | none | none | SEC-16 | TC-INT-01 |
| TR-F2 | All | Layouts, components/ | none | none | none | none | TC-PLT-02 |
| TR-F3 | All | Layouts, components/ | none | none | none | none | TC-PLT-02 |
| TR-F4 | F-01, F-07, F-09 | Forms, shared schemas | packages/shared | Write endpoints | none | SEC-10 | TC-PLT-01 |
| TR-F5 | All | apiClient, StateBoundary | lib/respond | All | none | SEC-03 | TC-PLT-01, TC-INT-01 |
| TR-F6 | All | apiClient, StateBoundary | lib/respond | All | none | SEC-17 | TC-PLT-01, TC-DASH-05 |
| TR-B1 | All | apiClient | app.js | E01 to E31 | all | SEC-18 | TC-INT-01 |
| TR-B2 | F-02 | apiClient | middleware/auth, lib/jwt | E05 to E30 | users | SEC-03, 06 | TC-AUTH-11 |
| TR-B3 | F-02 | RequireRole, layouts | middleware/auth, routers | E06 to E30 | users | SEC-07 | TC-AUTH-12 |
| TR-B4 | All forms | Forms | middleware/validate | All with input | all | SEC-10, 11 | TC-PLT-03, 07 |
| TR-B5 | All | errors, StateBoundary | middleware/error | All | none | SEC-17 | TC-PLT-04 |
| TR-B6 | All | none | middleware/ | All | none | SEC-14, 18, 26 | TC-PLT-04, 07, TC-AUTH-06 |
| TR-D1 | All | none | models, db/ | All | all | SEC-22, 25 | TC-PLT-06 |
| TR-D2 | All | none | models, db/ | All | all | SEC-10 | TC-PLT-03, TC-TST-05 |
| TR-D3 | F-01, F-03, F-04 | none | models | E01, E22, E27 | users, enrollments, attempts | SEC-09, 22 | TC-AUTH-02, TC-STU-04, TC-ATT-06 |
| TR-D4 | All | none | models, db/ | All | all | SEC-22 | TC-TST-08, TC-INT-03 |
| TR-D5 | All | none | models, db/ | All | all | none | TC-PLT-06 |
| SR-1 | F-01 | P02 | auth, lib/password | E01, E02 | users | SEC-01 | TC-AUTH-09 |
| SR-2 | All forms | Forms | middleware/validate | All with input | all | SEC-10, 16 | TC-PLT-03, 07 |
| SR-3 | F-02 | apiClient | middleware/auth, lib/jwt | E05 to E30 | users | SEC-06 | TC-AUTH-11 |
| SR-4 | F-02 | RequireRole, layouts | middleware/auth, routers | E06 to E30 | users | SEC-07 | TC-AUTH-12, 13 |
| SR-5 | F-02 | RequireRole, layouts | middleware/auth, routers | E06 to E30 | users | SEC-07 | TC-AUTH-12, TC-DASH-04 |
| SR-6 | F-04 | QuestionCard answer mode | attempts/serializer | E25 to E27, E30 | tests | SEC-21 | TC-ATT-04 |
| SR-7 | F-06 | none | services (ownership) | E23, E24, E29, E30 | attempts, enrollments | SEC-12, 23, 25 | TC-ATT-08, 10, TC-STU-06 |
| SR-8 | none | none | config/env | none | none | SEC-19, 20 | TC-PLT-05 |
| SR-9 | F-02 | AuthProvider, apiClient | auth | E02, E03, E04 | refreshTokens | SEC-03, 04, 05 | TC-AUTH-07, 08 |
| NF-1 | none | none | Process, docs/ai-usage.md | none | none | none | Review of `docs/ai-usage.md` |
| NF-2 | All | Tests | test/, e2e/ | All | all | none | TC-INT-01 |

Brief-only deliverables (AD-1 to AD-9) are mapped in section 20.

Requirements without a settled solution:

| Requirement | Why |
|---|---|
| FR-C5 | "Learning progress" is undefined; the design assumes test completion (U-02) |
| NF-1 | A working process, not an architecture element; met only if `docs/ai-usage.md` is kept |
| NF-2 | Met only when the software runs and the tests pass; design cannot prove it |

---

## 20. Important Implementation Notes

1. Express 5: `req.query` is read only, so `validate()` writes `req.valid`. `req.body` may be `undefined`. The wildcard is `/{*splat}`.
2. With `sanitizeFilter`, wrap your own operators (`$in`, `$lt`, `$or` values) in `mongoose.trusted()`; otherwise queries silently match nothing useful. Test each such query.
3. Transactions need a replica set everywhere. Never run operations in parallel inside one transaction.
4. Do not trim passwords.
5. Register `/me/...` and `/tests/...` on the student router only; an admin gets 403.
6. Student serializers build objects field by field. Never spread a database document.
7. Use `lean()` for reads and map `_id` to `id` in serializers.
8. Mount the 1 MB question parser before the global parser.
9. Run `npm run db:indexes` before the first test run: the duplicate rules depend on the indexes.
10. Compute the countdown from `deadlineAt - (Date.now() + serverOffset)`, never by decrementing a counter.
11. The submit call must not be cancelled by navigation.
12. Keep all `@mantine/*` packages on one version.
13. For AI agents: implement one task ID at a time, name the endpoint contract (E-number) and test cases in the prompt, review the output, and record corrections in `docs/ai-usage.md`.

14. Prove early, with a test, that many students starting the same test at once all succeed. The no-op `hasAttempts` update is expected not to cause write conflicts; this has not been run.

Build order: shared constants and schemas, API foundation, authentication, courses, enrollment, tests, attempts, dashboards, then documents. Within each: model, service, route, API test, screen.

Submission deliverables and where they come from:

| ID | Deliverable | Location |
|---|---|---|
| AD-1 | Frontend and backend source | `application/` |
| AD-2 | Database models | `application/server/src/modules/**/*.model.js` |
| AD-3 | API documentation | `docs/api/openapi.json`, from section 7 |
| AD-4 | Postman collection | `docs/api/elearning.postman_collection.json` |
| AD-5 | Test cases and results | `docs/test-report.md` |
| AD-6 | README: overview, stack, prerequisites, install, environment, database, run frontend, run backend, endpoints, tests | `README.md` |
| AD-7 | AI workflow: tool and version, initial, follow-up, debugging and testing prompts, corrected AI errors | `docs/ai-usage.md` |
| AD-8 | GitHub repository link | Submission |
| AD-9 | Screenshots or demo video | `docs/screenshots/` |

---

## 21. Quality Validation

### 21.1 Architecture review

This is a desk review by the author. Nothing has been built or run.

| # | Check | Result | Note |
|---|---|---|---|
| 1 | Every functional requirement covered | Pass | Section 19; FR-C5 rests on assumption A3 |
| 2 | Every user flow implemented | Pass | F-01 to F-10 map to sections 7, 10 |
| 3 | Frontend and backend separated | Pass | Sections 4, 5 |
| 4 | Database relationships correct | Pass on review | Not run against a database |
| 5 | API contracts complete and consistent | Pass | 31 endpoints, each with a contract |
| 6 | Authentication and authorization secure | Pass by design | 15-minute residual token; no account disabling |
| 7 | Critical rules enforced on the backend | Pass | Section 5.5 |
| 8 | Students see only their own data | Pass by design | Verify TC-ATT-08, 10, TC-STU-06 |
| 9 | Correct answers protected | Pass by design | Visible after finishing, including expiry (U-03) |
| 10 | Duplicate enrollment and submission prevented | Pass by design | Verify TC-STU-04, TC-ATT-06 |
| 11 | Major error scenarios covered | **Partial** | Session loss or reload during a test loses answers (G-03, G-04) |
| 12 | Testable | Pass | Section 14 |
| 13 | Deployable | **Not verified** | Host and Atlas limits unchecked |
| 14 | No unnecessary complexity | Pass | Reuse detection and the tab lock are the most intricate parts |
| 15 | Consistent with approved stack | Pass | ADR-12 to ADR-15 are proposed and await approval |
| 16 | Buildable within 48 hours | **Fail** | 199-hour estimate |

### 21.2 Failed checks, risks and corrections

| Risk | Effect | Recommended correction |
|---|---|---|
| Check 16: time | Incomplete submission | Approve 14.6; build in order; measure after authentication; tell the assessor early |
| Check 11: lost answers | A student loses a one-time attempt | Accept and warn in the UI, or approve autosave (changes A5, adds an endpoint) |
| Check 13: deployment untested | Late surprises | Trial deploy early, or ship without hosting |
| Open Atlas access list | Exposed database endpoint | Static outbound IP |
| AI-generated code with security faults | Leaks or bypass | Review each task; run TC-ATT-04 and the role matrix |
| Unconfirmed assumptions | Rework | Answer U-02 to U-05 before building tests and attempts |
| Mongoose filter sanitizing surprises | Wrong query results | Note 2; test each operator query |

Missing decisions: all rows of 21.3 marked "Yes".

### 21.3 Unresolved decisions

| ID | Issue | Why it matters | Options | Recommendation | Confirm |
|---|---|---|---|---|---|
| U-01 | 48-hour limit against the estimate | Delivery | Cut extras; cut requirements; extend time | Cut extras (ADR-12) | **Yes** |
| U-02 | Meaning of "learning progress" (A3) | May need a lesson module | Test-based; lessons | Test-based | **Yes** |
| U-03 | Correct answers shown after finishing, also after expiry (A4) | Answers can be shared; an abandoned attempt reveals them | Show always; only when submitted; never | Show when finished | **Yes** |
| U-04 | Answer type and marks (A2) | Schema and scoring | Single; multiple; weighted | One correct, 1 mark, no pass mark | **Yes** |
| U-05 | No answer autosave (A5, G-03) | Lost work | Accept; autosave endpoint | Accept for the brief | **Yes** |
| U-06 | How admins are created (A1) | Access | Seed; admin screen | Seed | Yes |
| U-07 | Course and test deletion (A7) | History | Soft; hard | Soft | Yes |
| U-08 | Running attempt after disable or delete (A6, A19) | Fairness | Allow; block | Allow | Yes |
| U-09 | Tests of deleted courses in totals and lists (X-11) | Dashboard figures | Include; exclude | Include unless the test is deleted | Yes |
| U-10 | Deleted-course enrollments in recent list (X-12) | Dashboard content | Show; hide | Show | Yes |
| U-11 | Postman and mandatory API docs (ADR-14) | Changes approved tools | Adopt; keep Bruno | Adopt | Yes |
| U-12 | Extra index (ADR-13) and filtered-update concurrency design (ADR-15) | Adds to the approved design | Adopt; skip | Adopt | Yes |
| U-13 | Hosting, budget, static IP (A11) | Security and cost | Railway; other; none | Railway with static IP, or no hosting | Yes |
| U-14 | Does each refresh extend the 7 days? | Session length | Sliding; fixed from login | Sliding | Yes |
