# Progress Report

One section per module of [development-execution-plan.md](development-execution-plan.md), written when the module was finished. Commands were run on Node 24 against the Docker Compose MongoDB replica set.

## Module 1: Authentication and roles (T-023 to T-039)

Branch `feat/auth`.

**Completed tasks**

| Task | Result |
|---|---|
| T-023, T-024 | `users` (unique lowercase email, `{role}` index, `passwordHash` unselectable, immutable role) and `refreshTokens` (unique `tokenHash`, `familyId` index, TTL on `expiresAt`) |
| T-025 | Shared auth schemas already existed; reused unchanged |
| T-026 | Argon2id helper (m=19456, t=2, p=1) with a dummy verification for unknown emails; unit test |
| T-027, T-029 | E01 register (role forced to student, 409 `EMAIL_TAKEN` on the email field), E02 login (one generic 401) |
| T-028, T-030 | HS256 access token with pinned algorithm, issuer and audience; refresh rotation in a transaction; reuse of a revoked token revokes the family; Origin check |
| T-031, T-032 | `requireAuth`, `requireRole`, admin and student routers; E04 logout (revokes the family, safe to repeat), E05 me |
| T-033 | Login 10, register 10, refresh 60 per 15 minutes; limits injectable for tests |
| T-034 | `npm run db:seed` upserts the admin with `$setOnInsert`; `db:indexes` now registers the models |
| T-035 to T-037 | Frontend already built against the contract; verified against the real API (below) |
| T-038 | `application/server/test/auth.test.js`: TC-AUTH-01 to 12 |
| T-039 (P1) | Not added as UI tests; the existing `apiClient` tests cover refresh-once. TC-AUTH-13 checked in a browser |

**Files changed**: `application/server/src/lib/{password,jwt,tokens,pagination}.js`, `application/server/src/middleware/auth.js`, `application/server/src/modules/{auth,users}/`, `application/server/src/routes/`, `application/server/src/db/{models,seed,syncIndexes}.js`, `application/server/src/app.js`, `application/server/test/{helpers,auth.test}.js`, `package.json` scripts.

**Tests performed**

- `npm test`: API 21 passed (4 files), web 8 passed.
- `npm run lint`, `npm run format:check`: pass.
- Browser (headless Chromium, `npm run dev` with real API): register, duplicate email in capitals shows the field error, wrong password banner, login lands on `/student`, reload keeps the session, `localStorage` and `sessionStorage` empty, cookie `HttpOnly`, `Secure`, `SameSite=Strict`, path `/api/v1/auth`; student on `/admin` gets `/403`, admin on `/student` gets `/403`; logout returns to `/login`; a visitor on `/student` is sent to `/login`. No page errors.

**Remaining issues**

- TC-AUTH-14 and 15 (expiry during use, refused refresh) are scheduled for the Integration and QA module with a short token lifetime.
- `npm audit` still reports the `cross-spawn` finding recorded in `docs/ai-usage.md` (blocked by `min-release-age`).

## Module 2: Course management (T-040 to T-048)

Branch `feat/courses` (stacked on `feat/auth`).

**Completed tasks**

| Task | Result |
|---|---|
| T-040 | `courses` model (lengths, status enum default `disabled`, immutable `createdBy`, `{status, deletedAt}` index); shared `courseUpdateSchema`, `paginationSchema`, `idParamsSchema` |
| T-041, T-042 | E06 list (newest first, `enrolledCount` from one aggregation), E07 create, E08 view, E09 partial update incl. status, E10 soft delete |
| T-043, T-044 | multer memory upload (2 MB, one file, no fields), `sharp` decode check (JPEG, PNG, WebP; 24 MP limit), 800x450 WebP under a random name, old file removed after the database update; `/uploads` static with long cache and `nosniff`; multer errors mapped to 400 `INVALID_FILE` and 413 |
| T-045, T-046 | Existing screens verified against the real API |
| T-047 | `application/server/test/courses.test.js`: TC-CRS-01 to 06, 08, 09 and TC-PLT-07 |
| T-048 (P1) | Not added |

