# API testing report

## 1. Executive summary

| | |
|---|---|
| Project | E-Learning Platform API (`apps/api`) |
| Date | 2026-12-04T17:25:13.173Z |
| Environment | node apps/api/src/server.js, NODE_ENV=test, one process per test file on a free local port; MongoDB 8 replica set, database elearn_api_test (dropped and re-created per test file); Node v24.22.3; Linux 6.18.44-fc-v1252 |
| Test data | Admin seeded with the db:seed function; all other data created through the API; test-only credentials |
| Contract (source of truth) | `docs/system-architecture.md`, endpoints E01 to E31 |
| Endpoints documented | 31 |
| Endpoints implemented | 31 |
| Endpoints tested | 31 |
| Test cases | 206 |
| Passed | 206 |
| Failed | 0 |
| Skipped | 0 |
| Pass rate | 100.0% |
| HTTP requests made | 686 recorded (plus unrecorded bulk requests in the 300-request rate limit test) |
| Duration | 16.18 s |

Every number and example in this report comes from the run above: the tests started the real server, sent the requests over HTTP and recorded each response.

## 2. Endpoint inventory by module

### Auth

| ID | Method | Path | Access | Implemented | Tests | Passed | Failed | Scenario types |
|---|---|---|---|---|---:|---:|---:|---|
| E01 | POST | `/api/v1/auth/register` | Public | yes | 7 | 7 | 0 | duplicate, edge, security, success, validation |
| E02 | POST | `/api/v1/auth/login` | Public | yes | 5 | 5 | 0 | auth, security, success, validation |
| E03 | POST | `/api/v1/auth/refresh` | Public | yes | 4 | 4 | 0 | auth, security, success |
| E04 | POST | `/api/v1/auth/logout` | Public | yes | 3 | 3 | 0 | edge, security, success |
| E05 | GET | `/api/v1/auth/me` | Any logged-in user | yes | 7 | 7 | 0 | auth, role, security, success |

### Courses

| ID | Method | Path | Access | Implemented | Tests | Passed | Failed | Scenario types |
|---|---|---|---|---|---:|---:|---:|---|
| E06 | GET | `/api/v1/admin/courses` | Admin | yes | 5 | 5 | 0 | auth, edge, role, success |
| E07 | POST | `/api/v1/admin/courses` | Admin | yes | 8 | 8 | 0 | auth, edge, role, success, validation |
| E08 | GET | `/api/v1/admin/courses/:id` | Admin | yes | 5 | 5 | 0 | auth, not-found, role, success |
| E09 | PATCH | `/api/v1/admin/courses/:id` | Admin | yes | 6 | 6 | 0 | auth, not-found, role, success, validation |
| E10 | DELETE | `/api/v1/admin/courses/:id` | Admin | yes | 5 | 5 | 0 | auth, not-found, role, success |
| E11 | PUT | `/api/v1/admin/courses/:id/thumbnail` | Admin | yes | 9 | 9 | 0 | auth, edge, not-found, role, success, validation |
| E12 | GET | `/api/v1/admin/courses/:id/students` | Admin | yes | 7 | 7 | 0 | auth, edge, not-found, role, success, validation |
| E20 | GET | `/api/v1/courses` | Student | yes | 5 | 5 | 0 | auth, edge, role, success |
| E21 | GET | `/api/v1/courses/:id` | Student | yes | 6 | 6 | 0 | auth, business, not-found, role, success |

### Tests

| ID | Method | Path | Access | Implemented | Tests | Passed | Failed | Scenario types |
|---|---|---|---|---|---:|---:|---:|---|
| E13 | GET | `/api/v1/admin/tests` | Admin | yes | 6 | 6 | 0 | auth, role, success, validation |
| E14 | POST | `/api/v1/admin/tests` | Admin | yes | 7 | 7 | 0 | auth, edge, not-found, role, success, validation |
| E15 | GET | `/api/v1/admin/tests/:id` | Admin | yes | 5 | 5 | 0 | auth, not-found, role, success |
| E16 | PATCH | `/api/v1/admin/tests/:id` | Admin | yes | 8 | 8 | 0 | auth, business, not-found, role, success, validation |
| E17 | DELETE | `/api/v1/admin/tests/:id` | Admin | yes | 5 | 5 | 0 | auth, role, success, validation |
| E18 | PUT | `/api/v1/admin/tests/:id/questions` | Admin | yes | 12 | 12 | 0 | auth, business, edge, not-found, role, success, validation |

### Dashboard

| ID | Method | Path | Access | Implemented | Tests | Passed | Failed | Scenario types |
|---|---|---|---|---|---:|---:|---:|---|
| E19 | GET | `/api/v1/admin/stats` | Admin | yes | 5 | 5 | 0 | auth, edge, role, success |
| E24 | GET | `/api/v1/me/dashboard` | Student | yes | 6 | 6 | 0 | auth, business, edge, role, success |

### Enrollments

| ID | Method | Path | Access | Implemented | Tests | Passed | Failed | Scenario types |
|---|---|---|---|---|---:|---:|---:|---|
| E22 | POST | `/api/v1/courses/:id/enrollments` | Student | yes | 8 | 8 | 0 | auth, business, duplicate, role, success, validation |
| E23 | GET | `/api/v1/me/courses` | Student | yes | 5 | 5 | 0 | auth, edge, role, success |

### Attempts

| ID | Method | Path | Access | Implemented | Tests | Passed | Failed | Scenario types |
|---|---|---|---|---|---:|---:|---:|---|
| E25 | GET | `/api/v1/me/tests` | Student | yes | 5 | 5 | 0 | auth, edge, role, success |
| E26 | GET | `/api/v1/tests/:id` | Student | yes | 6 | 6 | 0 | auth, business, not-found, role, success |
| E27 | POST | `/api/v1/tests/:id/attempts` | Student | yes | 9 | 9 | 0 | auth, business, duplicate, role, success, validation |
| E28 | POST | `/api/v1/attempts/:id/submit` | Student | yes | 12 | 12 | 0 | auth, business, duplicate, not-found, role, security, success, validation |
| E29 | GET | `/api/v1/me/attempts` | Student | yes | 5 | 5 | 0 | auth, role, security, success |
| E30 | GET | `/api/v1/me/attempts/:id` | Student | yes | 8 | 8 | 0 | auth, business, not-found, role, security, success |

### System

| ID | Method | Path | Access | Implemented | Tests | Passed | Failed | Scenario types |
|---|---|---|---|---|---:|---:|---:|---|
| E31 | GET | `/api/health` | Public | yes | 3 | 3 | 0 | auth, edge, success |

Implemented but not in the contract:

- `GET /api/openapi.json` (development only (not served in production))

## 3. Results by endpoint and scenario

Each row is one test case. "Requests" lists every HTTP call it made: method, path, expected status (where the test asserts one in the call) and the status the server returned.

### E01 POST /api/v1/auth/register

| Scenario | Type | Requests: expected → actual | Result | Duration |
|---|---|---|---|---:|
| creates a student and never returns the password or hash | success | `POST /api/v1/auth/register` 201 → 201 | PASS | 59 ms |
| refuses an email that exists in any letter case | duplicate | `POST /api/v1/auth/register` 201 → 201<br>`POST /api/v1/auth/register` – → 409 | PASS | 76 ms |
| reports every missing field | validation | `POST /api/v1/auth/register` – → 400 | PASS | 4 ms |
| rejects a short password, a bad email and a one-letter name | validation | `POST /api/v1/auth/register` – → 400 | PASS | 3 ms |
| cannot register as an admin: unknown fields such as role are rejected | security | `POST /api/v1/auth/register` – → 400 | PASS | 2 ms |
| accepts a password of exactly 8 and rejects 129 characters | edge | `POST /api/v1/auth/register` 201 → 201<br>`POST /api/v1/auth/register` – → 400 | PASS | 35 ms |
| E01 register allows 10 accounts, then answers 429 | security | `POST /api/v1/auth/register` 201 → 201<br>`POST /api/v1/auth/register` 201 → 201<br>`POST /api/v1/auth/register` 201 → 201<br>`POST /api/v1/auth/register` 201 → 201<br>`POST /api/v1/auth/register` 201 → 201<br>`POST /api/v1/auth/register` 201 → 201<br>`POST /api/v1/auth/register` 201 → 201<br>`POST /api/v1/auth/register` 201 → 201<br>`POST /api/v1/auth/register` 201 → 201<br>`POST /api/v1/auth/register` 201 → 201<br>`POST /api/v1/auth/register` – → 429 | PASS | 286 ms |

### E02 POST /api/v1/auth/login

| Scenario | Type | Requests: expected → actual | Result | Duration |
|---|---|---|---|---:|
| returns an access token, the user and a locked-down refresh cookie | success | `POST /api/v1/auth/login` 200 → 200 | PASS | 65 ms |
| gives the same 401 for a wrong password and an unknown email | auth | `POST /api/v1/auth/login` – → 401<br>`POST /api/v1/auth/login` – → 401 | PASS | 57 ms |
| needs an email and a password | validation | `POST /api/v1/auth/login` – → 400 | PASS | 3 ms |
| rejects query operators instead of an email | security | `POST /api/v1/auth/login` – → 400 | PASS | 2 ms |
| E02 login allows 10 attempts, then answers 429 even with the right password | security | `POST /api/v1/auth/login` – → 401<br>`POST /api/v1/auth/login` – → 401<br>`POST /api/v1/auth/login` – → 401<br>`POST /api/v1/auth/login` – → 401<br>`POST /api/v1/auth/login` – → 401<br>`POST /api/v1/auth/login` – → 401<br>`POST /api/v1/auth/login` – → 401<br>`POST /api/v1/auth/login` – → 401<br>`POST /api/v1/auth/login` – → 401<br>`POST /api/v1/auth/login` – → 401<br>`POST /api/v1/auth/login` – → 429 | PASS | 357 ms |

### E03 POST /api/v1/auth/refresh

