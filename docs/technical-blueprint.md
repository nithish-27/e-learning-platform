# E-Learning Application: Technical Implementation Blueprint

Source: the project requirements. Package versions were read from the npm registry on 2026-12-04.

**Stack in one line:** React 19 + Vite + Mantine SPA, Express 5 REST API, MongoDB 8.0 with Mongoose, JavaScript (ESM) on Node.js 24 LTS, npm workspaces, deployed as one service on Railway with the database on MongoDB Atlas.

> **[Section 14](#14-differences-in-the-extended-brief):** an extended brief states a 48-hour deadline and extra deliverables that the base requirements do not contain.

Items marked **(A1)**, **(A2)** and so on are assumptions listed in [section 12](#12-missing-information-and-assumptions). Confirm them before implementation.

---

## 1. Technical Requirements Analysis

| Area | What the application needs |
|---|---|
| Modules | Auth and roles, course management, student dashboard, online tests, admin dashboard |
| Frontend | Two role-specific areas, CRUD forms, a nested form (questions and options), timed test screen, paginated tables, stat cards, responsive layout |
| Backend | REST CRUD, enrollment, timed attempts, server-side scoring, aggregate statistics |
| Data | Strongly relational: user, enrollment, course, test, question, option, attempt, answer |
| Integrity | One enrollment per student per course. One attempt per student per test. Scoring and submission are atomic. |
| Auth | JWT, password hashing, Admin and Student roles, ownership checks |
| Files | Course thumbnail images only |
| Integrations | None |
| Real-time | None. The test timer runs in the browser and the server enforces the deadline. |
| Email, background jobs | None |
| Charts, rich text | None. "Basic statistics" is met by stat cards and two recent-activity tables. |
| Performance | Small scale (A9). Indexed queries and pagination are enough. |

**Out of scope on purpose:** Redis, queues, WebSockets, microservices, object storage, global state library, charts, email.

## 2. Technology Evaluation

| Decision | Options considered | Selected | Reason |
|---|---|---|---|
| Frontend framework | Vite + React, Next.js | **React with Vite** | Every page except login and register is behind auth. No SEO or SSR need. A separate Express API is required, so Next.js server features would duplicate it. |
| Language | JavaScript, TypeScript | **JavaScript (ES2022+, ESM)** | The requirement asks for JavaScript. Zod validates data at runtime on both sides. Trade-off: no compile-time type checks. |
| Backend framework | Express, Fastify, NestJS | **Express 5** | Preferred by the requirement. Express 5 forwards rejected promises to the error handler. NestJS is too heavy here. |
| Database | MySQL, MongoDB | **MongoDB 8.0** | Owner decision; completes the MERN stack. See section 5. |
| Data access | Mongoose, native driver, Prisma | **Mongoose 9** | Schemas, validation, indexes and transactions in plain JavaScript. |
| UI | Mantine, MUI, shadcn/ui, Bootstrap, Tailwind | **Mantine 9** | One library gives components, forms, modals and notifications in plain JavaScript. Fewer dependencies than shadcn/ui. |
| Styling | Tailwind, CSS Modules, CSS-in-JS | **Mantine style props + CSS Modules** | CSS3 requirement is met without a second styling system. |
| Client state | Redux Toolkit, Zustand, Context | **React Context (auth only)** | All other state is server data or local form state. |
| Server state | TanStack Query, SWR, manual | **TanStack Query 5** | Loading, error, cache invalidation. |
| HTTP client | Axios, fetch | **fetch** with a small wrapper | No dependency needed for an auth header and one refresh retry. |
| Forms | React Hook Form, Mantine Form | **@mantine/form** | Built-in list fields and Zod 4 support through `schemaResolver`. |
| JWT library | jsonwebtoken, jose, Passport | **jose** | Maintained, no dependencies. Passport adds nothing for one login method. |
| Password hashing | bcrypt, argon2 | **argon2 (Argon2id)** | OWASP first choice. |
| Linting and format | ESLint + Prettier, Biome | **ESLint 10 + Prettier** | Official React Hooks rules. |

## 3. Finalized Technology Stack

### A. Frontend

| Category | Selection |
|---|---|
| Framework | React 19.3 |
| Language | JavaScript (JSX, ESM) |
| Build and dev server | Vite 8 |
| UI components | Mantine 9 |
| Styling | Mantine theme + CSS Modules, `postcss-preset-mantine` |
| Client state | React Context |
| Server state | TanStack Query 5 |
| Routing | React Router 8 (`createBrowserRouter`, lazy admin and student areas) |
| Forms and validation | `@mantine/form` + Zod 4 |
| HTTP | Native `fetch` |
| Tables | Mantine `Table` + `Pagination` (server-side paging) |
| Charts | None |
| Date and time | Native `Intl.DateTimeFormat`; countdown computed from the server deadline |
| Notifications | `@mantine/notifications`; confirmations with `@mantine/modals` |
| Icons | `@tabler/icons-react` |
| File upload | Mantine `FileInput` + `FormData` |
| Rich text | None. Descriptions are plain text. |

### B. Backend

| Category | Selection |
|---|---|
| Framework and language | Express 5, JavaScript ESM |
| API style | REST, JSON, prefix `/api/v1` |
| Authentication | JWT access token (jose) + rotating opaque refresh token |
| Authorization | `requireAuth`, `requireRole(...)` middleware + ownership filters in queries |
| Validation | Zod 4 through one `validate()` middleware |
| Database | Mongoose 9 |
| Uploads | `multer` (memory) + `sharp` (check and re-encode) |
| Email, jobs | None |
| API documentation | OpenAPI built from Zod with `zod-openapi`, shown by Scalar (non-production only) |
| Errors | `AppError` class + one error middleware |
| Logging | `pino`, `pino-http` |
| Security | `helmet`, `cookie-parser` |
| Rate limiting | `express-rate-limit` (in-memory, one instance) |

## 4. Package Inventory

Priority: **M** = mandatory, **O** = optional. Each package name links to its documentation.

### 4.1 Frontend production dependencies

| Package Name | Category | Purpose | Why It Is Needed | Priority |
|---|---|---|---|---|
| [react](https://react.dev) 19.3 | Core | UI library | Required | M |
| [react-dom](https://react.dev) 19.3 | Core | DOM rendering | Required | M |
| [react-router](https://reactrouter.com) 8.5 | Routing | Pages and guards | Role-based areas | M |
| [@tanstack/react-query](https://tanstack.com/query) 5 | Data | Server state | Loading and error states | M |
| [@mantine/core](https://mantine.dev) 9.8 | UI | Components | Responsive UI | M |
| [@mantine/hooks](https://mantine.dev/hooks/package/) 9.8 | UI | Hooks | Peer of core | M |
| [@mantine/form](https://mantine.dev/form/package/) 9.8 | Forms | Form state | Nested question form | M |
| [@mantine/notifications](https://mantine.dev/x/notifications/) 9.8 | UI | Toasts | Action feedback | M |
| [@mantine/modals](https://mantine.dev/x/modals/) 9.8 | UI | Confirm dialogs | Delete and submit confirmation | M |
| [@tabler/icons-react](https://tabler.io/icons) 3 | UI | Icons | Navigation and actions | M |
| [zod](https://zod.dev) 4 | Validation | Shared schemas | Form validation | M |
| [@sentry/react](https://docs.sentry.io/platforms/javascript/guides/react/) 11 | Monitoring | Error tracking | Production errors | O |

Keep all `@mantine/*` packages on the same version.

### 4.2 Frontend development dependencies

| Package Name | Category | Purpose | Why It Is Needed | Priority |
|---|---|---|---|---|
| [vite](https://vite.dev) 8 | Build | Dev server and bundle | Build tool, dev proxy | M |
| [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react) 6 | Build | JSX and Fast Refresh | Required for React | M |
| [postcss](https://postcss.org) 8 | Styling | CSS processing | Mantine setup | M |
| [postcss-preset-mantine](https://mantine.dev/styles/postcss-preset/) 1 | Styling | Breakpoint mixins | Mantine setup | M |

### 4.3 Backend production dependencies

| Package Name | Category | Purpose | Why It Is Needed | Priority |
|---|---|---|---|---|
| [express](https://expressjs.com) 5 | Core | HTTP server | REST API | M |
| [mongoose](https://mongoosejs.com) 9 | Database | Schemas, queries, indexes | Data model and transactions | M |
| [zod](https://zod.dev) 4 | Validation | Request and env schemas | Input validation | M |
| [jose](https://github.com/panva/jose) 6 | Auth | Sign and verify JWT | JWT requirement | M |
| [argon2](https://github.com/ranisalt/node-argon2) 0.45 | Auth | Password hashing | Secure storage | M |
| [cookie-parser](https://github.com/expressjs/cookie-parser) 1.4 | Auth | Read cookies | Refresh token cookie | M |
| [helmet](https://helmetjs.github.io) 8 | Security | Security headers | Secure API | M |
| [express-rate-limit](https://express-rate-limit.mintlify.app) 8 | Security | Throttling | Login brute force | M |
| [multer](https://github.com/expressjs/multer) 2 | Files | Multipart parsing | Thumbnail upload | M |
| [sharp](https://sharp.pixelplumbing.com) 0.35 | Files | Image check and resize | Rejects non-images | M |
| [pino](https://getpino.io) 10 | Logging | Structured logs | Debugging | M |
| [pino-http](https://github.com/pinojs/pino-http) 11 | Logging | Request logs | Request tracing | M |
| [@sentry/node](https://docs.sentry.io/platforms/javascript/guides/express/) 11 | Monitoring | Error tracking | Production errors | O |

### 4.4 Backend development dependencies

| Package Name | Category | Purpose | Why It Is Needed | Priority |
|---|---|---|---|---|
| [pino-pretty](https://github.com/pinojs/pino-pretty) 13 | Logging | Readable dev logs | Developer comfort | O |
| [zod-openapi](https://github.com/samchungy/zod-openapi) 6 | Docs | OpenAPI from Zod | Docs stay in step with validation | O |
| [@scalar/express-api-reference](https://github.com/scalar/scalar) 0.10 | Docs | API reference page | Try endpoints | O |

The docs packages are development dependencies, so load them with dynamic `import()` only outside production.

### 4.5 Testing dependencies

| Package Name | Category | Purpose | Why It Is Needed | Priority |
|---|---|---|---|---|
| [vitest](https://vitest.dev) 5 | Unit, integration | Test runner (web and api) | One runner | M |
| [@vitest/coverage-v8](https://vitest.dev/guide/coverage) 5 | Coverage | Coverage report | Quality gate | M |
| [supertest](https://github.com/forwardemail/supertest) 7 | Integration, API | HTTP assertions | Endpoint and role tests | M |
| [@testing-library/react](https://testing-library.com/docs/react-testing-library/intro/) 16 | UI unit | Component tests | Forms and guards | M |
| [@testing-library/dom](https://testing-library.com/docs/dom-testing-library/intro) 10 | UI unit | DOM queries | Peer dependency | M |
| [@testing-library/user-event](https://testing-library.com/docs/user-event/intro) 14 | UI unit | User actions | Realistic input | M |
| [@testing-library/jest-dom](https://github.com/testing-library/jest-dom) 8 | UI unit | DOM matchers | Clear assertions | M |
| [jsdom](https://github.com/jsdom/jsdom) 31 | UI unit | DOM in Node | Component tests | M |
| [msw](https://mswjs.io) 3 | Mocking | Mock API | Loading and error states | M |
| [@playwright/test](https://playwright.dev) 1.65 | E2E | Browser tests | Main journeys | O |

### 4.6 Development tools (root)

| Package Name | Category | Purpose | Why It Is Needed | Priority |
|---|---|---|---|---|
| [eslint](https://eslint.org) 10 | Linting | Static checks | Code quality | M |
| [@eslint/js](https://eslint.org) 10 | Linting | Base rules | Flat config | M |
| [eslint-plugin-react-hooks](https://react.dev/reference/eslint-plugin-react-hooks) 7 | Linting | Hook rules | Prevents hook bugs | M |
| [eslint-plugin-react-refresh](https://github.com/ArnaudBarre/eslint-plugin-react-refresh) 0.5 | Linting | Fast Refresh rules | Vite behaviour | O |
| [eslint-config-prettier](https://github.com/prettier/eslint-config-prettier) 10 | Linting | Disable style rules | No ESLint and Prettier conflict | M |
| [globals](https://github.com/sindresorhus/globals) 17 | Linting | Environment globals | Flat config | M |
| [prettier](https://prettier.io) 3 | Formatting | Format code | Consistency | M |
| [concurrently](https://github.com/open-cli-tools/concurrently) 10 | Tooling | Run web and api together | One `npm run dev` | O |

Type checking: none (JavaScript). API testing: Supertest, plus the Bruno desktop app for manual calls.

**Not installed on purpose:** axios (`fetch`), dotenv (`node --env-file-if-exists`), nodemon (`node --watch`), cors (same origin), a Mongo sanitize package (Zod types and `sanitizeFilter` cover operator injection), a migration tool (indexes come from schemas), csurf (deprecated), express-async-handler (built into Express 5), date library, Redux, chart library, `file-type` (`sharp` already identifies images).

### 4.7 Installation commands

Create `package.json` (with `"workspaces": ["application/*", "packages/*"]`, `"type": "module"`, `"private": true`), `application/client/package.json` (`@elearn/web`), `application/server/package.json` (`@elearn/api`) and `packages/shared/package.json` (`@elearn/shared`). Each uses `"type": "module"`. Add `"@elearn/shared": "*"` to the dependencies of web and api.

Add a root `.npmrc` before the first install:

```ini
engine-strict=true
min-release-age=7
```

`min-release-age` skips versions published in the last 7 days, which lowers supply-chain risk.

Shared:

```powershell
npm install -w packages/shared zod@4
```

Frontend:

```powershell
npm install -w application/client react@19 react-dom@19 react-router@8 "@tanstack/react-query@5" "@mantine/core@9" "@mantine/hooks@9" "@mantine/form@9" "@mantine/notifications@9" "@mantine/modals@9" "@tabler/icons-react@3" zod@4
```

```powershell
npm install -w application/client -D vite@8 "@vitejs/plugin-react@6" postcss@8 postcss-preset-mantine@1 vitest@5 "@vitest/coverage-v8@5" "@testing-library/react@16" "@testing-library/dom@10" "@testing-library/user-event@14" "@testing-library/jest-dom@8" jsdom@31 msw@3
```

Backend:

```powershell
npm install -w application/server express@5 mongoose@9 zod@4 jose@6 argon2 cookie-parser helmet@8 express-rate-limit@8 multer@2 sharp pino@10 pino-http@11
```

```powershell
npm install -w application/server -D vitest@5 "@vitest/coverage-v8@5" supertest@7 pino-pretty@13 zod-openapi@6 "@scalar/express-api-reference"
```

Root tools:

```powershell
npm install -D eslint@10 "@eslint/js@10" eslint-plugin-react-hooks@7 eslint-plugin-react-refresh eslint-config-prettier@10 globals prettier@3 concurrently@10 "@playwright/test@1"
```

```powershell
npx playwright install chromium
```

Optional error tracking:

```powershell
npm install -w application/client "@sentry/react@11"
```

```powershell
npm install -w application/server "@sentry/node@11"
```

## 5. Database

### 5.1 Selection: MongoDB 8.0

Chosen by the project owner. It matches the MERN preference in the extended brief. 8.0 is chosen over the newer 9.0 for maturity; it is supported to October 2029.

The data is relational, so these rules replace what foreign keys would give:

- Unique indexes guard duplicates.
- Services check that referenced documents exist and are not deleted.
- Courses and tests are never hard deleted, so references do not dangle.
- Transactions cover writes to more than one document. They need a replica set, also on a developer machine and in CI.

### 5.2 Data access: Mongoose 9

Set `strictQuery` and `sanitizeFilter` globally, `runValidators` on updates, and `autoIndex: false` in production. With `sanitizeFilter` on, wrap intentional query operators in `mongoose.trusted()`.

### 5.3 Schema

All collections use `timestamps: true`, UTC dates and `ObjectId` references.

| Collection | Fields | Indexes |
|---|---|---|
| `users` | name, email (lowercase), passwordHash (`select: false`), role: admin or student | unique { email }; { role } |
| `refreshTokens` | userId, familyId, tokenHash, expiresAt, revokedAt | unique { tokenHash }; { familyId }; TTL on { expiresAt } |
| `courses` | title, description, thumbnailPath, status: enabled or disabled, createdBy, deletedAt | { status, deletedAt } |
| `enrollments` | courseId, studentId, enrolledAt | **unique { studentId, courseId }**; { courseId }; { enrolledAt: -1 } |
| `tests` | courseId, title, durationMinutes (1 to 300), status: active or inactive, hasAttempts, deletedAt, **questions[]** (text, **options[]** (text, isCorrect)) | { courseId, status } |
| `attempts` | testId, studentId, status: in_progress, submitted or expired, startedAt, deadlineAt, submittedAt, score, totalQuestions, **answers[]** (questionId, optionId) | **unique { studentId, testId }**; { testId }; { submittedAt: -1 } |

**Embed or reference:** questions and options are embedded in the test, and answers in the attempt, because they are bounded and always read with their parent. Limit a test to 100 questions. Enrollments and attempts are separate collections because they grow without limit.

```mermaid
erDiagram
  users ||--o{ enrollments : has
  courses ||--o{ enrollments : has
  courses ||--o{ tests : contains
  users ||--o{ attempts : makes
  tests ||--o{ attempts : receives
  users ||--o{ refreshTokens : owns
```

### 5.4 Rules

| Topic | Approach |
|---|---|
| Indexes | Declared in schemas. `npm run db:indexes` calls `createIndexes()` on every model and runs before each deploy. It never drops indexes. |
| Migrations | No tool at first. Add numbered, repeatable scripts in `db/migrations/` when stored data must change. |
| Seeds | Admin account from `ADMIN_EMAIL` and `ADMIN_PASSWORD`, using an upsert. Demo data only in development. |
| Deletion | Courses and tests are soft deleted (`deletedAt`) so student history survives (A7). |
| Duplicates | Unique indexes are the guard. Map error code 11000 to HTTP 409. Do not rely on a read-before-insert check. |
| Transactions | Starting an attempt (set `tests.hasAttempts`, insert the attempt) and refresh token rotation. Use `session.withTransaction()`; do not run operations in parallel inside it. |
| Test editing | Update questions only with the filter `{ _id, hasAttempts: false }`, so an edit cannot race the first attempt. |
| Submission | One atomic `findOneAndUpdate` filtered by `_id`, `studentId` and `status: 'in_progress'`, writing answers, score and status together. No match means 409 or 404. |
| Queries | Project only needed fields, use `lean()` for reads, paginate (default 20, max 100), use aggregation for counts, no queries inside loops. |
| Validation | Zod at the API edge; Mongoose schema rules behind it. "Exactly one correct option" is a schema validator (A2). Reject malformed IDs with 400. |
| Backup | Atlas cloud backups on a paid tier. On the free tier, schedule `mongodump`. Test one restore before launch. |
| File storage | Thumbnails on a persistent volume at `UPLOAD_DIR`; only the relative path is stored. The volume needs its own backup. |

## 6. Authentication and Security

### 6.1 Token design

| Item | Specification |
|---|---|
| Access token | JWT, HS256, 15 minutes, claims `sub`, `role`, `iat`, `exp`, `iss`, `aud`. Verification pins the algorithm. |
| Access token storage | JavaScript memory only. Never `localStorage`. |
| Refresh token | 32 random bytes, 7 days. Only its SHA-256 hash is stored. |
| Cookie | `HttpOnly`, `Secure`, `SameSite=Strict`, `Path=/api/v1/auth` |
| Rotation | Every refresh revokes the old token and issues a new one in the same `family_id`. Reuse of a revoked token revokes the family. |
| Multiple tabs | Wrap the refresh call in `navigator.locks` so two tabs do not trigger reuse detection. |
| Logout | Revoke the family, clear the cookie, clear the query cache. |

### 6.2 Flow

1. Register creates a **student** only. The request cannot set a role (A1).
2. Login verifies the Argon2id hash, returns the access token and user, and sets the refresh cookie.
3. The client sends `Authorization: Bearer <token>`.
4. On a 401, the client refreshes once and retries once. If refresh fails, it goes to login.
5. On page reload, the client calls refresh to restore the session.

### 6.3 Controls

| Control | Implementation |
|---|---|
| Password hashing | `argon2id`, memoryCost 19456 KiB, timeCost 2, parallelism 1. Password length 8 to 128. |
| Login errors | Same message for unknown email and wrong password. |
| RBAC | The admin router applies `requireAuth` and `requireRole('admin')` once for all admin routes. Student routes apply `requireRole('student')`. |
| Route protection (UI) | Route guards for user experience only. The API is the real control. |
| Data access | Student ID always comes from the token, never from the request. Attempt and result queries filter by it. Return 404 for another user's records. |
| Test access | A new start requires enrollment, enabled course, active test, no soft delete; resuming an in-progress attempt requires only enrollment and ownership. Questions are sent only with the student's in-progress attempt. Deactivation after start does not block submit (A6). |
| Correct answers | Student queries project out `questions.options.isCorrect` before submission. Use separate student and admin queries and responses. An integration test asserts `isCorrect` is absent. |
| Scoring | Server only. The client sends question and option IDs. Reject IDs that do not belong to the test. |
| Validation and sanitization | Zod strict objects: unknown fields rejected, strings trimmed and length-limited. Zod types stop operator objects such as `{ "$ne": null }`; `sanitizeFilter` is a second guard. Never pass `req.body` or `req.query` straight into a filter; never use `$where`. React escapes output; never use `dangerouslySetInnerHTML`. |
| Body size | `express.json({ limit: '100kb' })` |
| CORS | None configured. SPA and API share one origin; Vite proxies `/api` and `/uploads` in development. Browsers block cross-origin reads by default. |
| CSRF | API calls use a bearer header, which is not sent automatically. Refresh and logout use the cookie: protected by `SameSite=Strict` plus an `Origin` header check against `APP_ORIGIN`. |
| Uploads | Admin only, 2 MB, one file. `sharp` must decode it as JPEG, PNG or WebP. Re-encode to WebP at 800×450, random file name, set a pixel limit. Never use the client file name. SVG is rejected. Thumbnails are public files. |
| Rate limits | Login and register: 10 per 15 minutes per IP. Refresh: 60 per 15 minutes. General API: 300 per 15 minutes. Set `trust proxy` to 1 on Railway. Raise limits for shared classroom IPs. |
| Headers | `helmet` with CSP; allow `img-src 'self' blob: data:` and inline styles for Mantine. |
| Secrets | `.env` is git-ignored; `.env.example` holds names only. Zod validates env at startup and stops the process on error. `JWT_ACCESS_SECRET` is at least 32 random bytes. |
| Logs | Redact `authorization`, `cookie`, `set-cookie` and password fields. |
| Dependencies | Commit the lockfile, use `npm ci`, run `npm audit` in CI. |

## 7. Business Rules to Implement

| Rule | Behaviour |
|---|---|
| One submission | The unique key allows one attempt row. Submit works only while `in_progress`. A second submit returns 409. |
| Resume | Starting again returns the same in-progress attempt with the original deadline, even if the test or course was since deactivated, disabled or deleted. |
| Timer | `deadline_at` is set by the server at start. The client auto-submits at zero. The server accepts until deadline + 30 seconds. |
| Late or abandoned | After that, the attempt becomes `expired` with score 0. This is applied when the record is next read (including admin statistics) or submitted, so no scheduled job is needed (A5). Expired attempts count as attempts. |
| Activation | A test can be activated only with at least one question, each with 2 to 6 options and exactly one correct (A2). |
| Editing after attempts | Questions, options and duration are locked once any attempt exists. Title and status stay editable. |
| Disabled course | Hidden from the catalogue, no new enrollment, tests blocked. Enrolled students see it as unavailable (A8). |
| Progress | Submitted or expired tests ÷ tests that are active or already attempted in the course. With no tests, show "No tests yet" (A3). |
| Results | After submission the student sees the score and a per-question review with correct answers (A4). |

## 8. Module Mapping

| Functional Module | Frontend Libraries | Backend Libraries | Database | Other Integrations |
|---|---|---|---|---|
| Auth and roles | react-router, @mantine/form, zod | jose, argon2, cookie-parser, express-rate-limit | users, refresh_tokens | None |
| Course management | Mantine Table and FileInput, @mantine/modals, TanStack Query | multer, sharp, mongoose, zod | courses, enrollments | Volume storage |
| Student dashboard | Mantine Card and Progress, TanStack Query | mongoose | courses, enrollments, attempts | None |
| Online test (admin) | @mantine/form list fields, zod | mongoose, zod | tests | None |
| Online test (student) | Mantine Radio, TanStack Query, native timer | mongoose transactions | tests, attempts | None |
| Admin dashboard | Mantine SimpleGrid, Paper, Table | mongoose aggregation | users, courses, tests, attempts, enrollments | None |

## 9. Architecture

**Modular monolith.** One repository, one deployable service, clear feature modules. Frontend and backend are separate packages that talk only through the REST API.

```mermaid
flowchart LR
  B[Browser: React SPA] -->|HTTPS, same origin| E
  subgraph S[Railway service: Node.js]
    E[Express 5] --> M[helmet, logging, rate limit]
    M --> A[auth, role, validation]
    A --> R[Feature routes]
    R --> V[Services: business rules]
    V --> K[Mongoose]
    E --> ST[Static SPA build]
    E --> U[/uploads/]
  end
  K --> DB[(MongoDB Atlas 8.0)]
  U --> VOL[(Persistent volume)]
  V --> VOL
```

### 9.1 Responsibilities

| Layer | Responsibility |
|---|---|
| Routes | Paths, middleware, call service, send response |
| Services | Business rules, ownership checks, Mongoose queries, transactions |
| `db/` | Connection, index sync, seeds |
| `modules/*/*.model.js` | Mongoose schemas |
| `packages/shared` | Zod schemas, role and status constants, limits |
| Web `features/` | API hooks, pages and components per module |
| Web `components/` | Reusable UI with no feature logic |
| `lib/` (each app) | Shared utilities |
| `config/env.js` | The only place that reads `process.env` |

There is no separate repository layer: services are the data access layer. Split queries out only when a service becomes hard to read.

### 9.2 API structure

| Area | Endpoints (under `/api/v1`) |
|---|---|
| Auth | `POST /auth/register`, `POST /auth/login`, `POST /auth/refresh`, `POST /auth/logout`, `GET /auth/me` |
| Admin courses | `GET, POST /admin/courses`; `GET, PATCH, DELETE /admin/courses/:id`; `PUT /admin/courses/:id/thumbnail`; `GET /admin/courses/:id/students` |
| Admin tests | `GET, POST /admin/tests`; `GET, PATCH, DELETE /admin/tests/:id`; `PUT /admin/tests/:id/questions` |
| Admin dashboard | `GET /admin/stats` |
| Student courses | `GET /courses`, `GET /courses/:id`, `POST /courses/:id/enrollments` |
| Student area | `GET /me/courses`, `GET /me/dashboard`, `GET /me/attempts`, `GET /me/attempts/:id` |
| Student tests | `GET /me/tests`, `GET /tests/:id`, `POST /tests/:id/attempts`, `POST /attempts/:id/submit` |
| System | `GET /api/health` (outside `/v1`) |

Success: `{ "data": ..., "meta": { "page": 1, "pageSize": 20, "total": 42 } }`

Error: `{ "error": { "code": "VALIDATION_ERROR", "message": "...", "details": [] } }`

### 9.3 Error handling

| Status | Use |
|---|---|
| 400 | Validation failure |
| 401 | Missing, invalid or expired token |
| 403 | Wrong role or not enrolled |
| 404 | Not found or not owned |
| 409 | Duplicate enrollment, email, submission; locked test |
| 413 | File too large |
| 429 | Rate limit |
| 500 | Unexpected; log details, return a generic message |

Frontend: a route error boundary, per-query error and retry states, skeletons while loading, field errors from `details`, toasts for mutations. In Express 5 `req.query` is read-only, so `validate()` writes parsed input to `req.valid`.

### 9.4 Folder structure

```text
elearning/
├── application/
│   ├── client/
│   │   ├── index.html
│   │   ├── vite.config.js
│   │   ├── postcss.config.cjs
│   │   └── src/
│   │       ├── main.jsx
│   │       ├── app/            # providers, router, guards, layouts
│   │       ├── features/
│   │       │   ├── auth/       # api.js, pages/, components/
│   │       │   ├── courses/
│   │       │   ├── student/
│   │       │   ├── tests/
│   │       │   └── dashboard/
│   │       ├── components/     # DataTable, PageHeader, StateBoundary, StatCard
│   │       ├── lib/            # apiClient.js, queryClient.js, format.js
│   │       └── test/           # setup, msw handlers
│   └── server/
│       ├── src/
│       │   ├── server.js       # listen, shutdown
│       │   ├── app.js          # middleware and routes (used by tests)
│       │   ├── config/env.js
│       │   ├── db/             # connect.js, syncIndexes.js, seed.js, migrations/
│       │   ├── middleware/     # auth, role, validate, upload, rateLimit, error
│       │   ├── modules/
│       │   │   ├── auth/       # auth.routes.js, auth.service.js, *.model.js
│       │   │   ├── courses/
│       │   │   ├── enrollments/
│       │   │   ├── tests/
│       │   │   ├── attempts/
│       │   │   └── dashboard/
│       │   ├── lib/            # AppError, logger, jwt, pagination
│       │   └── docs/openapi.js
│       └── test/               # integration tests, factories
├── packages/shared/src/        # schemas/, constants.js, index.js
├── e2e/                        # Playwright specs
├── docs/
├── docker-compose.yml          # MongoDB replica set for dev and test
├── Dockerfile
├── playwright.config.js
├── eslint.config.js
├── .prettierrc
├── .nvmrc
├── .npmrc
├── .env.example
└── .github/workflows/ci.yml
```

Unit tests sit next to the file they test as `*.test.js(x)`.

## 10. Development Environment

| Item | Selection |
|---|---|
| Node.js | 24 LTS (`.nvmrc`: `24`, `engines`: `>=24.15 <25`). Node 26 is the newer LTS; 24 is chosen as the installed line, supported to April 2028. |
| Package manager | npm 11 with workspaces |
| Database (local) | `mongo:8.0` in Docker Compose as a single-node replica set (`--replSet rs0`, initiated once), databases `elearn` and `elearn_test`. Connect with `?directConnection=true`. |
| Dev run | Vite on 5173, API on 4000 (`node --watch --env-file-if-exists=.env`) |
| API client | Bruno (collection committed) |
| Database tool | MongoDB Compass |
| API docs | Scalar at `/api/docs` outside production. It loads assets from a CDN, so relax CSP on that route only. |
| Format and lint | Prettier, ESLint flat config, format on save |
| Version control | Git and GitHub. `D:\personal\task` is not a git repository yet. |
| Git workflow | Protected `main`, short `feat/` and `fix/` branches, pull request with passing CI, Conventional Commits |
| Debugging | VS Code Node debugger, React DevTools, browser network tools |
| AI-first process | Keep `docs/ai-usage.md`: tools, prompts, what was reviewed or fixed |

Environment variables: `NODE_ENV`, `PORT`, `APP_ORIGIN`, `MONGODB_URI`, `JWT_ACCESS_SECRET`, `ACCESS_TOKEN_TTL`, `REFRESH_TOKEN_TTL_DAYS`, `UPLOAD_DIR`, `LOG_LEVEL`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`, optional `SENTRY_DSN` and `VITE_SENTRY_DSN`.

## 11. Testing and Deployment

### 11.1 Testing

| Level | Tool | Focus |
|---|---|---|
| Backend unit | Vitest | Scoring, progress, deadline logic |
| Backend integration and API | Vitest + Supertest + real MongoDB replica set | Auth, role matrix, business rules |
| Frontend unit | Vitest + Testing Library + jsdom | Forms, guards, test screen, countdown |
| API mocking | MSW | Loading and error states |
| E2E | Playwright (Chromium) | Admin creates course and test; student registers, enrolls, submits, sees result |
| Coverage | V8 | 80% lines on API modules |
| Test data | Small factory functions; database truncated between tests | No faker library |

Must-have tests: student gets 403 on admin APIs; no `isCorrect` before submission; second and concurrent submission rejected; duplicate enrollment rejected; non-enrolled student rejected; late submission scored 0; another student's attempt returns 404; non-image upload rejected.

Mantine tests need `matchMedia` and `ResizeObserver` stubs in the test setup.

### 11.2 Deployment

| Item | Selection |
|---|---|
| Frontend hosting | Served by the Express service (static build) |
| Backend hosting | Railway, one service |
| Database hosting | MongoDB Atlas, same region as the app, database user limited to this database |
| Database network access | Atlas IP access list with the app's static outbound IP. Without a static IP the list must be `0.0.0.0/0`, which exposes the database endpoint to the internet, protected only by credentials and TLS. |
| Uploads | Railway volume mounted at `UPLOAD_DIR` |
| Containers | Multi-stage `Dockerfile` for the app; Compose for local MongoDB |
| CI | GitHub Actions: `npm ci`, lint, format check, tests with a MongoDB replica set, build, E2E, `npm audit` |
| CD | Railway auto-deploys `main` after CI passes ("Wait for CI") |
| Indexes | `npm run db:indexes` as the Railway pre-deploy command |
| Domain and SSL | Railway domain or custom domain with managed TLS |
| Logs and monitoring | Pino JSON to Railway logs; health check on `/api/health`; free external uptime monitor |
| Error tracking | Sentry (optional) |
| Production config | `NODE_ENV=production`, secrets in Railway variables, graceful shutdown, secure cookies, API docs off |

Limits of this setup: one instance only (in-memory rate limits and a local volume). To scale out, move uploads to object storage and rate limits to a shared store. Check current Railway plan pricing and [volume backup options](https://docs.railway.com/volumes/backups) and Atlas tier limits before committing.

## 12. Missing Information and Assumptions

| ID | Gap in the requirements | Assumption | Impact if wrong |
|---|---|---|---|
| A1 | How admins are created | Seed script only; public registration creates students | New admin management screens |
| A2 | Single or multiple correct answers; marks | One correct option, 1 mark each, no negative marks, no pass mark | Schema and scoring change |
| A3 | "Learning progress" is undefined; courses have no lessons | Progress is based on tests completed | **Largest risk.** Lessons would add a content module and tables. |
| A4 | Show correct answers after submission? | Yes. Students can then share them with others. | Remove the review section |
| A5 | Behaviour on timeout or closed browser | Auto-submit; abandoned attempts score 0; answers are not autosaved | Add an autosave endpoint |
| A6 | Test deactivated during an attempt | The running attempt may still submit | Extra check on submit |
| A7 | What "delete course" does to history | Soft delete | Hard delete rules |
| A8 | Effect of disabling a course on enrolled students | Visible but unavailable | Visibility rules |
| A9 | Users, concurrency, availability | Hundreds of users, one instance | Hosting and caching change |
| A10 | Password reset, email verification, profile edit, unenroll | Not included | Password reset needs an email service |
| A11 | Hosting and budget | Railway, demo-scale budget | Different host |
| A12 | Languages, accessibility level, browsers | English, WCAG 2.1 AA basics, current browsers | Add an i18n library |

## 13. Technical Decision Record

| # | Decision | Alternative | Trade-off accepted |
|---|---|---|---|
| 1 | Vite SPA | Next.js | No server rendering |
| 2 | JavaScript | TypeScript | Fewer compile-time checks; revisit if the product grows |
| 3 | Express 5 | NestJS, Fastify | Structure is by convention |
| 4 | MongoDB (owner decision) | MySQL | No foreign keys; integrity relies on indexes, services and transactions |
| 5 | Mongoose | Native driver, Prisma | Transactions need a replica set |
| 6 | Mantine | MUI, shadcn/ui | Tied to Mantine styling and major upgrades |
| 7 | Memory access token + rotating refresh cookie | JWT in `localStorage` | Refresh logic needed |
| 8 | Same-origin single service | Separate static host and API host | Web and API deploy together; no CDN |
| 9 | Local volume for thumbnails | Cloudinary, S3 | Single instance |
| 10 | Lazy expiry of attempts | Scheduled job | Status updates only on access |
| 11 | npm workspaces | Two repositories | One CI pipeline for both |
| 12 | Node 24 LTS | Node 26 LTS | Earlier end of life |

## 14. Differences in the Extended Brief

The extended brief repeats the base requirements and adds the items below. The decisions above do **not** apply them. Confirm whether they bind this work.

| Addition | Effect if it applies |
|---|---|
| Technology preference: **MERN** (MongoDB) | Met. |
| **48-hour** deadline | Cut Sentry, Playwright, CI/CD, Docker for the app and refresh token reuse detection until the required features and tests are done. |
| API documentation is a deliverable | `zod-openapi` and Scalar become mandatory. |
| Postman collection or API testing documentation | Use Postman instead of Bruno. |
| Test cases with execution results (eight listed scenarios) | Commit a test report, including course CRUD and server error cases. |
| AI prompt document | `docs/ai-usage.md` must hold tool versions, initial, follow-up, debugging and testing prompts, and examples of corrected AI errors. Start it on the first day. |
| README with set content, GitHub link, screenshots or demo video | Plan time on day 2. |
| Live coding and code explanation round | Keep the stack small and understand each part. |
