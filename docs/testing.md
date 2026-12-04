# Testing

How the project is tested, how to run each suite, where the reports go and how to read them.

## Suites and tools

| Suite                 | What it covers                                                                                                                                                                                                    | Tools                                                                                     | Where                                                   |
| --------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------- | ------------------------------------------------------- |
| Frontend              | Pages and components in a simulated browser: rendering, interactions, form validation, auth flows, role guards, course and test management, enrollment, test taking, results, loading, empty and error states | Vitest, jsdom, Testing Library, user-event, MSW (the same mock API as `npm run dev:mock`) | `apps/web/src/**/*.test.{js,jsx}`                       |
| Backend               | Routes through Express in the same process (supertest), services, models and database rules, password hashing, tokens, scoring, error mapping                                                                    | Vitest, supertest, MongoDB                                                                | `apps/api/test/*.test.js`, `apps/api/src/**/*.test.js` |
| API (HTTP)            | Every contract endpoint (E01 to E31) called over HTTP on the real server process: success, validation, ids, auth, roles, duplicates, business rules, error envelopes, rate limits                                 | Vitest and `fetch` against `node apps/api/src/server.js`                                  | `apps/api/api-tests/*.api.test.js`                      |
| End-to-end            | Admin and student journeys in a real browser                                                                                                                                                                      | Playwright                                                                                | `e2e/`                                                  |
| Postman (manual tool) | All 31 endpoints in order, plus negative and security cases                                                                                                                                                       | Postman                                                                                   | `docs/api/elearning.postman_collection.json`            |

No tool was added for this setup: Vitest, Testing Library, MSW, supertest and `@vitest/coverage-v8` were already dependencies.

## Test data and isolation

- **Backend suite**: database `elearn_test`. It is emptied before every test; the helper refuses any database whose name does not end in `_test`.
- **API (HTTP) suite**: database `elearn_api_test`. For each test file it is dropped and re-created, the admin is seeded with the same function as `npm run db:seed`, and a fresh server process starts on a free port. A fresh process also means fresh rate limit counters. All other data (students, courses, tests, attempts) is created through the API itself.
- **Frontend suite**: no database. Requests go to the in-memory mock API, which is reset after each test.
- All credentials and secrets used by tests are test-only values in `apps/api/vitest.config.js` and `apps/api/api-tests/config.js`. No suite reads `.env`, and none touches the development database `elearn` or any production data.
- MongoDB must be running for the backend and API suites:

```bash
docker compose up -d --wait
```

## Commands

Run everything (frontend and backend):

```bash
npm test
```

Frontend only:

```bash
npm run test:web
```

Backend only:

```bash
npm run test:api
```

Frontend with coverage:

```bash
npm run coverage:web
```

Backend with coverage:

```bash
npm run coverage:api
```

API (HTTP) suite against the running server:

```bash
npm run api:test
```

API suite, chosen files only (names match `apps/api/api-tests/<name>.api.test.js`):

```bash
npm run api:test -- auth attempts
```

API testing report (runs the suite, then writes the report, the reference and the machine-readable results):

```bash
npm run api:test:report
```

Rebuild the API inventory, reference and report from the last run without running again:

```bash
npm run api:inventory
```

All three suites with coverage, then the combined summary and the test case sheet:

```bash
npm run test:report
```

Rebuild the combined summary from existing results:

```bash
npm run test:report -- --skip-run
```

Every command exits with a non-zero code when a test fails or a coverage threshold is missed.

## Reports

`npm run test:report` writes:

| Report                                | Location                                                                    | Committed                    |
| ------------------------------------- | --------------------------------------------------------------------------- | ---------------------------- |
| Combined summary                      | `reports/summary.html`, `reports/summary.md`                                | yes                          |
| Test case sheet (every test, all suites) | `reports/test-cases.csv`                                                 | yes                          |
| JUnit XML per suite                   | `reports/web/junit.xml`, `reports/api/junit.xml`, `reports/api-testing/junit.xml` | yes                    |
| Raw results per suite (JSON)          | `reports/<suite>/results.json`                                              | yes                          |
| Coverage summary per suite (JSON)     | `reports/web/coverage-summary.json`, `reports/api/coverage-summary.json`    | yes                          |
| Coverage HTML, per file and line      | `reports/web/coverage/index.html`, `reports/api/coverage/index.html`        | no (rebuilt by each run)     |
| LCOV, for editors and CI tools        | `reports/<suite>/coverage/lcov.info`                                        | no                           |