| Scenario | Type | Requests: expected → actual | Result | Duration |
|---|---|---|---|---:|
| rotates the cookie and returns a new session; reusing the old one revokes the family | success | `POST /api/v1/auth/login` 200 → 200<br>`POST /api/v1/auth/refresh` 200 → 200<br>`POST /api/v1/auth/refresh` – → 401<br>`POST /api/v1/auth/refresh` – → 401 | PASS | 57 ms |
| answers 401 without a cookie and with an unknown one | auth | `POST /api/v1/auth/refresh` – → 401<br>`POST /api/v1/auth/refresh` – → 401 | PASS | 4 ms |
| refuses a missing or foreign Origin (CSRF guard) | security | `POST /api/v1/auth/refresh` – → 403<br>`POST /api/v1/auth/refresh` – → 403 | PASS | 3 ms |
| E03 refresh allows 60 requests, then answers 429 | security | `POST /api/v1/auth/refresh` – → 401<br>`POST /api/v1/auth/refresh` – → 401<br>`POST /api/v1/auth/refresh` – → 401<br>`POST /api/v1/auth/refresh` – → 401<br>`POST /api/v1/auth/refresh` – → 401<br>`POST /api/v1/auth/refresh` – → 401<br>`POST /api/v1/auth/refresh` – → 401<br>`POST /api/v1/auth/refresh` – → 401<br>`POST /api/v1/auth/refresh` – → 401<br>`POST /api/v1/auth/refresh` – → 401<br>`POST /api/v1/auth/refresh` – → 401<br>`POST /api/v1/auth/refresh` – → 401<br>`POST /api/v1/auth/refresh` – → 401<br>`POST /api/v1/auth/refresh` – → 401<br>`POST /api/v1/auth/refresh` – → 401<br>`POST /api/v1/auth/refresh` – → 401<br>`POST /api/v1/auth/refresh` – → 401<br>`POST /api/v1/auth/refresh` – → 401<br>`POST /api/v1/auth/refresh` – → 401<br>`POST /api/v1/auth/refresh` – → 401<br>`POST /api/v1/auth/refresh` – → 401<br>`POST /api/v1/auth/refresh` – → 401<br>`POST /api/v1/auth/refresh` – → 401<br>`POST /api/v1/auth/refresh` – → 401<br>`POST /api/v1/auth/refresh` – → 401<br>`POST /api/v1/auth/refresh` – → 401<br>`POST /api/v1/auth/refresh` – → 401<br>`POST /api/v1/auth/refresh` – → 401<br>`POST /api/v1/auth/refresh` – → 401<br>`POST /api/v1/auth/refresh` – → 401<br>`POST /api/v1/auth/refresh` – → 401<br>`POST /api/v1/auth/refresh` – → 401<br>`POST /api/v1/auth/refresh` – → 401<br>`POST /api/v1/auth/refresh` – → 401<br>`POST /api/v1/auth/refresh` – → 401<br>`POST /api/v1/auth/refresh` – → 401<br>`POST /api/v1/auth/refresh` – → 401<br>`POST /api/v1/auth/refresh` – → 401<br>`POST /api/v1/auth/refresh` – → 401<br>`POST /api/v1/auth/refresh` – → 401<br>`POST /api/v1/auth/refresh` – → 401<br>`POST /api/v1/auth/refresh` – → 401<br>`POST /api/v1/auth/refresh` – → 401<br>`POST /api/v1/auth/refresh` – → 401<br>`POST /api/v1/auth/refresh` – → 401<br>`POST /api/v1/auth/refresh` – → 401<br>`POST /api/v1/auth/refresh` – → 401<br>`POST /api/v1/auth/refresh` – → 401<br>`POST /api/v1/auth/refresh` – → 401<br>`POST /api/v1/auth/refresh` – → 401<br>`POST /api/v1/auth/refresh` – → 401<br>`POST /api/v1/auth/refresh` – → 401<br>`POST /api/v1/auth/refresh` – → 401<br>`POST /api/v1/auth/refresh` – → 401<br>`POST /api/v1/auth/refresh` – → 401<br>`POST /api/v1/auth/refresh` – → 401<br>`POST /api/v1/auth/refresh` – → 401<br>`POST /api/v1/auth/refresh` – → 401<br>`POST /api/v1/auth/refresh` – → 401<br>`POST /api/v1/auth/refresh` – → 401<br>`POST /api/v1/auth/refresh` – → 429 | PASS | 118 ms |

### E04 POST /api/v1/auth/logout

| Scenario | Type | Requests: expected → actual | Result | Duration |
|---|---|---|---|---:|
| answers 204, clears the cookie and ends the refresh session | success | `POST /api/v1/auth/register` 201 → 201<br>`POST /api/v1/auth/login` 200 → 200<br>`POST /api/v1/auth/logout` 204 → 204<br>`POST /api/v1/auth/refresh` – → 401 | PASS | 67 ms |
| answers 204 when there is no session to end | edge | `POST /api/v1/auth/logout` 204 → 204 | PASS | 1 ms |
| refuses a foreign Origin | security | `POST /api/v1/auth/logout` – → 403 | PASS | 1 ms |

### E05 GET /api/v1/auth/me

| Scenario | Type | Requests: expected → actual | Result | Duration |
|---|---|---|---|---:|
| E05 answers 401 without a token | auth | `GET /api/v1/auth/me` – → 401 | PASS | 5 ms |
| E05 answers 401 for a token signed with another secret | auth | `GET /api/v1/auth/me` – → 401 | PASS | 18 ms |
| E05 serves both roles | role | `GET /api/v1/auth/me` 200 → 200<br>`GET /api/v1/auth/me` 200 → 200 | PASS | 6 ms |
| returns the logged-in user for both roles | success | `POST /api/v1/auth/login` 200 → 200<br>`GET /api/v1/auth/me` 200 → 200 | PASS | 34 ms |
| answers 401 without a token and with a malformed header | auth | `GET /api/v1/auth/me` – → 401<br>`GET /api/v1/auth/me` – → 401<br>`GET /api/v1/auth/me` – → 401 | PASS | 6 ms |
| answers 401 for expired, wrongly signed and wrong-audience tokens | security | `POST /api/v1/auth/login` 200 → 200<br>`GET /api/v1/auth/me` – → 401<br>`GET /api/v1/auth/me` – → 401<br>`GET /api/v1/auth/me` – → 401<br>`GET /api/v1/auth/me` – → 401 | PASS | 53 ms |
| answers 401 for a valid token whose user no longer exists | auth | `GET /api/v1/auth/me` – → 401 | PASS | 4 ms |

### E06 GET /api/v1/admin/courses

| Scenario | Type | Requests: expected → actual | Result | Duration |
|---|---|---|---|---:|
| E06 answers 401 without a token | auth | `GET /api/v1/admin/courses` – → 401 | PASS | 3 ms |
| E06 answers 401 for a token signed with another secret | auth | `GET /api/v1/admin/courses` – → 401 | PASS | 8 ms |
| E06 refuses a student with 403 | role | `GET /api/v1/admin/courses` – → 403 | PASS | 2 ms |
| lists courses, newest first, with enrolled counts and page meta | success | `POST /api/v1/admin/courses` 201 → 201<br>`POST /api/v1/admin/courses` 201 → 201<br>`POST /api/v1/courses/:id/enrollments` 201 → 201<br>`GET /api/v1/admin/courses?pageSize=2` 200 → 200 | PASS | 35 ms |
| a page past the end is empty, not an error | edge | `GET /api/v1/admin/courses?page=999` 200 → 200 | PASS | 5 ms |

### E07 POST /api/v1/admin/courses

| Scenario | Type | Requests: expected → actual | Result | Duration |
|---|---|---|---|---:|
| E07 answers 401 without a token | auth | `POST /api/v1/admin/courses` – → 401 | PASS | 3 ms |
| E07 answers 401 for a token signed with another secret | auth | `POST /api/v1/admin/courses` – → 401 | PASS | 3 ms |
| E07 refuses a student with 403 | role | `POST /api/v1/admin/courses` – → 403 | PASS | 2 ms |
| creates a course, disabled by default, with trimmed text | success | `POST /api/v1/admin/courses` 201 → 201 | PASS | 6 ms |
| reports missing title and description | validation | `POST /api/v1/admin/courses` – → 400 | PASS | 4 ms |
| enforces lengths and the status values | validation | `POST /api/v1/admin/courses` – → 400 | PASS | 4 ms |
| accepts the boundary lengths 3 and 120 | edge | `POST /api/v1/admin/courses` 201 → 201<br>`POST /api/v1/admin/courses` 201 → 201 | PASS | 10 ms |
| rejects unknown fields such as createdBy | validation | `POST /api/v1/admin/courses` – → 400 | PASS | 3 ms |

### E08 GET /api/v1/admin/courses/:id

| Scenario | Type | Requests: expected → actual | Result | Duration |
|---|---|---|---|---:|
| E08 answers 401 without a token | auth | `GET /api/v1/admin/courses/:id` – → 401 | PASS | 2 ms |
| E08 answers 401 for a token signed with another secret | auth | `GET /api/v1/admin/courses/:id` – → 401 | PASS | 2 ms |
| E08 refuses a student with 403 | role | `GET /api/v1/admin/courses/:id` – → 403 | PASS | 1 ms |
| returns one course, disabled ones included | success | `POST /api/v1/admin/courses` 201 → 201<br>`GET /api/v1/admin/courses/:id` 200 → 200 | PASS | 11 ms |
| answers 404 for an unknown id and 400 for a malformed one | not-found | `GET /api/v1/admin/courses/:id` – → 404<br>`GET /api/v1/admin/courses/not-an-id` – → 400 | PASS | 7 ms |

### E09 PATCH /api/v1/admin/courses/:id

