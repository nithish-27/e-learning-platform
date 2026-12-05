# Postman Testing Guide

How to test the E-Learning Platform API with the Postman collection in `postman/`.

| File | Contents |
|---|---|
| [postman/E-Learning-Platform.postman_collection.json](../postman/E-Learning-Platform.postman_collection.json) | 84 requests in 8 folders covering all 31 endpoints (E01 to E31), with 369 assertions |
| [postman/E-Learning-Platform.postman_environment.json](../postman/E-Learning-Platform.postman_environment.json) | The "E-Learning Platform - Local" environment: server address, admin login, and the tokens and ids captured during a run |
| [postman/fixtures/thumbnail.png](../postman/fixtures/thumbnail.png) | Image uploaded by the thumbnail request |
| [scripts/postman-collection.js](../scripts/postman-collection.js) | Generator for the two JSON files (`npm run postman:build`) |
| [reports/postman/](../reports/postman/) | Output and JUnit XML of the last recorded run |

The requests follow the routes in `application/server/src` and the contract in [system-architecture.md, section 7](system-architecture.md#7-api-architecture-and-specification). Every request name starts with its endpoint id. Field-level details are in [api-documentation.md](api-documentation.md).

## Contents

- [What the collection covers](#what-the-collection-covers)
- [Setting up](#setting-up)
- [Authentication](#authentication)
- [Execution order](#execution-order)
- [Running the whole collection](#running-the-whole-collection)
- [Running individual requests](#running-individual-requests)
- [Automated tests](#automated-tests)
- [Latest results](#latest-results)
- [Troubleshooting](#troubleshooting)
- [Maintaining the collection](#maintaining-the-collection)

## What the collection covers

| Folder | Endpoints | Journey |
|---|---|---|
| 00 Setup and health | E31 | Checks the server and the database, and creates a run id for unique titles |
| 01 Authentication | E01 to E05 | Admin login, student registration and login, current user, refresh with rotation, logout; duplicate email, invalid fields, wrong and missing password, missing and tampered token, missing `Origin`, refresh after logout |
| 02 Course management (admin) | E06 to E12 | Create, list, view, update, upload the thumbnail, view enrolled students; invalid fields, page size, malformed and unknown ids, student and anonymous access |
| 03 Test management (admin) | E13 to E18 | Create a test, add three questions, activate, deactivate, rename and reactivate, list, view, delete a draft; zero duration, unknown course, activating without questions, two correct options, changing the course, student access |
| 04 Student and enrollment | E20 to E24 | Browse the catalogue, course details, enroll, my courses with progress, dashboard; opening a test before enrolling, enrolling twice, unknown course, admin enrolling |
| 05 Test attempts and results | E25 to E30, E16 | Available tests, summary, start, resume, submit, result, history, updated progress and dashboard; correct answers hidden before submission, duration locked after the start, client-sent score, foreign and repeated answers, double submission, restarting a finished test, unknown attempt, admin reading a result |
| 06 Admin dashboard | E19, E12 | Totals, recent enrollments and submissions (names only), roster; student access |
| 07 Disable and clean up | E09, E17, E10 | Disable the course and check both views, delete the test and the course, check the result stays in the history |

The admin workflow (log in, create a course, create and activate a test, view the dashboard) runs through folders 01, 02, 03 and 06. The student workflow (register, log in, browse, enroll, view tests, submit, view results and history) runs through folders 01, 04 and 05.

Missing endpoints: none. Every endpoint documented in the contract is implemented and included. The API has no separate endpoints for "recent enrollments" or "recent submissions": both are part of E19, and course progress is part of E21, E23 and E24. The collection tests them there.

## Setting up

1. **Start MongoDB and the API** (see the [README](../README.md#getting-started)):

   ```bash
   docker compose up -d --wait
   ```

   ```bash
   npm run db:indexes
   ```

   ```bash
   npm run db:seed
   ```

   ```bash
   npm run dev
   ```

   Use a development or test database, never production data. The collection creates a student, a course and tests, and deletes the course and tests at the end (soft deletes, so the records stay in the database).

2. **Import the files** into Postman (File, Import): the collection and the environment from `postman/`.

3. **Select the environment** "E-Learning Platform - Local" (top right) and fill in its current values:

   | Variable | Set it to | Notes |
   |---|---|---|
   | `baseUrl` | `http://localhost:4000` | The API address. Change it for another server |
   | `appOrigin` | `http://localhost:5173` | Must equal the API's `APP_ORIGIN`; sent as `Origin` by refresh and logout |
   | `adminEmail` | The `ADMIN_EMAIL` from your `.env` | The account `npm run db:seed` created |
   | `adminPassword` | The `ADMIN_PASSWORD` from your `.env` | Secret type. Keep it in the current value only, so it is not synced or exported |

   Leave the other variables empty: the requests fill them in.

   | Variable | Filled by | Holds |
   |---|---|---|
   | `adminToken` | E02 Login as admin | Admin access token |
   | `studentToken` | E02 Login as the student, E03 | Student access token |
   | `accessToken` | Every login and refresh | The latest access token (used by E05) |
   | `refreshToken` | Every login and refresh | The refresh token, read from the `Set-Cookie` header |
   | `studentEmail`, `studentPassword` | E01 pre-request script | A new student for each run, with a generated email and random password |
   | `courseId`, `testId`, `draftTestId`, `attemptId` | The create and start requests | Ids passed to later requests |

4. **Thumbnail upload (Postman app only):** set the working directory to the `postman` folder (Settings, General, Working directory) so `fixtures/thumbnail.png` is found. Otherwise choose any JPEG, PNG or WebP of at most 2 MB in the Body tab of "E11 Upload the thumbnail".

No credentials, tokens or secrets are stored in the collection or environment files.

## Authentication

The collection uses the API's real mechanism:

- **Access token (JWT).** Login (E02) and refresh (E03) return `data.accessToken`. The test scripts save it to `adminToken` or `studentToken`, and to `accessToken`. Folders 02, 03 and 06 send `Authorization: Bearer {{adminToken}}` and folders 04 and 05 send `{{studentToken}}` (folder-level auth). Requests that check another role override it, and requests that must be anonymous use "No Auth". Tokens expire after 15 minutes by default; run the login requests again if a later request answers 401.
- **Refresh token (cookie).** Login sets `refreshToken` as an `HttpOnly; Secure; SameSite=Strict` cookie on `/api/v1/auth`. Postman does not always send a `Secure` cookie to `http://localhost`, so the scripts copy the value from `Set-Cookie` into `{{refreshToken}}`, and E03 and E04 send it explicitly as `Cookie: refreshToken={{refreshToken}}`, together with `Origin: {{appOrigin}}`.
- **Rotation.** Each refresh replaces the refresh token; the collection checks that the value changed. After logout (E04), refresh with the old token answers 401.

## Execution order

Run the folders in order, top to bottom: each folder uses tokens and ids from the ones before it.

| Folder | Needs |
|---|---|
| 00 | A running API |
| 01 | `adminEmail` and `adminPassword` |
| 02, 03 | `adminToken` (01) |
| 04 | `studentToken` (01), `courseId` (02), `testId` (03) |
| 05 | Folder 04 (the student must be enrolled) and the answer key saved by "E18 Save three questions" |
| 06 | Folder 05 (it checks the latest enrollment and submission) |
| 07 | All of the above |

The login and register endpoints allow 10 requests per IP in 15 minutes. One run uses 4 login and 3 register requests, so run the full collection at most twice in 15 minutes against the same server, or restart the API to reset the counters.

## Running the whole collection

### In the Postman app

1. Select the environment and fill in the admin login.
2. Open the collection, choose **Run**, keep the folder order, and leave the iterations at 1.
3. Start the run. Every request should pass; results appear per request and test.

### From the command line with Newman

[Newman](https://www.npmjs.com/package/newman) is Postman's command-line runner. It is not a project dependency; `npx` downloads it. Run from the repository root, with your admin login in shell variables rather than typed into the command:

```bash
npx newman run postman/E-Learning-Platform.postman_collection.json -e postman/E-Learning-Platform.postman_environment.json --env-var "adminEmail=$ADMIN_EMAIL" --env-var "adminPassword=$ADMIN_PASSWORD" --working-dir postman
```

Add `--env-var baseUrl=http://localhost:4100` for another address. For a JUnit report, add `--reporters cli,junit --reporter-junit-export reports/postman/junit.xml`. Do not commit Newman's JSON reporter output: it contains request bodies, including the admin password.

Newman exits with code 1 if any assertion fails, so the command can run in CI.

## Running individual requests

1. Run "E02 Login as admin" first, and for student requests the folder 01 requests up to "E02 Login as the student". This fills in the tokens.
2. Make sure the ids a request uses are set (`courseId`, `testId`, `attemptId`). You can paste an existing id into the environment instead of creating one.
3. Send the request. The **Test Results** tab shows its assertions.

Some requests depend on state and pass only at their place in the run: for example "E22 Enroll again (409)" needs a previous enrollment, and "E28 Submit two right answers and one wrong" needs a running attempt and the answer key from E18.

## Automated tests

Every request has tests, and two collection-level scripts run around every request:

- **Before each request:** stops with a clear message when no environment is selected.
- **After each request:** checks the `X-Request-Id` header and the response envelope: `{ data }` for success, `{ error: { code, message, details } }` with no stack trace or database detail for errors, and an empty body for 204.

The request-level tests check:

| Area | Examples |
|---|---|
| Status codes | Every request asserts its exact status |
| Structure | Required fields of users, sessions, courses, tests, attempts, results, dashboards; list `meta` |
| Authentication | Successful logins, JWT shape, refresh cookie attributes, rotation, logout revoking the session, wrong and missing password, missing and tampered token |
| Validation | Field errors listed in `details`; unknown fields such as `role`, `courseId` or `score` rejected |
| Roles | Students on admin endpoints and admins on student endpoints answer 403 `FORBIDDEN` |
| Ids | Malformed id 400, unknown id 404, deleted course and test 404 |
| Duplicates | Email taken, enrollment twice, submission twice, restarting a finished test |
| Business rules | Activation needs questions, duration locked after the first attempt, enrollment needed before a test, disabled course hidden from the catalogue but visible to enrolled students, results kept after deletion |
| Scoring | Two right answers and one wrong give 2 of 3, 67%; the review shows the chosen and the correct option for each question |
| Answer secrecy | No `isCorrect` in available tests, the started or resumed attempt, or the running result |

## Latest results

Recorded run with Newman 6.2.3 against a local API on a dedicated database (`elearn_postman_test`, dropped afterwards), with an admin account created for the run:

| Item | Executed | Failed |
|---|---:|---:|
| Requests | 84 | 0 |
| Pre-request scripts | 91 | 0 |
| Test scripts | 168 | 0 |
| Assertions | 369 | 0 |

The collection was run twice on the same database (the second time with existing data from the first run). Both runs passed every assertion. The full output of the second run is in [reports/postman/newman-run.txt](../reports/postman/newman-run.txt), with JUnit XML in [reports/postman/junit.xml](../reports/postman/junit.xml).

## Troubleshooting

| Symptom | Cause and fix |
|---|---|
| "Select the E-Learning Platform environment and set baseUrl." | No environment selected |
| "Set adminEmail and adminPassword in the environment" | Fill in the admin login from your `.env` |
| E02 Login as admin answers 401 | Wrong admin login, or `npm run db:seed` was not run |
| Many requests answer 429 | Rate limit reached. Wait 15 minutes or restart the API |
| Requests answer 401 after a pause | Access tokens expired (15 minutes). Run the login requests again |
| E03 or E04 answer 403 `ORIGIN_NOT_ALLOWED` | `appOrigin` differs from the API's `APP_ORIGIN` |
| E11 answers 400 `INVALID_FILE` | The image was not found: set the working directory or choose the file again |
| Folder 06 fails on the latest enrollment or submission | Someone else used the same server during the run, or folders were skipped |

## Maintaining the collection

The JSON files are generated: change `scripts/postman-collection.js`, then rebuild them.

```bash
npm run postman:build
```

When an endpoint changes, update its request and tests there, along with `application/server/src/docs/openapi.js` and [api-documentation.md](api-documentation.md).