The `enrollments` model (T-049) was added here because E06 and E08 return `enrolledCount`; its routes come in module 3.

**Files changed**: `packages/shared/src/schemas/{common,course}.js`, `application/server/src/modules/courses/`, `application/server/src/modules/enrollments/{enrollment.model,enrollments.service}.js`, `application/server/src/middleware/{upload,error}.js`, `application/server/src/routes/admin.router.js`, `application/server/src/app.js`, `application/server/src/db/models.js`, `application/server/vitest.config.js`, `application/server/test/{helpers,courses.test}.js`.

**Tests performed**

- `npm test`: API 30 passed (5 files), web 8 passed. Lint and format check pass.
- Browser: empty state "No courses yet"; client validation on an empty form; create with a JPEG, redirected to the detail page showing the stored WebP; enable with the list switch (toast); edit title; delete through the confirm dialog (toast). No page errors or 5xx responses.

**Remaining issues**

- The course detail page shows "We could not find that page." in the roster section until E12 exists (module 3).

## Module 3: Enrollment and roster (T-049 to T-057)

Branch `feat/enrollment` (stacked on `feat/courses`).

**Completed tasks**

| Task | Result |
|---|---|
| T-049 | Model added in module 2: unique `{studentId, courseId}`, `{courseId}`, `{enrolledAt: -1}` |
| T-050 | E20 catalogue (enabled, non-deleted, `enrolled` flag from one query), E21 detail (disabled course visible only to enrolled students, with `available: false`) |
| T-051 | E22 enroll: course must be enabled and not deleted (404); the unique index decides duplicates (409 `ALREADY_ENROLLED`) |
| T-052 | E23 my courses: one aggregation joins non-deleted courses, newest enrollment first, paged |
| T-053, T-054, T-056 | Existing screens verified against the real API |
| T-055 | E12 roster: name, email and date only, newest first, 404 for unknown or deleted course |
| T-057 | `application/server/test/enrollments.test.js`: TC-STU-01 to 06, TC-CRS-07, TC-CRS-10 |

Progress (T-080, T-081) is module 6. Until then E21 and E23 return `{ completed: 0, total: 0, percent: null }` for enrolled courses, which is correct while no tests exist.

**Files changed**: `application/server/src/modules/enrollments/enrollments.service.js`, `application/server/src/modules/courses/{course.serializer,courses.admin.routes,courses.student.service,courses.student.routes}.js`, `application/server/src/routes/student.router.js`, `application/server/test/enrollments.test.js`.

**Tests performed**

- `npm test`: API 36 passed (6 files), web 8 passed. Lint and format check pass.
- Browser: admin creates an enabled course with an image, roster shows "No students enrolled"; a new student registers, opens the catalogue, enrolls (toast), sees the "Enrolled" badge and the course under My courses; the admin roster then lists the student. No page errors.

**Remaining issues**: none for this module.

## Module 4: Test authoring (T-058 to T-066)

Branch `feat/tests` (stacked on `feat/enrollment`).

**Completed tasks**

| Task | Result |
|---|---|
| T-058 | `tests` model with embedded questions and options: 0 to 100 questions, 2 to 6 options, exactly one correct, whole-minute duration 1 to 300, immutable `courseId`, `{courseId, status}` index |
| T-059 | Shared `testUpdateSchema` now needs at least one field; `testListQuerySchema` added |
| T-060 | E13 list (aggregation with `$size`, no question text, course title, status and `courseDeleted`), E14 create (inactive; 404 for unknown or deleted course), E15 view with answers, E16 update, E17 soft delete |
| T-061 | E18 replace questions: ids kept on edit, unknown or repeated ids give 400 with the field path, filter `hasAttempts: false` (409 `TEST_LOCKED`), an active test cannot be emptied (409 `TEST_INCOMPLETE`); 1 MB parser on this route only |
| T-062 | Activation filters on `questions.0` existing; one conditional update, then a re-read picks 404 or 409; the whole request fails together |
| T-063 to T-065 | Existing screens verified against the real API |
| T-066 | `application/server/test/tests.test.js`: TC-TST-01 to 07; the lock of TC-TST-08 with the flag set directly (the full case runs with real attempts in module 5) |