| Scenario | Type | Requests: expected → actual | Result | Duration |
|---|---|---|---|---:|
| E09 answers 401 without a token | auth | `PATCH /api/v1/admin/courses/:id` – → 401 | PASS | 3 ms |
| E09 answers 401 for a token signed with another secret | auth | `PATCH /api/v1/admin/courses/:id` – → 401 | PASS | 2 ms |
| E09 refuses a student with 403 | role | `PATCH /api/v1/admin/courses/:id` – → 403 | PASS | 2 ms |
| edits fields and enables or disables the course | success | `POST /api/v1/admin/courses` 201 → 201<br>`PATCH /api/v1/admin/courses/:id` 200 → 200<br>`PATCH /api/v1/admin/courses/:id` 200 → 200 | PASS | 35 ms |
| needs at least one field and valid values | validation | `POST /api/v1/admin/courses` 201 → 201<br>`PATCH /api/v1/admin/courses/:id` – → 400<br>`PATCH /api/v1/admin/courses/:id` – → 400 | PASS | 11 ms |
| answers 404 for an unknown or deleted course | not-found | `PATCH /api/v1/admin/courses/:id` – → 404<br>`POST /api/v1/admin/courses` 201 → 201<br>`DELETE /api/v1/admin/courses/:id` 204 → 204<br>`PATCH /api/v1/admin/courses/:id` – → 404 | PASS | 20 ms |

### E10 DELETE /api/v1/admin/courses/:id

| Scenario | Type | Requests: expected → actual | Result | Duration |
|---|---|---|---|---:|
| E10 answers 401 without a token | auth | `DELETE /api/v1/admin/courses/:id` – → 401 | PASS | 3 ms |
| E10 answers 401 for a token signed with another secret | auth | `DELETE /api/v1/admin/courses/:id` – → 401 | PASS | 2 ms |
| E10 refuses a student with 403 | role | `DELETE /api/v1/admin/courses/:id` – → 403 | PASS | 2 ms |
| soft deletes: the course leaves the admin list and the catalogue | success | `POST /api/v1/admin/courses` 201 → 201<br>`POST /api/v1/courses/:id/enrollments` 201 → 201<br>`DELETE /api/v1/admin/courses/:id` 204 → 204<br>`GET /api/v1/admin/courses/:id` – → 404<br>`GET /api/v1/admin/courses?pageSize=100` 200 → 200<br>`GET /api/v1/courses/:id` – → 404 | PASS | 31 ms |
| a second delete answers 404 | not-found | `POST /api/v1/admin/courses` 201 → 201<br>`DELETE /api/v1/admin/courses/:id` 204 → 204<br>`DELETE /api/v1/admin/courses/:id` – → 404<br>`DELETE /api/v1/admin/courses/bad-id` – → 400 | PASS | 19 ms |

### E11 PUT /api/v1/admin/courses/:id/thumbnail

| Scenario | Type | Requests: expected → actual | Result | Duration |
|---|---|---|---|---:|
| E11 answers 401 without a token | auth | `PUT /api/v1/admin/courses/:id/thumbnail` – → 401 | PASS | 2 ms |
| E11 answers 401 for a token signed with another secret | auth | `PUT /api/v1/admin/courses/:id/thumbnail` – → 401 | PASS | 2 ms |
| E11 refuses a student with 403 | role | `PUT /api/v1/admin/courses/:id/thumbnail` – → 403 | PASS | 2 ms |
| stores the image as an 800 x 450 WebP served under /uploads | success | `POST /api/v1/admin/courses` 201 → 201<br>`PUT /api/v1/admin/courses/:id/thumbnail` 200 → 200 | PASS | 60 ms |
| replacing the image removes the previous file | success | `POST /api/v1/admin/courses` 201 → 201<br>`PUT /api/v1/admin/courses/:id/thumbnail` 200 → 200<br>`PUT /api/v1/admin/courses/:id/thumbnail` 200 → 200 | PASS | 144 ms |
| rejects a file that is not an image, whatever its declared type | validation | `POST /api/v1/admin/courses` 201 → 201<br>`PUT /api/v1/admin/courses/:id/thumbnail` – → 400 | PASS | 11 ms |
| rejects a missing file and the wrong field name | validation | `POST /api/v1/admin/courses` 201 → 201<br>`PUT /api/v1/admin/courses/:id/thumbnail` – → 400<br>`PUT /api/v1/admin/courses/:id/thumbnail` – → 400 | PASS | 22 ms |
| rejects a file over 2 MB with 413 | edge | `POST /api/v1/admin/courses` 201 → 201<br>`PUT /api/v1/admin/courses/:id/thumbnail` – → 413 | PASS | 17 ms |
| answers 404 for an unknown course | not-found | `PUT /api/v1/admin/courses/:id/thumbnail` – → 404 | PASS | 14 ms |

### E12 GET /api/v1/admin/courses/:id/students

| Scenario | Type | Requests: expected → actual | Result | Duration |
|---|---|---|---|---:|
| E12 answers 401 without a token | auth | `GET /api/v1/admin/courses/:id/students` – → 401 | PASS | 2 ms |
| E12 answers 401 for a token signed with another secret | auth | `GET /api/v1/admin/courses/:id/students` – → 401 | PASS | 2 ms |
| E12 refuses a student with 403 | role | `GET /api/v1/admin/courses/:id/students` – → 403 | PASS | 1 ms |
| lists enrolled students with their enrollment date | success | `POST /api/v1/admin/courses` 201 → 201<br>`POST /api/v1/courses/:id/enrollments` 201 → 201<br>`GET /api/v1/admin/courses/:id/students` 200 → 200 | PASS | 22 ms |
| an empty roster is an empty list | edge | `POST /api/v1/admin/courses` 201 → 201<br>`GET /api/v1/admin/courses/:id/students` 200 → 200 | PASS | 11 ms |
| answers 404 for an unknown course | not-found | `GET /api/v1/admin/courses/:id/students` – → 404 | PASS | 7 ms |
| rejects a malformed id and bad paging | validation | `POST /api/v1/admin/courses` 201 → 201<br>`GET /api/v1/admin/courses/not-an-id/students` – → 400<br>`GET /api/v1/admin/courses/:id/students?pageSize=500` – → 400 | PASS | 21 ms |

### E13 GET /api/v1/admin/tests

| Scenario | Type | Requests: expected → actual | Result | Duration |
|---|---|---|---|---:|
| E13 answers 401 without a token | auth | `GET /api/v1/admin/tests` – → 401 | PASS | 2 ms |
| E13 answers 401 for a token signed with another secret | auth | `GET /api/v1/admin/tests` – → 401 | PASS | 2 ms |
| E13 refuses a student with 403 | role | `GET /api/v1/admin/tests` – → 403 | PASS | 1 ms |
| lists tests with course, counts and status, without the questions | success | `POST /api/v1/admin/tests` 201 → 201<br>`PUT /api/v1/admin/tests/:id/questions` 200 → 200<br>`PATCH /api/v1/admin/tests/:id` 200 → 200<br>`GET /api/v1/admin/tests?courseId=:id` 200 → 200 | PASS | 65 ms |
| filters by course | success | `POST /api/v1/admin/courses` 201 → 201<br>`POST /api/v1/admin/tests` 201 → 201<br>`PUT /api/v1/admin/tests/:id/questions` 200 → 200<br>`PATCH /api/v1/admin/tests/:id` 200 → 200<br>`GET /api/v1/admin/tests?courseId=:id` 200 → 200 | PASS | 36 ms |
| rejects a malformed course filter | validation | `GET /api/v1/admin/tests?courseId=abc` – → 400 | PASS | 4 ms |

### E14 POST /api/v1/admin/tests

| Scenario | Type | Requests: expected → actual | Result | Duration |
|---|---|---|---|---:|
| E14 answers 401 without a token | auth | `POST /api/v1/admin/tests` – → 401 | PASS | 2 ms |
| E14 answers 401 for a token signed with another secret | auth | `POST /api/v1/admin/tests` – → 401 | PASS | 2 ms |
| E14 refuses a student with 403 | role | `POST /api/v1/admin/tests` – → 403 | PASS | 2 ms |
| creates an inactive, empty test | success | `POST /api/v1/admin/tests` 201 → 201 | PASS | 7 ms |
| needs a course, a title and a whole duration from 1 to 300 | validation | `POST /api/v1/admin/tests` – → 400<br>`POST /api/v1/admin/tests` – → 400<br>`POST /api/v1/admin/tests` – → 400<br>`POST /api/v1/admin/tests` – → 400<br>`POST /api/v1/admin/tests` – → 400 | PASS | 16 ms |
| accepts durations of 1 and 300 minutes | edge | `POST /api/v1/admin/tests` 201 → 201<br>`POST /api/v1/admin/tests` 201 → 201 | PASS | 13 ms |
| answers 404 for an unknown or deleted course | not-found | `POST /api/v1/admin/tests` – → 404<br>`POST /api/v1/admin/courses` 201 → 201<br>`DELETE /api/v1/admin/courses/:id` 204 → 204<br>`POST /api/v1/admin/tests` – → 404 | PASS | 17 ms |

### E15 GET /api/v1/admin/tests/:id

| Scenario | Type | Requests: expected → actual | Result | Duration |
|---|---|---|---|---:|
| E15 answers 401 without a token | auth | `GET /api/v1/admin/tests/:id` – → 401 | PASS | 2 ms |
| E15 answers 401 for a token signed with another secret | auth | `GET /api/v1/admin/tests/:id` – → 401 | PASS | 2 ms |
| E15 refuses a student with 403 | role | `GET /api/v1/admin/tests/:id` – → 403 | PASS | 1 ms |
| returns the test with questions and the correct answers | success | `POST /api/v1/admin/tests` 201 → 201<br>`PUT /api/v1/admin/tests/:id/questions` 200 → 200<br>`PATCH /api/v1/admin/tests/:id` 200 → 200<br>`GET /api/v1/admin/tests/:id` 200 → 200 | PASS | 31 ms |
| answers 404 for unknown and deleted tests and 400 for a bad id | not-found | `GET /api/v1/admin/tests/:id` – → 404<br>`GET /api/v1/admin/tests/123` – → 400<br>`POST /api/v1/admin/tests` 201 → 201<br>`PUT /api/v1/admin/tests/:id/questions` 200 → 200<br>`PATCH /api/v1/admin/tests/:id` 200 → 200<br>`DELETE /api/v1/admin/tests/:id` 204 → 204<br>`GET /api/v1/admin/tests/:id` – → 404 | PASS | 34 ms |