`npm run api:test:report` writes, in `reports/api-testing/`:

| Report                     | Contents                                                                                                                                               |
| -------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `api-test-report.md`, `.html` | Executive summary, inventory by module, every scenario with its requests (expected and actual status), security checks, response and error analysis, failures, gaps and notes |
| `api-reference.md`         | Each endpoint: module, method, path, access, headers, parameters, request schema, documented and observed responses, and a recorded success and error example |
| `endpoint-results.json`    | Per-endpoint results: documented, implemented, tested, counts, statuses                                                                                |
| `calls.jsonl`              | Every recorded HTTP call: test, endpoint, request (secrets replaced), expected and actual status, response, duration                                  |
| `api-test-cases.csv`       | Test case sheet for the HTTP suite                                                                                                                     |
| `postman-run.txt`          | Output of the last Postman collection run                                                                                                              |

The summary, the sheets and the API report are built only from the results files of the run. If a suite did not run, the summary says "no results"; nothing is filled in by hand except `apps/api/api-tests/FINDINGS.md`, which the API report includes under its own heading as investigation notes.

## Reading coverage

Coverage is measured with V8 on the source files of each app (`apps/web/src`, `apps/api/src`). Test files, the mock API and entry points that only start a process (`main.jsx`, `server.js`, `docs/export.js`, `db/syncIndexes.js`) are excluded.

| Metric     | Meaning                                                                       |
| ---------- | ----------------------------------------------------------------------------- |
| Statements | Share of executable statements that ran at least once                         |
| Branches   | Share of `if`/`else`, `? :`, `&&`/`??` and `switch` paths taken               |
| Functions  | Share of functions called at least once                                       |
| Lines      | Share of lines with code that ran                                             |

Minimums, enforced by both Vitest configs:

| Suite    | Statements | Branches | Functions | Lines |
| -------- | ---------: | -------: | --------: | ----: |
| Frontend |        88% |      80% |       88% |   88% |
| Backend  |        88% |      80% |       90% |   88% |

The targets sit just below the current values, so a change that removes tests or adds untested code fails the run. They are deliberately not 100%: what remains uncovered is listed in the summary under "Coverage gaps" (files under 80% lines) and explained below. In the coverage HTML, red lines never ran and yellow marks a branch that was taken only one way.

High coverage says code ran, not that it was checked. The suites assert on what users and clients see (text, status codes, response bodies, stored data), and the HTTP suite checks the API from outside the process. The HTTP suite has no coverage figure because the server runs in a separate process.

## Known gaps

- **Frontend**
  - The route crash page (`RouteErrorBoundary.jsx`) is not exercised.
  - Some failure branches are only partly covered: course status and delete actions when the server refuses, course and test edit when the item was deleted elsewhere, and the thumbnail fallback image.
  - Real multipart uploads cannot run in jsdom. The upload test checks that a multipart request is sent; the API tests check the server side.
- **Backend**
  - The command-line parts of `db/seed.js` run only as a script. The seeding function itself is tested.
  - `500` responses are covered by unit tests, not over HTTP.
- **API (HTTP)**: see "Investigation notes" in `reports/api-testing/api-test-report.md`.
- **Browser journeys**: covered by `npm run test:e2e` (needs the dev servers), which is not part of `test:report`.

## Adding tests

- **Frontend**
  - Put a feature test beside the feature, for example `src/features/<feature>/<feature>.test.jsx`.
  - Render a page with `renderApp(path, { as: 'admin' | 'student' })` from `src/test/renderApp.jsx`.
  - To simulate failures or empty data, use `failWith`, `networkError`, `emptyList` and `neverAnswer`.
- **Backend**: use the factories in `apps/api/test/helpers.js` and call `useDatabase()` once per file.
- **API (HTTP)**
  - Call `useServer()` once per file.
  - Build data with the helpers in `apps/api/api-tests/harness.js`.
  - Name the `describe` block after the contract id (for example `E07 POST /admin/courses`) and start each test name with its scenario type (`[success]`, `[validation]`, `[auth]`, `[role]`, `[not-found]`, `[duplicate]`, `[business]`, `[security]`, `[edge]`, `[error]`), so the report can map it.
  - Keep each file under 10 logins and 10 registrations, the real per-process limits.