**UI fix**: notifications moved from bottom-right to top-center (`application/client/src/app/providers.jsx`). At the bottom they covered the question builder's sticky Save and Activate bar, and hovering a toast pauses its timer; top-right would cover Logout.

**Files changed**: `packages/shared/src/schemas/test.js`, `application/server/src/modules/tests/`, `application/server/src/routes/admin.router.js`, `application/server/src/app.js`, `application/server/src/db/models.js`, `application/server/test/{helpers,tests.test}.js`, `application/client/src/app/providers.jsx`.

**Tests performed**

- `npm test`: API 45 passed (7 files), web 8 passed. Lint and format check pass.
- Browser: test form refuses duration 0 with the shared message; create leads to the builder; saving a question with no correct option shows "Mark exactly one option as correct."; two questions saved; Activate turns the test active. No page errors.

**Remaining issues**: none for this module.

## Module 5: Test taking and results (T-067 to T-079)

Branch `feat/attempts` (stacked on `feat/tests`).

**Completed tasks**

| Task | Result |
|---|---|
| T-067 | `attempts` model: unique `{studentId, testId}`, `{testId}`, `{submittedAt: -1}`, `{status, deadlineAt}`; immutable start and deadline |
| T-068 | Pure `scoring.js` and `deadline.js` with injected time; unit tests cover all right, all wrong, partial, none, foreign options and the +29, +30, +31 s boundaries |
| T-069 | E25 available tests (active tests of enrolled, enabled, non-deleted courses plus every running attempt) and E26 summary (never questions; 404 or 403 `NOT_ENROLLED`) |
| T-070 | E27 start or resume in the documented order; transaction sets `hasAttempts` (`timestamps: false`) and inserts; a duplicate key returns the existing attempt; student reads exclude `isCorrect` in the query projection and the serializer |
| T-071 | E28 submit: server scoring from the stored test, one conditional update on status and deadline plus 30 s, 400 for foreign ids with the attempt left open, 409 `ATTEMPT_ALREADY_COMPLETED` or `ATTEMPT_EXPIRED` |
| T-072 | `expireOverdue()` (score 0, no answers) runs before student reads |
| T-073 | E29 history and E30 result, filtered by the token's student id; review only once finished |
| T-074 to T-077 | Existing screens verified against the real API |
| T-078 | `application/server/test/attempts.test.js`: TC-ATT-01 to 12, 15, 16, TC-TST-08, 15 students starting one test at once, and parallel starts by one student |
| T-079 (P1) | Not automated; TC-ATT-13 and 14 checked in a browser (below) |

**Files changed**: `application/server/src/modules/attempts/`, `application/server/src/routes/student.router.js`, `application/server/src/db/models.js`, `application/server/test/attempts.test.js`.

**Tests performed**

- `npm test`: API 67 passed (9 files), web 8 passed. Lint and format check pass. The attempt suite was run three more times: 16 of 16 each time.
- Browser: opening an attempt URL directly shows the summary with a Start control; the start dialog leads to the attempt; the page source contains no `isCorrect`; changing a selection keeps the latest; Back shows "Leave the test?"; submitting shows 2 / 2, 100 % and the review; History and the tests list show the result. A 1-minute test submitted itself at zero with exactly one submit request.

**Remaining issues**: none for this module.

## Module 6: Progress and dashboards (T-080 to T-086)

Branch `feat/dashboards` (stacked on `feat/attempts`).

**Completed tasks**