### E16 PATCH /api/v1/admin/tests/:id

| Scenario | Type | Requests: expected → actual | Result | Duration |
|---|---|---|---|---:|
| E16 answers 401 without a token | auth | `PATCH /api/v1/admin/tests/:id` – → 401 | PASS | 2 ms |
| E16 answers 401 for a token signed with another secret | auth | `PATCH /api/v1/admin/tests/:id` – → 401 | PASS | 2 ms |
| E16 refuses a student with 403 | role | `PATCH /api/v1/admin/tests/:id` – → 403 | PASS | 2 ms |
| edits title and duration, activates and deactivates | success | `POST /api/v1/admin/tests` 201 → 201<br>`PUT /api/v1/admin/tests/:id/questions` 200 → 200<br>`PATCH /api/v1/admin/tests/:id` 200 → 200<br>`PATCH /api/v1/admin/tests/:id` 200 → 200<br>`PATCH /api/v1/admin/tests/:id` 200 → 200 | PASS | 43 ms |
| cannot activate a test without questions | business | `POST /api/v1/admin/tests` 201 → 201<br>`PATCH /api/v1/admin/tests/:id` – → 409 | PASS | 10 ms |
| locks the duration once a student has started, but the title stays editable | business | `POST /api/v1/admin/tests` 201 → 201<br>`PUT /api/v1/admin/tests/:id/questions` 200 → 200<br>`PATCH /api/v1/admin/tests/:id` 200 → 200<br>`POST /api/v1/auth/register` 201 → 201<br>`POST /api/v1/auth/login` 200 → 200<br>`POST /api/v1/courses/:id/enrollments` 201 → 201<br>`POST /api/v1/tests/:id/attempts` 201 → 201<br>`PATCH /api/v1/admin/tests/:id` – → 409<br>`PATCH /api/v1/admin/tests/:id` 200 → 200 | PASS | 118 ms |
| needs one known field; the course cannot change | validation | `POST /api/v1/admin/tests` 201 → 201<br>`PUT /api/v1/admin/tests/:id/questions` 200 → 200<br>`PATCH /api/v1/admin/tests/:id` 200 → 200<br>`PATCH /api/v1/admin/tests/:id` – → 400<br>`PATCH /api/v1/admin/tests/:id` – → 400<br>`PATCH /api/v1/admin/tests/:id` – → 400<br>`PATCH /api/v1/admin/tests/:id` – → 400 | PASS | 25 ms |
| answers 404 for an unknown test | not-found | `PATCH /api/v1/admin/tests/:id` – → 404 | PASS | 5 ms |

### E17 DELETE /api/v1/admin/tests/:id

| Scenario | Type | Requests: expected → actual | Result | Duration |
|---|---|---|---|---:|
| E17 answers 401 without a token | auth | `DELETE /api/v1/admin/tests/:id` – → 401 | PASS | 1 ms |
| E17 answers 401 for a token signed with another secret | auth | `DELETE /api/v1/admin/tests/:id` – → 401 | PASS | 2 ms |
| E17 refuses a student with 403 | role | `DELETE /api/v1/admin/tests/:id` – → 403 | PASS | 1 ms |
| soft deletes the test; a second delete answers 404 | success | `POST /api/v1/admin/tests` 201 → 201<br>`PUT /api/v1/admin/tests/:id/questions` 200 → 200<br>`PATCH /api/v1/admin/tests/:id` 200 → 200<br>`DELETE /api/v1/admin/tests/:id` 204 → 204<br>`GET /api/v1/admin/tests?courseId=:id&pageSize=100` 200 → 200<br>`DELETE /api/v1/admin/tests/:id` – → 404 | PASS | 40 ms |
| rejects a malformed id | validation | `DELETE /api/v1/admin/tests/abc` – → 400 | PASS | 2 ms |

### E18 PUT /api/v1/admin/tests/:id/questions

| Scenario | Type | Requests: expected → actual | Result | Duration |
|---|---|---|---|---:|
| E18 answers 401 without a token | auth | `PUT /api/v1/admin/tests/:id/questions` – → 401 | PASS | 2 ms |
| E18 answers 401 for a token signed with another secret | auth | `PUT /api/v1/admin/tests/:id/questions` – → 401 | PASS | 3 ms |
| E18 refuses a student with 403 | role | `PUT /api/v1/admin/tests/:id/questions` – → 403 | PASS | 2 ms |
| replaces the questions, keeping ids that are sent back | success | `POST /api/v1/admin/tests` 201 → 201<br>`PUT /api/v1/admin/tests/:id/questions` 200 → 200<br>`PUT /api/v1/admin/tests/:id/questions` 200 → 200 | PASS | 24 ms |
| needs 2 to 6 options with exactly one correct, and text in each | validation | `POST /api/v1/admin/tests` 201 → 201<br>`PUT /api/v1/admin/tests/:id/questions` 200 → 200<br>`PUT /api/v1/admin/tests/:id/questions` – → 400<br>`PUT /api/v1/admin/tests/:id/questions` – → 400<br>`PUT /api/v1/admin/tests/:id/questions` – → 400<br>`PUT /api/v1/admin/tests/:id/questions` – → 400<br>`PUT /api/v1/admin/tests/:id/questions` – → 400 | PASS | 23 ms |
| accepts 100 questions and rejects 101 | edge | `POST /api/v1/admin/tests` 201 → 201<br>`PUT /api/v1/admin/tests/:id/questions` 200 → 200<br>`PUT /api/v1/admin/tests/:id/questions` 200 → 200<br>`PUT /api/v1/admin/tests/:id/questions` – → 400 | PASS | 67 ms |
| a body over the 1 MB limit for this route answers 413 before validation | edge | `POST /api/v1/admin/tests` 201 → 201<br>`PUT /api/v1/admin/tests/:id/questions` 200 → 200<br>`PUT /api/v1/admin/tests/:id/questions` – → 413 | PASS | 24 ms |
| the route accepts bodies over the general 100 kB limit | edge | `POST /api/v1/admin/tests` 201 → 201<br>`PUT /api/v1/admin/tests/:id/questions` 200 → 200<br>`PUT /api/v1/admin/tests/:id/questions` 200 → 200 | PASS | 52 ms |
| refuses ids that belong to another test | validation | `POST /api/v1/admin/tests` 201 → 201<br>`PUT /api/v1/admin/tests/:id/questions` 200 → 200<br>`POST /api/v1/admin/tests` 201 → 201<br>`PUT /api/v1/admin/tests/:id/questions` 200 → 200<br>`PUT /api/v1/admin/tests/:id/questions` – → 400 | PASS | 32 ms |
| an active test cannot be emptied | business | `POST /api/v1/admin/tests` 201 → 201<br>`PUT /api/v1/admin/tests/:id/questions` 200 → 200<br>`PATCH /api/v1/admin/tests/:id` 200 → 200<br>`PUT /api/v1/admin/tests/:id/questions` – → 409 | PASS | 24 ms |
| questions are locked once a student has started | business | `POST /api/v1/admin/tests` 201 → 201<br>`PUT /api/v1/admin/tests/:id/questions` 200 → 200<br>`PATCH /api/v1/admin/tests/:id` 200 → 200<br>`POST /api/v1/auth/register` 201 → 201<br>`POST /api/v1/auth/login` 200 → 200<br>`POST /api/v1/courses/:id/enrollments` 201 → 201<br>`POST /api/v1/tests/:id/attempts` 201 → 201<br>`PUT /api/v1/admin/tests/:id/questions` – → 409 | PASS | 103 ms |
| answers 404 for an unknown test | not-found | `PUT /api/v1/admin/tests/:id/questions` – → 404 | PASS | 3 ms |

### E19 GET /api/v1/admin/stats

| Scenario | Type | Requests: expected → actual | Result | Duration |
|---|---|---|---|---:|
| E19 answers 401 without a token | auth | `GET /api/v1/admin/stats` – → 401 | PASS | 1 ms |
| E19 answers 401 for a token signed with another secret | auth | `GET /api/v1/admin/stats` – → 401 | PASS | 2 ms |
| E19 refuses a student with 403 | role | `GET /api/v1/admin/stats` – → 403 | PASS | 1 ms |
| counts students, live courses, live tests and attempts, with recent activity | success | `GET /api/v1/admin/stats` 200 → 200<br>`POST /api/v1/auth/register` 201 → 201<br>`POST /api/v1/auth/login` 200 → 200<br>`POST /api/v1/admin/courses` 201 → 201<br>`POST /api/v1/admin/courses` 201 → 201<br>`DELETE /api/v1/admin/courses/:id` 204 → 204<br>`POST /api/v1/admin/tests` 201 → 201<br>`PUT /api/v1/admin/tests/:id/questions` 200 → 200<br>`PATCH /api/v1/admin/tests/:id` 200 → 200<br>`POST /api/v1/courses/:id/enrollments` 201 → 201<br>`POST /api/v1/tests/:id/attempts` 201 → 201<br>`POST /api/v1/attempts/:id/submit` 200 → 200<br>`GET /api/v1/admin/stats` 200 → 200 | PASS | 205 ms |
| recent lists stop at five entries | edge | `POST /api/v1/auth/register` 201 → 201<br>`POST /api/v1/auth/login` 200 → 200<br>`POST /api/v1/admin/courses` 201 → 201<br>`POST /api/v1/courses/:id/enrollments` 201 → 201<br>`POST /api/v1/admin/courses` 201 → 201<br>`POST /api/v1/courses/:id/enrollments` 201 → 201<br>`POST /api/v1/admin/courses` 201 → 201<br>`POST /api/v1/courses/:id/enrollments` 201 → 201<br>`POST /api/v1/admin/courses` 201 → 201<br>`POST /api/v1/courses/:id/enrollments` 201 → 201<br>`POST /api/v1/admin/courses` 201 → 201<br>`POST /api/v1/courses/:id/enrollments` 201 → 201<br>`POST /api/v1/admin/courses` 201 → 201<br>`POST /api/v1/courses/:id/enrollments` 201 → 201<br>`GET /api/v1/admin/stats` 200 → 200 | PASS | 165 ms |

