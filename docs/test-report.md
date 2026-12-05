# Test execution report

> This report records the plan's test cases at module 8 delivery. The test suite has grown since; current results for every suite are in [reports/summary.md](../reports/summary.md) and [reports/api-testing/api-test-report.md](../reports/api-testing/api-test-report.md), and [testing.md](testing.md) explains how to produce them.

Run on 2026-12-04 on branch `docs/delivery`: commit `3b322a4` (module 7) plus the module 8 changes committed with this report. Commands: `npm test`, `npm run lint`, `npm run format:check`, `npm run build`, `npm run test:e2e`. No automated test was skipped. Environment: Node.js 24, MongoDB 8 single-node replica set in Docker, headless Chromium for browser checks.

## Summary

| Item | Result |
|---|---|
| Test cases in the plan | 73 |
| Pass | 73 (TC-PLT-06 on 2026-12-05) |
| Fail | 0 |
| Not run | 0 |
| API automated tests (`npm test -w @elearn/api`) | 175 passed in 13 files |
| Web automated tests (`npm test -w @elearn/web`) | 9 passed in 2 files |
| End-to-end (`npm run test:e2e`) | 3 passed |
| Postman collection (all 33 requests) | 36 of 36 assertions passed |
| Lint, format check, production build | Pass (build warns that one chunk is over 500 kB) |

## Automated test files

| File | Tests | Covers |
|---|---|---|
| `application/server/test/app.test.js` | 7 | Health, envelope, broken JSON, body limit, rate limit, API description lists E01 to E31, validation, environment checks |
| `application/server/test/database.test.js` | 2 | Transactions on the replica set, health when connected |
| `application/server/test/auth.test.js` | 11 | TC-AUTH-01 to 12 |
| `application/server/test/courses.test.js` | 9 | TC-CRS-01 to 06, 08, 09, TC-PLT-07 |
| `application/server/test/enrollments.test.js` | 6 | TC-STU-01 to 06, TC-CRS-07, 10 |
| `application/server/test/tests.test.js` | 9 | TC-TST-01 to 08 |
| `application/server/test/attempts.test.js` | 16 | TC-ATT-01 to 12, 15, 16, TC-TST-08, concurrency |
| `application/server/test/dashboard.test.js` | 12 | TC-STU-07 to 09, TC-DASH-01 to 04 |
| `application/server/test/integration.test.js` | 8 | TC-INT-02, 03 |
| `application/server/test/security.test.js` | 82 | Role matrix over every protected endpoint, headers, CORS, injection, log redaction |
| `application/server/src/**/*.test.js` | 13 | Password hashing, scoring and deadline, progress |
| `application/client/src/**/*.test.*` | 9 | Guards, return paths, countdown, forms, test taking and course creation against the mock API, rate-limited session restore |
| `e2e/journeys.spec.js` | 3 | TC-INT-01 in a real browser |

## Results by test case

"Auto" cases are covered by the files named. "Manual" cases were run in headless Chromium against the running app; the module named in the evidence has the details in [progress-report.md](progress-report.md).