| Task | Result |
|---|---|
| T-080 | Pure `dashboard/progress.js`: finished (submitted or expired) over tests the student could take now or has attempted; total 0 gives `percent: null` ("No tests yet"). Unit tests in `progress.test.js` |
| T-081 | `progressByCourse()` reads tests and own attempts in two queries; E21 (when enrolled) and E23 now return real progress after expiring overdue attempts. The placeholder from module 3 is gone |
| T-082 | E24 `GET /me/dashboard`: `enrolledCount` (non-deleted courses), `completedTests`, up to 100 courses `{id, title, available, progress}`, latest 5 results; reuses the my-courses and history services |
| T-083 | Existing S01 screen verified against the real API |
| T-084 | E19 `GET /admin/stats`: `expireOverdue()`, then four counts (students; non-deleted courses and tests; every attempt) and the 5 latest enrollments and submissions in parallel, names only |
| T-085 | Existing A01 screen verified against the real API |
| T-086 | `application/server/test/dashboard.test.js`: TC-STU-07 to 09, TC-DASH-01 to 04, expiry before counting, own data only |

**Files changed**: `application/server/src/modules/dashboard/` (new), `application/server/src/modules/courses/courses.student.service.js`, `application/server/src/routes/{admin,student}.router.js`, `application/server/test/dashboard.test.js`.

**Tests performed**

- `npm test`: API 85 passed (11 files), web 8 passed. Lint and format check pass.
- Browser at 1280 and 360 px: a new student sees "Start by browsing courses."; after enrolling and submitting one of two tests, the dashboard, My courses and the course page all show "1 of 2"; the admin dashboard numbers equal the API totals; no horizontal overflow; no page errors.
- TC-DASH-05: with a delayed failing stats request the admin dashboard shows skeletons, then an error with Retry; Retry recovers.

**Remaining issues**: none for this module. On phones the two admin tables scroll sideways inside their container (`DataTable` without `stack`), so the date and score columns sit off-screen until scrolled; the page itself does not overflow.

## Module 7: Integration and QA (T-087 to T-095)

Branch `feat/qa` (stacked on `feat/dashboards`).

**Completed tasks**

| Task | Result |
|---|---|
| T-087 | `application/server/test/security.test.js`: every protected endpoint (E05 to E30) answers 401 with no token and with a forged token, 403 for the other role, and lets its own role through |
| T-088 | `application/server/test/integration.test.js`: TC-INT-02 (disabled course leaves the catalogue, stays visible to enrolled students as unavailable, blocks new attempts and enrollments, keeps the running attempt submittable, comes back when re-enabled) and TC-INT-03 (deleted course gone from every list; history, result and running attempt kept) |
| T-089 (P1) | Not automated in the repository. TC-INT-01 run by hand in a headless browser (below) |
| T-090 | Every screen opened with data, empty data and a failing request; loading skeletons, empty messages, error with Retry and recovery confirmed. TC-PLT-01 passes |
| T-091 (P1) | Not done |
| T-092 | Security headers (CSP, HSTS, nosniff, frame options, no `X-Powered-By`), no CORS for other origins, operator objects rejected (TC-PLT-03), log capture shows no password, access token, refresh cookie or secret. Secrets scan of all git history: placeholders only, `.env` never tracked. `npm audit`: see remaining issues |
| T-093 | All 22 routes (visitor, admin, student, cross-role) at 360, 768 and 1280 px: no horizontal overflow, no page errors. Keyboard-only login works and returns to the requested page; focus rings show on links and buttons |
| T-094 (P1) | Not done; TC-PLT-06 not run |
| T-095 | Two defects fixed (below); full suite re-run |

**Defects found and fixed**

1. On the result review at 360 px, "Your answer, Correct answer" squeezed the option text to one letter per line. `ReviewOption` now lets the marks drop below the text on narrow rows (`components/AnswerOption.jsx` and `.module.css`).
2. When the refresh limiter answered 429 during session restore, the app said "Could not reach the server". It now says "Too many requests. Wait a moment, then retry." with Retry (`AuthProvider.jsx`, `SessionLoader.jsx`, web test added). The documented limits are unchanged.

**Other changes**: `createLogger(env, destination)` takes an optional destination so the log test can read the output.

**Tests performed**