### E20 GET /api/v1/courses

| Scenario | Type | Requests: expected → actual | Result | Duration |
|---|---|---|---|---:|
| E20 answers 401 without a token | auth | `GET /api/v1/courses` – → 401 | PASS | 2 ms |
| E20 answers 401 for a token signed with another secret | auth | `GET /api/v1/courses` – → 401 | PASS | 2 ms |
| E20 refuses an admin with 403 | role | `GET /api/v1/courses` – → 403 | PASS | 1 ms |
| lists enabled courses only, marking the ones the student joined | success | `POST /api/v1/admin/courses` 201 → 201<br>`POST /api/v1/admin/courses` 201 → 201<br>`POST /api/v1/admin/courses` 201 → 201<br>`POST /api/v1/courses/:id/enrollments` 201 → 201<br>`GET /api/v1/courses?pageSize=100` 200 → 200 | PASS | 41 ms |
| paginates with page and pageSize | edge | `GET /api/v1/courses?page=1&pageSize=1` 200 → 200<br>`GET /api/v1/courses?pageSize=0` – → 400 | PASS | 12 ms |

### E21 GET /api/v1/courses/:id

| Scenario | Type | Requests: expected → actual | Result | Duration |
|---|---|---|---|---:|
| E21 answers 401 without a token | auth | `GET /api/v1/courses/:id` – → 401 | PASS | 2 ms |
| E21 answers 401 for a token signed with another secret | auth | `GET /api/v1/courses/:id` – → 401 | PASS | 2 ms |
| E21 refuses an admin with 403 | role | `GET /api/v1/courses/:id` – → 403 | PASS | 1 ms |
| shows an enabled course; progress appears once enrolled | success | `POST /api/v1/admin/courses` 201 → 201<br>`POST /api/v1/admin/tests` 201 → 201<br>`PUT /api/v1/admin/tests/:id/questions` 200 → 200<br>`PATCH /api/v1/admin/tests/:id` 200 → 200<br>`GET /api/v1/courses/:id` 200 → 200<br>`POST /api/v1/courses/:id/enrollments` 201 → 201<br>`GET /api/v1/courses/:id` 200 → 200 | PASS | 65 ms |
| a disabled course is hidden from new students but stays visible to enrolled ones | business | `POST /api/v1/admin/courses` 201 → 201<br>`POST /api/v1/courses/:id/enrollments` 201 → 201<br>`PATCH /api/v1/admin/courses/:id` 200 → 200<br>`GET /api/v1/courses/:id` 200 → 200<br>`POST /api/v1/auth/register` 201 → 201<br>`POST /api/v1/auth/login` 200 → 200<br>`GET /api/v1/courses/:id` – → 404 | PASS | 119 ms |
| answers 404 for unknown and deleted courses, 400 for a bad id | not-found | `GET /api/v1/courses/:id` – → 404<br>`GET /api/v1/courses/xyz` – → 400<br>`POST /api/v1/admin/courses` 201 → 201<br>`DELETE /api/v1/admin/courses/:id` 204 → 204<br>`GET /api/v1/courses/:id` – → 404 | PASS | 22 ms |

### E22 POST /api/v1/courses/:id/enrollments

| Scenario | Type | Requests: expected → actual | Result | Duration |
|---|---|---|---|---:|
| E22 answers 401 without a token | auth | `POST /api/v1/courses/:id/enrollments` – → 401 | PASS | 2 ms |
| E22 answers 401 for a token signed with another secret | auth | `POST /api/v1/courses/:id/enrollments` – → 401 | PASS | 3 ms |
| E22 refuses an admin with 403 | role | `POST /api/v1/courses/:id/enrollments` – → 403 | PASS | 1 ms |
| enrolls the student | success | `POST /api/v1/admin/courses` 201 → 201<br>`POST /api/v1/courses/:id/enrollments` 201 → 201 | PASS | 12 ms |
| a second enrollment answers 409 ALREADY_ENROLLED and creates nothing | duplicate | `POST /api/v1/admin/courses` 201 → 201<br>`POST /api/v1/courses/:id/enrollments` 201 → 201<br>`POST /api/v1/courses/:id/enrollments` – → 409<br>`GET /api/v1/admin/courses/:id/students` 200 → 200 | PASS | 27 ms |
| simultaneous enrollments create exactly one | duplicate | `POST /api/v1/admin/courses` 201 → 201<br>`POST /api/v1/auth/register` 201 → 201<br>`POST /api/v1/auth/login` 200 → 200<br>`POST /api/v1/courses/:id/enrollments` – → 201<br>`POST /api/v1/courses/:id/enrollments` – → 409<br>`POST /api/v1/courses/:id/enrollments` – → 409<br>`POST /api/v1/courses/:id/enrollments` – → 409<br>`POST /api/v1/courses/:id/enrollments` – → 409 | PASS | 84 ms |
| cannot enroll in a disabled or deleted course | business | `POST /api/v1/admin/courses` 201 → 201<br>`POST /api/v1/courses/:id/enrollments` – → 404<br>`POST /api/v1/admin/courses` 201 → 201<br>`DELETE /api/v1/admin/courses/:id` 204 → 204<br>`POST /api/v1/courses/:id/enrollments` – → 404 | PASS | 22 ms |
| the body must be empty | validation | `POST /api/v1/admin/courses` 201 → 201<br>`POST /api/v1/courses/:id/enrollments` – → 400 | PASS | 7 ms |

### E23 GET /api/v1/me/courses

| Scenario | Type | Requests: expected → actual | Result | Duration |
|---|---|---|---|---:|
| E23 answers 401 without a token | auth | `GET /api/v1/me/courses` – → 401 | PASS | 2 ms |
| E23 answers 401 for a token signed with another secret | auth | `GET /api/v1/me/courses` – → 401 | PASS | 2 ms |
| E23 refuses an admin with 403 | role | `GET /api/v1/me/courses` – → 403 | PASS | 1 ms |
| lists only my enrollments with availability and progress | success | `POST /api/v1/auth/register` 201 → 201<br>`POST /api/v1/auth/login` 200 → 200<br>`POST /api/v1/admin/courses` 201 → 201<br>`POST /api/v1/admin/courses` 201 → 201<br>`POST /api/v1/admin/courses` 201 → 201<br>`POST /api/v1/courses/:id/enrollments` 201 → 201<br>`POST /api/v1/courses/:id/enrollments` 201 → 201<br>`PATCH /api/v1/admin/courses/:id` 200 → 200<br>`GET /api/v1/me/courses` 200 → 200 | PASS | 98 ms |
| a new student has an empty list | edge | `POST /api/v1/auth/register` 201 → 201<br>`POST /api/v1/auth/login` 200 → 200<br>`GET /api/v1/me/courses` 200 → 200 | PASS | 63 ms |

### E24 GET /api/v1/me/dashboard

| Scenario | Type | Requests: expected → actual | Result | Duration |
|---|---|---|---|---:|
| E24 answers 401 without a token | auth | `GET /api/v1/me/dashboard` – → 401 | PASS | 1 ms |
| E24 answers 401 for a token signed with another secret | auth | `GET /api/v1/me/dashboard` – → 401 | PASS | 2 ms |
| E24 refuses an admin with 403 | role | `GET /api/v1/me/dashboard` – → 403 | PASS | 1 ms |
| summarises courses, progress and the latest results | success | `POST /api/v1/auth/register` 201 → 201<br>`POST /api/v1/auth/login` 200 → 200<br>`POST /api/v1/admin/courses` 201 → 201<br>`POST /api/v1/admin/tests` 201 → 201<br>`PUT /api/v1/admin/tests/:id/questions` 200 → 200<br>`PATCH /api/v1/admin/tests/:id` 200 → 200<br>`POST /api/v1/admin/tests` 201 → 201<br>`PUT /api/v1/admin/tests/:id/questions` 200 → 200<br>`PATCH /api/v1/admin/tests/:id` 200 → 200<br>`POST /api/v1/courses/:id/enrollments` 201 → 201<br>`POST /api/v1/tests/:id/attempts` 201 → 201<br>`POST /api/v1/attempts/:id/submit` 200 → 200<br>`GET /api/v1/me/dashboard` 200 → 200 | PASS | 188 ms |
| a disabled course keeps attempted tests in progress but drops untaken ones | business | `POST /api/v1/auth/register` 201 → 201<br>`POST /api/v1/auth/login` 200 → 200<br>`POST /api/v1/admin/courses` 201 → 201<br>`POST /api/v1/admin/tests` 201 → 201<br>`PUT /api/v1/admin/tests/:id/questions` 200 → 200<br>`PATCH /api/v1/admin/tests/:id` 200 → 200<br>`POST /api/v1/admin/tests` 201 → 201<br>`PUT /api/v1/admin/tests/:id/questions` 200 → 200<br>`PATCH /api/v1/admin/tests/:id` 200 → 200<br>`POST /api/v1/courses/:id/enrollments` 201 → 201<br>`POST /api/v1/tests/:id/attempts` 201 → 201<br>`POST /api/v1/attempts/:id/submit` 200 → 200<br>`PATCH /api/v1/admin/courses/:id` 200 → 200<br>`GET /api/v1/me/dashboard` 200 → 200 | PASS | 156 ms |
| a new student sees zeros and empty lists | edge | `POST /api/v1/auth/register` 201 → 201<br>`POST /api/v1/auth/login` 200 → 200<br>`GET /api/v1/me/dashboard` 200 → 200 | PASS | 71 ms |

### E25 GET /api/v1/me/tests