| ID | Scenario | Priority | Result | Evidence |
|---|---|---|---|---|
| TC-PLT-01 | Submit invalid form; API returns an error | P0 (Manual) | Pass | Browser: empty forms show field errors; a failing list shows Retry and recovers (module 7) |
| TC-PLT-02 | Every page at 360 px | P0 (Manual) | Pass | Browser sweep of all 22 routes at 360, 768 and 1280 px: no overflow, no page errors (module 7) |
| TC-PLT-03 | `{ "$ne": null }` as email; unknown field; bad ID | P0 (Auto) | Pass | `test/app.test.js`, `test/security.test.js` (operator objects, unknown fields, bad ids → 400) |
| TC-PLT-04 | Forced server error; malformed JSON | P0 (Auto) | Pass | `test/app.test.js` (generic 500 without detail; broken JSON → 400 `INVALID_JSON`) |
| TC-PLT-05 | Start without `JWT_ACCESS_SECRET`; scan git history | P0 (Auto + manual) | Pass | `test/app.test.js` (startup refuses a missing or short secret, names only); git history scan: placeholders only, `.env` never tracked (module 7) |
| TC-PLT-06 | Run `db:indexes`; `explain()` list queries | P1 (Manual) | Pass | Run 2026-12-05 after adding indexes: no list or count query reads a whole collection without an index. See [Query plan check](#query-plan-check-tc-plt-06) |
| TC-PLT-07 | Oversized body; `<script>` in a title | P0 (Auto + manual) | Pass | `test/app.test.js`, `test/courses.test.js` (413, script text stored as text); browser: `<script>` title and `<img onerror>` description shown literally, no dialog (module 8) |
| TC-AUTH-01 | Register a valid student | P0 (Auto) | Pass | `test/auth.test.js` |
| TC-AUTH-02 | Same email in different letter case | P0 (Auto) | Pass | `test/auth.test.js` |
| TC-AUTH-03 | Password of 7, 8, 128, 129; send `role: admin` | P0 (Auto) | Pass | `test/auth.test.js` |
| TC-AUTH-04 | Correct login | P0 (Auto) | Pass | `test/auth.test.js` |
| TC-AUTH-05 | Wrong password; unknown email | P0 (Auto) | Pass | `test/auth.test.js` |
| TC-AUTH-06 | Exceed the login limit | P0 (Auto) | Pass | `test/auth.test.js` |
| TC-AUTH-07 | Refresh; reuse old token; wrong Origin | P0 (Auto) | Pass | `test/auth.test.js` |
| TC-AUTH-08 | Logout then refresh | P0 (Auto) | Pass | `test/auth.test.js` |
| TC-AUTH-09 | Inspect stored user and responses | P0 (Auto) | Pass | `test/auth.test.js` |
| TC-AUTH-10 | Run the seed twice | P0 (Auto) | Pass | `test/auth.test.js` |
| TC-AUTH-11 | No, expired, tampered token | P0 (Auto) | Pass | `test/auth.test.js` |
| TC-AUTH-12 | Student calls admin API; admin calls student API | P0 (Auto) | Pass | `test/auth.test.js`, `test/security.test.js` (role matrix) |
| TC-AUTH-13 | Student opens admin URL; visitor opens dashboard | P0 (Manual) | Pass | Browser: student on `/admin` sees the 403 page; visitor goes to login and returns after logging in (module 7) |
| TC-AUTH-14 | Access token expires during use | P0 (Manual) | Pass | Browser with `ACCESS_TOKEN_TTL=15s`: one 401, one refresh, one retry, page loads (module 7) |
| TC-AUTH-15 | Refresh fails | P0 (Manual) | Pass | Browser after revoking the session: one 401, one refused refresh, login page with "Your session ended", no loop (module 7) |
| TC-CRS-01 | Create course | P0 (Auto) | Pass | `test/courses.test.js` |
| TC-CRS-02 | Title of 2, 3, 120, 121; bad status | P0 (Auto) | Pass | `test/courses.test.js` |
| TC-CRS-03 | Upload and replace image | P0 (Auto) | Pass | `test/courses.test.js` |
| TC-CRS-04 | Text renamed `.jpg`; SVG; over 2 MB | P0 (Auto) | Pass | `test/courses.test.js` |
| TC-CRS-05 | List with 0, 1 and more than one page | P0 (Auto) | Pass | `test/courses.test.js` |
| TC-CRS-06 | Edit; edit unknown ID | P0 (Auto) | Pass | `test/courses.test.js` |
| TC-CRS-07 | Disable, then browse and enroll as student | P0 (Auto) | Pass | `test/enrollments.test.js` |
| TC-CRS-08 | Delete; delete again | P0 (Auto) | Pass | `test/courses.test.js` |
| TC-CRS-09 | Student calls create, update, delete | P0 (Auto) | Pass | `test/courses.test.js` |
| TC-CRS-10 | Student list with and without students; student calls it | P0 (Auto) | Pass | `test/enrollments.test.js` |
| TC-STU-01 | Catalogue with enabled, disabled, deleted | P0 (Auto) | Pass | `test/enrollments.test.js` |
| TC-STU-02 | Detail of enabled; disabled and not enrolled | P0 (Auto) | Pass | `test/enrollments.test.js` |
| TC-STU-03 | Enroll | P0 (Auto) | Pass | `test/enrollments.test.js` |
| TC-STU-04 | Enroll twice, also in parallel | P0 (Auto) | Pass | `test/enrollments.test.js` |
| TC-STU-05 | Enroll in disabled course; admin enrolls | P0 (Auto) | Pass | `test/enrollments.test.js` |
| TC-STU-06 | Two students list courses | P0 (Auto) | Pass | `test/enrollments.test.js` |
| TC-STU-07 | 0 tests; 1 of 2 done; all done | P0 (Auto) | Pass | `test/dashboard.test.js`, `src/modules/dashboard/progress.test.js` |
| TC-STU-08 | Deactivate an unattempted test | P0 (Auto) | Pass | `test/dashboard.test.js` |
| TC-STU-09 | New and active student dashboard | P0 (Auto) | Pass | `test/dashboard.test.js` |
| TC-TST-01 | Create; create for deleted course | P0 (Auto) | Pass | `test/tests.test.js` |
| TC-TST-02 | List, edit, delete | P0 (Auto) | Pass | `test/tests.test.js` |
| TC-TST-03 | Save 1 and 100 long questions; 101 | P0 (Auto) | Pass | `test/tests.test.js` |
| TC-TST-04 | 1, 2, 6, 7 options | P0 (Auto) | Pass | `test/tests.test.js` |
| TC-TST-05 | Zero or two correct options | P0 (Auto) | Pass | `test/tests.test.js` |
| TC-TST-06 | Duration 0, 1, 300, 301, 1.5 | P0 (Auto) | Pass | `test/tests.test.js` |
| TC-TST-07 | Activate a complete and an empty test | P0 (Auto) | Pass | `test/tests.test.js` |
| TC-TST-08 | Edit questions or duration after an attempt | P0 (Auto) | Pass | `test/tests.test.js`, `test/attempts.test.js` |
| TC-ATT-01 | Enrolled and not enrolled students | P0 (Auto) | Pass | `test/attempts.test.js` |
| TC-ATT-02 | Start; start again | P0 (Auto) | Pass | `test/attempts.test.js` |
| TC-ATT-03 | Not enrolled; inactive test; disabled course | P0 (Auto) | Pass | `test/attempts.test.js` |
| TC-ATT-04 | Inspect all student responses before submit | P0 (Auto) | Pass | `test/attempts.test.js` |
| TC-ATT-05 | Submit full and partial answers | P0 (Auto) | Pass | `test/attempts.test.js` |
| TC-ATT-06 | Submit twice and in parallel; start afterwards | P0 (Auto) | Pass | `test/attempts.test.js` |
| TC-ATT-07 | Foreign option; repeated question | P0 (Auto) | Pass | `test/attempts.test.js` |
| TC-ATT-08 | Submit another student's attempt | P0 (Auto) | Pass | `test/attempts.test.js` |
| TC-ATT-09 | All right, all wrong, none; send `score` | P0 (Auto) | Pass | `test/attempts.test.js`, `src/modules/attempts/scoring.test.js` |
| TC-ATT-10 | Read another student's result | P0 (Auto) | Pass | `test/attempts.test.js` |
| TC-ATT-11 | Delete test, open history | P0 (Auto) | Pass | `test/attempts.test.js` |
| TC-ATT-12 | Submit at deadline +29 s and +31 s | P0 (Auto) | Pass | `test/attempts.test.js`, `src/modules/attempts/scoring.test.js` (deadline boundaries) |
| TC-ATT-13 | Change selection; try to leave | P0 (Manual) | Pass | Browser: changing a selection keeps the latest; Back shows "Leave the test?" (module 5) |
| TC-ATT-14 | Countdown reaches zero | P0 (Manual) | Pass | Browser: a 1-minute test submitted itself at zero with exactly one submit request (module 5) |
| TC-ATT-15 | Start, then deactivate or delete the test, or disable or delete the course; list and resume. Try a new start as another student | P0 (Auto) | Pass | `test/attempts.test.js` |
| TC-ATT-16 | Test summary before start, in progress, finished; not enrolled | P0 (Auto) | Pass | `test/attempts.test.js` |
| TC-DASH-01 | Empty and seeded database | P0 (Auto) | Pass | `test/dashboard.test.js` |
| TC-DASH-02 | Delete a test; add attempts | P0 (Auto) | Pass | `test/dashboard.test.js` |
| TC-DASH-03 | Seven enrollments and submissions | P0 (Auto) | Pass | `test/dashboard.test.js` |
| TC-DASH-04 | Student calls stats | P0 (Auto) | Pass | `test/dashboard.test.js`, `test/security.test.js` |
| TC-DASH-05 | Loading, error, small screen | P0 (Manual) | Pass | Browser: delayed failing stats request shows skeletons, then error with Retry that recovers; 360 px layout checked (module 6) |
| TC-INT-01 | Admin creates course and test; student registers, enrolls, submits; admin sees it | P0 (Manual) | Pass | Browser on a clean database (module 7) and `e2e/journeys.spec.js` (3 of 3 passed, module 8) |
| TC-INT-02 | Disable a course during use | P0 (Auto) | Pass | `test/integration.test.js` |
| TC-INT-03 | Delete a course with history | P0 (Auto) | Pass | `test/integration.test.js` |

## Defects found during testing

| Found in | Defect | Fix |
|---|---|---|
| Module 3 browser check | Toasts covered the sticky save bar | Notifications moved to the top centre |
| Module 7 | Result review at 360 px squeezed option text to one letter per line | Marks wrap below the text on narrow rows |
| Module 7 | A rate-limited session restore said "Could not reach the server" | Shows "Too many requests. Wait a moment, then retry." |
| Module 8 | The Inter font drew `->` in an option as an arrow, changing what the answer says | Contextual alternates turned off for body text and inputs |

## Known issues

- `npm audit`: one critical advisory in `cross-spawn` 7.0.6 (reached through `argon2` → `cross-env`; Windows only, not used at runtime). The fix is blocked by the repository's `min-release-age=7` until 2026-12-06.
- The production build warns that the main chunk is over 500 kB.
- P1 task not done: T-091 (coverage target).

## Query plan check (TC-PLT-06)

Run on 2026-12-05 on branch `fix/list-query-indexes` against a scratch database: 5,000 students, 500 courses, 2,000 tests, 30,000 enrollments and 30,000 attempts of generated data. Indexes were created with `npm run db:indexes`. The list and dashboard service functions were called, the queries they sent were captured with the MongoDB profiler, and each was passed to `explain()`. Counts below are for this data set. Response times were not measured.

The first run, before any change, found collection scans in the admin course and test lists and counts, the dashboard recent enrollments and attempt total, and a poor index for recent submissions. Three indexes were added, two single-field indexes were replaced by compound ones, and the attempt total now counts through the `_id` index. The rerun showed no collection scan:

| Query | Plan after the change | Documents read, returned |
|---|---|---|
| Admin course list | `IXSCAN` on `deletedAt, createdAt, _id` | 20, 20 (was 500, 20) |
| Admin test list (all courses) | `IXSCAN` on `deletedAt, createdAt, _id` | 1,894, one result document: the page and the total come from one pipeline |
| Dashboard recent enrollments | `IXSCAN` on `enrolledAt, _id` | 5, 5 (was 30,000, 5) |
| Dashboard recent submissions | `IXSCAN` on `status, submittedAt, _id` | 5, 5 (was 29,400, 5) |
| Course, test and attempt totals | `COUNT_SCAN` | 0 documents, index keys only |

The student lists, the course roster, the admin tests of one course and the lookups by id use an index. Several of them still sort in memory after the index lookup.

`npm run db:indexes` never drops an index, so a database created before this change keeps the old `enrolledAt` and `submittedAt` indexes. They are harmless and can be dropped by hand.