- `npm test`: API 175 passed (13 files), web 9 passed. Lint, format check and production build pass.
- TC-INT-01 on a clean database (admin seeded): admin creates and enables a course with a thumbnail, builds and activates a two-question test in the UI; a new student registers, enrolls, takes and submits it (1 / 2) and sees "1 of 1" on the dashboard; the admin dashboard lists the enrollment and the submission, the roster shows the student, and the test's duration is locked.
- TC-AUTH-13: a student opening `/admin` sees the 403 page; a visitor opening a student page goes to login and returns after logging in.
- TC-AUTH-14 (API started with `ACCESS_TOKEN_TTL=15s`): after expiry one request gets 401, one refresh succeeds, the request is retried and the page loads without a prompt.
- TC-AUTH-15: after revoking the session in the database, one 401 and one refused refresh lead to the login page with "Your session ended"; no further requests.
- TC-DASH-05 and TC-PLT-01: delayed and failing requests show skeletons, then an error with Retry that recovers.

**Remaining issues**

- `npm audit` reports one critical advisory in `cross-spawn` 7.0.6, reached through `argon2` → `cross-env`. It affects Windows only when spawning commands; the API never runs it. The fixed release was published on 2026-11-29, and the repository's `min-release-age=7` policy blocks it until 2026-12-06. Run `npm audit fix` after that date.
- In the browser console, a visitor's page load logs one 401 from the session-restore refresh. This is the expected answer for "no session", not an error in the app.
- P1 tasks T-089 (Playwright in the repository), T-091 (coverage) and T-094 (`explain()` check) are not done.

## Module 8: Documentation and delivery (T-096 to T-109)

Branch `docs/delivery` (stacked on `feat/qa`).

**Completed tasks**

| Task | Result |
|---|---|
| T-096 | `application/server/src/docs/openapi.js` documents all 31 endpoints (request schemas are the shared Zod schemas; response schemas follow the serializers), served at `/api/docs` outside production and exported to `docs/api/openapi.json` with `npm run docs:openapi`. A test checks that E01 to E31 are all present |
| T-097 | `README.md`: requirements, setup, run, mock mode, tests, API files, production notes, layout |
| T-098 (P1) | `docs/database.md` (now `docs/database-schema.md`): collections, fields, rules, indexes, relationships |
| T-104 | `docs/ai-usage.md` updated for modules 2 to 8; test report and handover below |
| T-105 | `docs/api/elearning.postman_collection.json` and `elearning.postman_environment.json` (since replaced by `postman/E-Learning-Platform.postman_collection.json` and its environment): every endpoint in run order, ids and tokens saved between requests, no credentials stored |
| T-106 | `docs/test-report.md`: 73 test cases, 72 Pass, 1 Not run (TC-PLT-06) |
| T-107 | `docs/screenshots/`: 18 screenshots of the admin and student journeys at 1280 and 360 px, demo data only |
| T-089 (P1, from module 7) | `e2e/journeys.spec.js`: TC-INT-01 in Playwright; `playwright.config.js` accepts an optional `PLAYWRIGHT_CHROMIUM_PATH` |
| T-109 | Clean-clone check, secrets scan and link check (below). Repository access for the assessor is blocked: branches could not be pushed |
| T-099 to T-103, T-108 (P1/P2) | Not done: no deployment, no demo data script |

**Defect found and fixed**: the Inter font's contextual alternates drew `->` in quiz text as an arrow. `application/client/src/app/global.css` turns them off for body text and inputs.

**Tests performed**

- `npm test`: API 175 passed, web 9 passed. Lint, format check and build pass. `npm run test:e2e`: 3 passed.
- The Postman collection ran in order against the local API: 33 requests, 36 of 36 assertions passed (with a local runner; `newman` could not be downloaded in this session).
- A `<script>` course title and an `<img onerror>` description render as text with no dialog (TC-PLT-07, manual part).

**Remaining issues**

- GitHub push is refused (403): the Claude GitHub App has no access to `nithish-27/e-learning-platform`, so no branch is on GitHub and no pull request exists.
- See the known issues in `docs/test-report.md`.