| Scenario | Type | Requests: expected → actual | Result | Duration |
|---|---|---|---|---:|
| E25 answers 401 without a token | auth | `GET /api/v1/me/tests` – → 401 | PASS | 1 ms |
| E25 answers 401 for a token signed with another secret | auth | `GET /api/v1/me/tests` – → 401 | PASS | 2 ms |
| E25 refuses an admin with 403 | role | `GET /api/v1/me/tests` – → 403 | PASS | 1 ms |
| lists active tests of enrolled, enabled courses only | success | `POST /api/v1/admin/tests` 201 → 201<br>`PUT /api/v1/admin/tests/:id/questions` 200 → 200<br>`PATCH /api/v1/admin/tests/:id` 200 → 200<br>`POST /api/v1/admin/tests` 201 → 201<br>`PUT /api/v1/admin/tests/:id/questions` 200 → 200<br>`POST /api/v1/admin/courses` 201 → 201<br>`POST /api/v1/admin/tests` 201 → 201<br>`PUT /api/v1/admin/tests/:id/questions` 200 → 200<br>`PATCH /api/v1/admin/tests/:id` 200 → 200<br>`GET /api/v1/me/tests?pageSize=100` 200 → 200 | PASS | 100 ms |
| a student with no enrollments sees no tests | edge | `GET /api/v1/me/tests` 200 → 200 | PASS | 10 ms |

### E26 GET /api/v1/tests/:id

| Scenario | Type | Requests: expected → actual | Result | Duration |
|---|---|---|---|---:|
| E26 answers 401 without a token | auth | `GET /api/v1/tests/:id` – → 401 | PASS | 2 ms |
| E26 answers 401 for a token signed with another secret | auth | `GET /api/v1/tests/:id` – → 401 | PASS | 2 ms |
| E26 refuses an admin with 403 | role | `GET /api/v1/tests/:id` – → 403 | PASS | 1 ms |
| returns the summary without questions or answers | success | `POST /api/v1/admin/tests` 201 → 201<br>`PUT /api/v1/admin/tests/:id/questions` 200 → 200<br>`PATCH /api/v1/admin/tests/:id` 200 → 200<br>`GET /api/v1/tests/:id` 200 → 200 | PASS | 49 ms |
| answers 403 NOT_ENROLLED for a student outside the course | business | `POST /api/v1/admin/tests` 201 → 201<br>`PUT /api/v1/admin/tests/:id/questions` 200 → 200<br>`PATCH /api/v1/admin/tests/:id` 200 → 200<br>`GET /api/v1/tests/:id` – → 403 | PASS | 30 ms |
| hides inactive, deleted and unknown tests | not-found | `POST /api/v1/admin/tests` 201 → 201<br>`PUT /api/v1/admin/tests/:id/questions` 200 → 200<br>`POST /api/v1/admin/tests` 201 → 201<br>`PUT /api/v1/admin/tests/:id/questions` 200 → 200<br>`PATCH /api/v1/admin/tests/:id` 200 → 200<br>`DELETE /api/v1/admin/tests/:id` 204 → 204<br>`GET /api/v1/tests/:id` – → 404<br>`GET /api/v1/tests/:id` – → 404<br>`GET /api/v1/tests/:id` – → 404<br>`GET /api/v1/tests/nope` – → 400 | PASS | 59 ms |

### E27 POST /api/v1/tests/:id/attempts

| Scenario | Type | Requests: expected → actual | Result | Duration |
|---|---|---|---|---:|
| E27 answers 401 without a token | auth | `POST /api/v1/tests/:id/attempts` – → 401 | PASS | 2 ms |
| E27 answers 401 for a token signed with another secret | auth | `POST /api/v1/tests/:id/attempts` – → 401 | PASS | 2 ms |
| E27 refuses an admin with 403 | role | `POST /api/v1/tests/:id/attempts` – → 403 | PASS | 2 ms |
| starts the timer and sends questions without correct answers | success | `POST /api/v1/admin/tests` 201 → 201<br>`PUT /api/v1/admin/tests/:id/questions` 200 → 200<br>`PATCH /api/v1/admin/tests/:id` 200 → 200<br>`POST /api/v1/tests/:id/attempts` 201 → 201 | PASS | 37 ms |
| starting again resumes the same attempt with 200 and the same deadline | duplicate | `POST /api/v1/admin/tests` 201 → 201<br>`PUT /api/v1/admin/tests/:id/questions` 200 → 200<br>`PATCH /api/v1/admin/tests/:id` 200 → 200<br>`POST /api/v1/tests/:id/attempts` 201 → 201<br>`POST /api/v1/tests/:id/attempts` 200 → 200 | PASS | 35 ms |
| simultaneous starts create one attempt | duplicate | `POST /api/v1/admin/tests` 201 → 201<br>`PUT /api/v1/admin/tests/:id/questions` 200 → 200<br>`PATCH /api/v1/admin/tests/:id` 200 → 200<br>`POST /api/v1/tests/:id/attempts` – → 201<br>`POST /api/v1/tests/:id/attempts` – → 200<br>`POST /api/v1/tests/:id/attempts` – → 200<br>`POST /api/v1/tests/:id/attempts` – → 200 | PASS | 48 ms |
| a finished test cannot be taken again | duplicate | `POST /api/v1/admin/tests` 201 → 201<br>`PUT /api/v1/admin/tests/:id/questions` 200 → 200<br>`PATCH /api/v1/admin/tests/:id` 200 → 200<br>`POST /api/v1/tests/:id/attempts` 201 → 201<br>`POST /api/v1/attempts/:id/submit` 200 → 200<br>`POST /api/v1/tests/:id/attempts` – → 409 | PASS | 45 ms |
| needs an enrollment, an active test and an enabled course | business | `POST /api/v1/admin/tests` 201 → 201<br>`PUT /api/v1/admin/tests/:id/questions` 200 → 200<br>`PATCH /api/v1/admin/tests/:id` 200 → 200<br>`POST /api/v1/tests/:id/attempts` – → 403<br>`POST /api/v1/admin/tests` 201 → 201<br>`PUT /api/v1/admin/tests/:id/questions` 200 → 200<br>`POST /api/v1/tests/:id/attempts` – → 404<br>`POST /api/v1/admin/courses` 201 → 201<br>`POST /api/v1/admin/tests` 201 → 201<br>`PUT /api/v1/admin/tests/:id/questions` 200 → 200<br>`PATCH /api/v1/admin/tests/:id` 200 → 200<br>`POST /api/v1/courses/:id/enrollments` 201 → 201<br>`PATCH /api/v1/admin/courses/:id` 200 → 200<br>`POST /api/v1/tests/:id/attempts` – → 404 | PASS | 85 ms |
| the body must be empty | validation | `POST /api/v1/admin/tests` 201 → 201<br>`PUT /api/v1/admin/tests/:id/questions` 200 → 200<br>`PATCH /api/v1/admin/tests/:id` 200 → 200<br>`POST /api/v1/tests/:id/attempts` – → 400 | PASS | 22 ms |

### E28 POST /api/v1/attempts/:id/submit

| Scenario | Type | Requests: expected → actual | Result | Duration |
|---|---|---|---|---:|
| E28 answers 401 without a token | auth | `POST /api/v1/attempts/:id/submit` – → 401 | PASS | 2 ms |
| E28 answers 401 for a token signed with another secret | auth | `POST /api/v1/attempts/:id/submit` – → 401 | PASS | 2 ms |
| E28 refuses an admin with 403 | role | `POST /api/v1/attempts/:id/submit` – → 403 | PASS | 2 ms |
| scores on the server and returns the review with correct answers | success | `POST /api/v1/admin/tests` 201 → 201<br>`PUT /api/v1/admin/tests/:id/questions` 200 → 200<br>`PATCH /api/v1/admin/tests/:id` 200 → 200<br>`POST /api/v1/tests/:id/attempts` 201 → 201<br>`POST /api/v1/attempts/:id/submit` 200 → 200 | PASS | 37 ms |
| unanswered questions score zero; an empty submission scores 0 | business | `POST /api/v1/admin/tests` 201 → 201<br>`PUT /api/v1/admin/tests/:id/questions` 200 → 200<br>`PATCH /api/v1/admin/tests/:id` 200 → 200<br>`POST /api/v1/tests/:id/attempts` 201 → 201<br>`POST /api/v1/attempts/:id/submit` 200 → 200 | PASS | 35 ms |
| a score sent by the client is rejected, not trusted | security | `POST /api/v1/admin/tests` 201 → 201<br>`PUT /api/v1/admin/tests/:id/questions` 200 → 200<br>`PATCH /api/v1/admin/tests/:id` 200 → 200<br>`POST /api/v1/tests/:id/attempts` 201 → 201<br>`POST /api/v1/attempts/:id/submit` – → 400 | PASS | 26 ms |
| a second submit answers 409 and keeps the first score | duplicate | `POST /api/v1/admin/tests` 201 → 201<br>`PUT /api/v1/admin/tests/:id/questions` 200 → 200<br>`PATCH /api/v1/admin/tests/:id` 200 → 200<br>`POST /api/v1/tests/:id/attempts` 201 → 201<br>`POST /api/v1/attempts/:id/submit` 200 → 200<br>`POST /api/v1/attempts/:id/submit` – → 409<br>`GET /api/v1/me/attempts/:id` 200 → 200 | PASS | 41 ms |
| simultaneous submits score exactly once | duplicate | `POST /api/v1/admin/tests` 201 → 201<br>`PUT /api/v1/admin/tests/:id/questions` 200 → 200<br>`PATCH /api/v1/admin/tests/:id` 200 → 200<br>`POST /api/v1/tests/:id/attempts` 201 → 201<br>`POST /api/v1/attempts/:id/submit` – → 200<br>`POST /api/v1/attempts/:id/submit` – → 409<br>`POST /api/v1/attempts/:id/submit` – → 409<br>`POST /api/v1/attempts/:id/submit` – → 409 | PASS | 38 ms |
| rejects answers from another test and the same question twice | validation | `POST /api/v1/admin/tests` 201 → 201<br>`PUT /api/v1/admin/tests/:id/questions` 200 → 200<br>`PATCH /api/v1/admin/tests/:id` 200 → 200<br>`POST /api/v1/admin/tests` 201 → 201<br>`PUT /api/v1/admin/tests/:id/questions` 200 → 200<br>`PATCH /api/v1/admin/tests/:id` 200 → 200<br>`POST /api/v1/tests/:id/attempts` 201 → 201<br>`POST /api/v1/attempts/:id/submit` – → 400<br>`POST /api/v1/attempts/:id/submit` – → 400<br>`POST /api/v1/attempts/:id/submit` – → 400<br>`POST /api/v1/attempts/:id/submit` – → 400<br>`POST /api/v1/attempts/:id/submit` 200 → 200 | PASS | 55 ms |
| after the deadline and grace period the attempt expires with score 0 | business | `POST /api/v1/admin/tests` 201 → 201<br>`PUT /api/v1/admin/tests/:id/questions` 200 → 200<br>`PATCH /api/v1/admin/tests/:id` 200 → 200<br>`POST /api/v1/tests/:id/attempts` 201 → 201<br>`POST /api/v1/attempts/:id/submit` – → 409<br>`GET /api/v1/me/attempts/:id` 200 → 200<br>`POST /api/v1/tests/:id/attempts` – → 409 | PASS | 51 ms |
| another student cannot submit my attempt | security | `POST /api/v1/admin/tests` 201 → 201<br>`PUT /api/v1/admin/tests/:id/questions` 200 → 200<br>`PATCH /api/v1/admin/tests/:id` 200 → 200<br>`POST /api/v1/tests/:id/attempts` 201 → 201<br>`POST /api/v1/attempts/:id/submit` – → 404 | PASS | 40 ms |
| answers 404 for an unknown attempt and 400 for a bad id | not-found | `POST /api/v1/attempts/:id/submit` – → 404<br>`POST /api/v1/attempts/bad/submit` – → 400 | PASS | 5 ms |

### E29 GET /api/v1/me/attempts

| Scenario | Type | Requests: expected → actual | Result | Duration |
|---|---|---|---|---:|
| E29 answers 401 without a token | auth | `GET /api/v1/me/attempts` – → 401 | PASS | 1 ms |
| E29 answers 401 for a token signed with another secret | auth | `GET /api/v1/me/attempts` – → 401 | PASS | 2 ms |
| E29 refuses an admin with 403 | role | `GET /api/v1/me/attempts` – → 403 | PASS | 1 ms |
| lists my finished attempts, newest first, without answers | success | `POST /api/v1/admin/tests` 201 → 201<br>`PUT /api/v1/admin/tests/:id/questions` 200 → 200<br>`PATCH /api/v1/admin/tests/:id` 200 → 200<br>`POST /api/v1/admin/tests` 201 → 201<br>`PUT /api/v1/admin/tests/:id/questions` 200 → 200<br>`PATCH /api/v1/admin/tests/:id` 200 → 200<br>`POST /api/v1/tests/:id/attempts` 201 → 201<br>`POST /api/v1/attempts/:id/submit` 200 → 200<br>`POST /api/v1/tests/:id/attempts` 201 → 201<br>`POST /api/v1/attempts/:id/submit` 200 → 200<br>`POST /api/v1/admin/tests` 201 → 201<br>`PUT /api/v1/admin/tests/:id/questions` 200 → 200<br>`PATCH /api/v1/admin/tests/:id` 200 → 200<br>`POST /api/v1/tests/:id/attempts` 201 → 201<br>`GET /api/v1/me/attempts` 200 → 200 | PASS | 100 ms |
| never shows other students’ attempts | security | `GET /api/v1/me/attempts` 200 → 200 | PASS | 7 ms |

### E30 GET /api/v1/me/attempts/:id

| Scenario | Type | Requests: expected → actual | Result | Duration |
|---|---|---|---|---:|
| E30 answers 401 without a token | auth | `GET /api/v1/me/attempts/:id` – → 401 | PASS | 1 ms |
| E30 answers 401 for a token signed with another secret | auth | `GET /api/v1/me/attempts/:id` – → 401 | PASS | 2 ms |
| E30 refuses an admin with 403 | role | `GET /api/v1/me/attempts/:id` – → 403 | PASS | 1 ms |
| an attempt in progress shows no questions or answers | security | `POST /api/v1/admin/tests` 201 → 201<br>`PUT /api/v1/admin/tests/:id/questions` 200 → 200<br>`PATCH /api/v1/admin/tests/:id` 200 → 200<br>`POST /api/v1/tests/:id/attempts` 201 → 201<br>`GET /api/v1/me/attempts/:id` 200 → 200 | PASS | 30 ms |
| a finished attempt shows score, selections and correct answers | success | `POST /api/v1/admin/tests` 201 → 201<br>`PUT /api/v1/admin/tests/:id/questions` 200 → 200<br>`PATCH /api/v1/admin/tests/:id` 200 → 200<br>`POST /api/v1/tests/:id/attempts` 201 → 201<br>`POST /api/v1/attempts/:id/submit` 200 → 200<br>`GET /api/v1/me/attempts/:id` 200 → 200 | PASS | 44 ms |
| another student gets 404 for my result | security | `POST /api/v1/admin/tests` 201 → 201<br>`PUT /api/v1/admin/tests/:id/questions` 200 → 200<br>`PATCH /api/v1/admin/tests/:id` 200 → 200<br>`POST /api/v1/tests/:id/attempts` 201 → 201<br>`POST /api/v1/attempts/:id/submit` 200 → 200<br>`GET /api/v1/me/attempts/:id` – → 404 | PASS | 34 ms |
| results stay readable after the test and course are deleted | business | `POST /api/v1/admin/courses` 201 → 201<br>`POST /api/v1/courses/:id/enrollments` 201 → 201<br>`POST /api/v1/admin/tests` 201 → 201<br>`PUT /api/v1/admin/tests/:id/questions` 200 → 200<br>`PATCH /api/v1/admin/tests/:id` 200 → 200<br>`POST /api/v1/tests/:id/attempts` 201 → 201<br>`POST /api/v1/attempts/:id/submit` 200 → 200<br>`DELETE /api/v1/admin/tests/:id` 204 → 204<br>`DELETE /api/v1/admin/courses/:id` 204 → 204<br>`GET /api/v1/me/attempts/:id` 200 → 200 | PASS | 52 ms |
| answers 404 for an unknown attempt | not-found | `GET /api/v1/me/attempts/:id` – → 404 | PASS | 4 ms |

### E31 GET /api/health

| Scenario | Type | Requests: expected → actual | Result | Duration |
|---|---|---|---|---:|
| answers 200 with status ok while the database is up | success | `GET /api/health` 200 → 200 | PASS | 7 ms |
| needs no token | auth | `GET /api/health` 200 → 200 | PASS | 3 ms |
| answers 404 for a method the contract does not list | edge | `POST /api/health` – → 404 | PASS | 10 ms |

### Shared behaviour (all endpoints)

| Scenario | Type | Requests: expected → actual | Result | Duration |
|---|---|---|---|---:|
| the contract lists 31 endpoints: 3 public, 1 shared, 14 admin, 11 student, plus 2 cookie endpoints | security | (no recorded call) | PASS | 2 ms |
| a student token with a forged admin role claim is refused | role | `GET /api/v1/admin/stats` – → 401 | PASS | 1 ms |
| all API routes share a limit of 300 requests | security | `GET /api/health` 200 → 200<br>`GET /api/health` – → 429 | PASS | 196 ms |
| unknown API routes answer 404 in the error envelope | error | `GET /api/v1/does-not-exist` – → 404 | PASS | 3 ms |
| a body that is not JSON answers 400 INVALID_JSON | error | `POST /api/v1/auth/login` – → 400 | PASS | 4 ms |
| a JSON body over 100 kB answers 413 PAYLOAD_TOO_LARGE | error | `POST /api/v1/auth/register` – → 413 | PASS | 4 ms |
| sends security headers, a request id and hides the framework | security | `GET /api/health` – → 200 | PASS | 2 ms |
| does not send CORS headers to other origins | security | `OPTIONS /api/v1/auth/login` – → 200 | PASS | 2 ms |
| list endpoints reject page 0 and a page size over the maximum | edge | `POST /api/v1/auth/login` 200 → 200<br>`GET /api/v1/admin/courses?page=0` – → 400<br>`GET /api/v1/admin/courses?pageSize=101` – → 400<br>`GET /api/v1/admin/courses?page=abc` – → 400<br>`GET /api/v1/admin/courses?sort=title` – → 400 | PASS | 95 ms |

## 4. Security

| Check | Test cases | Result |
|---|---:|---|
| Students are refused on every admin endpoint (403 FORBIDDEN) | 14 | PASS |
| Admins are refused on every student endpoint (403 FORBIDDEN) | 11 | PASS |
| Every protected endpoint answers 401 without a token or with a forged one | 53 | PASS |
| Expired, tampered, wrong-audience and role-forged tokens are refused | 2 | PASS |
| Correct answers are not sent before submission (start, summary, list, in-progress result) | 4 | PASS |
| Duplicate attempts are prevented (resume, concurrent start, second attempt, second submit) | 5 | PASS |
| Scores are computed on the server; a client-sent score is rejected | 2 | PASS |
| Students cannot read or submit other students’ attempts | 3 | PASS |
| Registration cannot create an admin | 1 | PASS |
| Refresh and logout refuse foreign origins; refresh tokens rotate and reuse revokes the session | 3 | PASS |
| Query operators are rejected instead of being used in filters | 1 | PASS |
| Rate limits apply to login, registration and all API routes | 4 | PASS |
| Security headers are sent; other origins get no CORS access | 2 | PASS |

101 test cases are tagged auth, role or security; 101 passed.

## 5. Responses and errors

### Status codes returned

| Status | Responses |
|---|---:|
| 200 | 204 |
| 201 | 192 |
| 204 | 14 |
| 400 | 53 |
| 401 | 138 |
| 403 | 30 |
| 404 | 31 |
| 409 | 17 |
| 413 | 3 |
| 429 | 4 |

### Error codes returned

| Code | Responses |
|---|---:|
| `UNAUTHENTICATED` | 126 |
| `VALIDATION_ERROR` | 49 |
| `NOT_FOUND` | 31 |
| `FORBIDDEN` | 25 |
| `INVALID_CREDENTIALS` | 12 |
| `ATTEMPT_ALREADY_COMPLETED` | 6 |
| `ALREADY_ENROLLED` | 5 |
| `RATE_LIMITED` | 4 |
| `INVALID_FILE` | 3 |
| `PAYLOAD_TOO_LARGE` | 3 |
| `ORIGIN_NOT_ALLOWED` | 3 |
| `NOT_ENROLLED` | 2 |
| `TEST_INCOMPLETE` | 2 |
| `TEST_LOCKED` | 2 |
| `ATTEMPT_EXPIRED` | 1 |
| `EMAIL_TAKEN` | 1 |
| `INVALID_JSON` | 1 |

### Envelope conformance

All 685 recorded responses match the documented envelope: `{ data }` or `{ data, meta }` for success, `{ error: { code, message, details } }` for errors, and an empty body for 204.

Not counted above: 1 OPTIONS request(s) from the CORS check. Express answers OPTIONS itself with `200` and a plain-text `Allow` list, without CORS headers; OPTIONS is not part of the contract.

### Documented versus observed status codes

Compared with the responses each operation lists in the OpenAPI document. 429 is documented on every operation because one limiter covers all `/api` routes; it is exercised on login, register, refresh and the shared limit. 500 is documented for unexpected failures and is not triggered on purpose; the error handler unit tests cover it.

| Endpoint | Documented | Observed | Observed but not documented | Documented but not observed |
|---|---|---|---|---|
| E01 | 201, 400, 409, 413, 429, 500 | 201, 400, 409, 413, 429 | – | 500 |
| E02 | 200, 400, 401, 413, 429, 500 | 200, 400, 401, 429 | – | 413, 500 |
| E03 | 200, 401, 403, 429, 500 | 200, 401, 403, 429 | – | 500 |
| E04 | 204, 403, 429, 500 | 204, 403 | – | 429, 500 |
| E05 | 200, 401, 429, 500 | 200, 401 | – | 429, 500 |
| E06 | 200, 400, 401, 403, 429, 500 | 200, 400, 401, 403 | – | 429, 500 |
| E07 | 201, 400, 401, 403, 413, 429, 500 | 201, 400, 401, 403 | – | 413, 429, 500 |
| E08 | 200, 400, 401, 403, 404, 429, 500 | 200, 400, 401, 403, 404 | – | 429, 500 |
| E09 | 200, 400, 401, 403, 404, 413, 429, 500 | 200, 400, 401, 403, 404 | – | 413, 429, 500 |
| E10 | 204, 400, 401, 403, 404, 429, 500 | 204, 400, 401, 403, 404 | – | 429, 500 |
| E11 | 200, 400, 401, 403, 404, 413, 429, 500 | 200, 400, 401, 403, 404, 413 | – | 429, 500 |
| E12 | 200, 400, 401, 403, 404, 429, 500 | 200, 400, 401, 403, 404 | – | 429, 500 |
| E13 | 200, 400, 401, 403, 429, 500 | 200, 400, 401, 403 | – | 429, 500 |
| E14 | 201, 400, 401, 403, 404, 413, 429, 500 | 201, 400, 401, 403, 404 | – | 413, 429, 500 |
| E15 | 200, 400, 401, 403, 404, 429, 500 | 200, 400, 401, 403, 404 | – | 429, 500 |
| E16 | 200, 400, 401, 403, 404, 409, 413, 429, 500 | 200, 400, 401, 403, 404, 409 | – | 413, 429, 500 |
| E17 | 204, 400, 401, 403, 404, 429, 500 | 204, 400, 401, 403, 404 | – | 429, 500 |
| E18 | 200, 400, 401, 403, 404, 409, 413, 429, 500 | 200, 400, 401, 403, 404, 409, 413 | – | 429, 500 |
| E19 | 200, 401, 403, 429, 500 | 200, 401, 403 | – | 429, 500 |
| E20 | 200, 400, 401, 403, 429, 500 | 200, 400, 401, 403 | – | 429, 500 |
| E21 | 200, 400, 401, 403, 404, 429, 500 | 200, 400, 401, 403, 404 | – | 429, 500 |
| E22 | 201, 400, 401, 403, 404, 409, 413, 429, 500 | 201, 400, 401, 403, 404, 409 | – | 413, 429, 500 |
| E23 | 200, 400, 401, 403, 429, 500 | 200, 401, 403 | – | 400, 429, 500 |
| E24 | 200, 401, 403, 429, 500 | 200, 401, 403 | – | 429, 500 |
| E25 | 200, 400, 401, 403, 429, 500 | 200, 401, 403 | – | 400, 429, 500 |
| E26 | 200, 400, 401, 403, 404, 429, 500 | 200, 400, 401, 403, 404 | – | 429, 500 |
| E27 | 201, 400, 401, 403, 404, 409, 413, 429, 500 | 200, 201, 400, 401, 403, 404, 409 | 200 | 413, 429, 500 |
| E28 | 200, 400, 401, 403, 404, 409, 413, 429, 500 | 200, 400, 401, 403, 404, 409 | – | 413, 429, 500 |
| E29 | 200, 400, 401, 403, 429, 500 | 200, 401, 403 | – | 400, 429, 500 |
| E30 | 200, 400, 401, 403, 404, 429, 500 | 200, 401, 403, 404 | – | 400, 429, 500 |
| E31 | 200, 503 | 200, 429 | 429 | 503 |

### Response times (recorded requests, local machine)

Median 5.2 ms, 95th percentile 33.4 ms, slowest 94.5 ms.

| Slowest requests | Status | Time |
|---|---|---:|
| POST /api/v1/auth/login | 200 | 94.5 ms |
| POST /api/v1/auth/login | 200 | 93.9 ms |
| POST /api/v1/auth/login | 200 | 91.5 ms |
| POST /api/v1/auth/login | 200 | 88 ms |
| POST /api/v1/auth/login | 200 | 87.2 ms |

## 6. Final results

### By module

| Module | Endpoints | Tested | Tests | Passed | Failed | Skipped |
|---|---:|---:|---:|---:|---:|---:|
| Auth | 5 | 5 | 26 | 26 | 0 | 0 |
| Courses | 9 | 9 | 56 | 56 | 0 | 0 |
| Tests | 6 | 6 | 43 | 43 | 0 | 0 |
| Dashboard | 2 | 2 | 11 | 11 | 0 | 0 |
| Enrollments | 2 | 2 | 13 | 13 | 0 | 0 |
| Attempts | 6 | 6 | 45 | 45 | 0 | 0 |
| System | 1 | 1 | 3 | 3 | 0 | 0 |
| Shared behaviour | – | – | 9 | 9 | 0 | 0 |

### Failures

None. No test failed in this run.

### Endpoints not tested

None: every documented endpoint was called and checked.

### Missing functionality

None: every endpoint in the contract is implemented.

### Documentation gaps found

- E27: the server returned 200, which the OpenAPI document does not list for this operation.
- E31: the server returned 429, which the OpenAPI document does not list for this operation.

### Investigation notes: defects and unresolved issues

These notes are written by hand after investigating each failure and gap seen while building and running the suite. Everything else in this report is generated from the run.

**Defects found and fixed**

- **OpenAPI document did not list 413 for JSON bodies (documentation defect).** The server answers `413 PAYLOAD_TOO_LARGE` to any JSON body over 100 kB (1 MB for E18), which the E01 large-body test showed, but the OpenAPI operations listed 413 only for E11 and E18. Fixed in `apps/api/src/docs/openapi.js`: every operation with a JSON body now documents 413; `docs/api/openapi.json` regenerated. Server behaviour did not change.

**Application behaviour**

- No test failed because of server behaviour. Every documented endpoint is implemented and behaved as the contract and the OpenAPI document describe.
- Failures seen while writing the suite were test-side and were fixed in the tests, not the API: fixtures registered more than the 10 accounts the register limiter allows per 15 minutes (the server correctly answered 429), and one expectation was loosened to "401 or 404" before being pinned to the implemented 401 for a valid token whose user no longer exists.

**Open observations (not defects, no change made)**

- `OPTIONS` requests get Express's automatic `200` with an `Allow` list and no CORS headers. OPTIONS is not in the contract and cross-origin access stays refused.
- Unsupported methods on known paths answer `404 NOT_FOUND`, not `405`. The contract does not ask for 405.
- `500 INTERNAL_ERROR` is documented on every operation but cannot be produced over HTTP without fault injection; the error handler unit tests (`apps/api/test/lib.test.js`) cover it, including that no internal detail leaks.
- `429` is documented on every operation because one limiter covers all `/api` routes. The suite exercises it on login, register, refresh and the shared 300-request limit rather than on each endpoint.
- Rate limit counters live in memory per process. With several API instances they would need a shared store.

### Recommendations

- Add the undocumented status codes listed above to the OpenAPI operations (most are 429 from the rate limiters or 400 for malformed ids), so clients can rely on the document.
- Run `npm run api:test:report` in CI against a disposable MongoDB so contract regressions fail the build.
- Rate limits are kept per process in memory; with more than one API instance they would need a shared store to stay accurate.

## Files

| File | Contents |
|---|---|
| `reports/api-testing/api-test-report.md`, `.html` | This report |
| `reports/api-testing/api-reference.md` | Endpoint reference with recorded examples |
| `reports/api-testing/endpoint-results.json` | Per-endpoint results, machine-readable |
| `reports/api-testing/results.json` | Vitest results, machine-readable |
| `reports/api-testing/calls.jsonl` | Every recorded request and response |
| `reports/api-testing/api-test-cases.csv` | Test case sheet |
| `docs/api/elearning.postman_collection.json` | Postman collection (all 31 endpoints plus negative and security cases) |
| `reports/api-testing/postman-run.txt` | Output of the last collection run against a running server |
