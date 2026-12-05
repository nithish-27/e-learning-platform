# API Documentation

The REST API of the E-Learning Platform (`application/server`), as implemented. The contract it implements is [system-architecture.md, section 7](system-architecture.md#7-api-architecture-and-specification); endpoint ids E01 to E31 are the contract's.

The same information in machine-readable form:

- **Interactive reference (Swagger/OpenAPI UI):** http://localhost:4000/api/docs while the API runs in development. It lists every endpoint with schemas and examples, and can send requests after you paste an access token into **Authorize**.
- **OpenAPI 3.1 file:** [docs/api/openapi.json](api/openapi.json), generated from `application/server/src/docs/openapi.js` with `npm run docs:openapi`. The live server also serves it at `/api/openapi.json`.
- **Postman:** [postman/E-Learning-Platform.postman_collection.json](../postman/E-Learning-Platform.postman_collection.json) with [postman/E-Learning-Platform.postman_environment.json](../postman/E-Learning-Platform.postman_environment.json); see the [Postman testing guide](postman-testing-guide.md).

## Contents

- [Conventions](#conventions)
- [Endpoint index](#endpoint-index)
- [Authentication](#authentication): E01 to E05
- [Courses](#courses): E06 to E12 (admin), E20 and E21 (student)
- [Enrollments](#enrollments): E22, E23
- [Tests](#tests): E13 to E18
- [Test attempts](#test-attempts): E25 to E30
- [Dashboard](#dashboard): E19, E24
- [System](#system): E31, uploaded files, API reference
- [Implementation status](#implementation-status)

## Conventions

### Base URL and format

| Topic | Rule |
|---|---|
| Base URL | Same origin as the web app. Development: `http://localhost:4000` (the Vite dev server on port 5173 proxies `/api` and `/uploads` to it) |
| Prefix | Every endpoint is under `/api/v1`, except `GET /api/health` |
| Format | JSON in UTF-8, camelCase field names. E11 alone takes `multipart/form-data` |
| Ids | 24-character hexadecimal strings. A malformed id gives 400 `VALIDATION_ERROR`; a well-formed unknown id gives 404 |
| Dates | ISO 8601 in UTC, for example `2026-12-04T09:20:00.000Z` |
| Unknown fields | Any body or query field not listed for an endpoint gives 400 `VALIDATION_ERROR` |
| Body size | 100 kB for JSON bodies, 1 MB for E18, 2 MB for the E11 image. Larger requests give 413 `PAYLOAD_TOO_LARGE` |

### Authentication and roles

| Mechanism | Use |
|---|---|
| Access token | A JWT (HS256, issuer `elearn-api`, audience `elearn-web`) returned by login (E02) and refresh (E03). Valid for 15 minutes by default (`ACCESS_TOKEN_TTL`). Send it as `Authorization: Bearer <accessToken>` |
| Refresh token | An opaque random value in the `refreshToken` cookie: `HttpOnly; Secure; SameSite=Strict; Path=/api/v1/auth`, valid for 7 days by default (`REFRESH_TOKEN_TTL_DAYS`). Only E03 and E04 read it |
| Origin check | E03 and E04 require the `Origin` header to equal `APP_ORIGIN`; otherwise 403 `ORIGIN_NOT_ALLOWED` |
| Roles | `admin` (one account, created by `npm run db:seed`) and `student` (self-registered). `/api/v1/admin/*` accepts only admins; `/api/v1/courses*`, `/api/v1/me/*`, `/api/v1/tests/*` and `/api/v1/attempts/*` accept only students. The wrong role gives 403 `FORBIDDEN` |

A missing, malformed, expired or tampered access token gives 401 `UNAUTHENTICATED`. The web client then calls E03 once and retries.

### Common headers

| Header | When |
|---|---|
| `Authorization: Bearer <accessToken>` | Every endpoint marked "Bearer" |
| `Content-Type: application/json` | Every request with a JSON body |
| `Content-Type: multipart/form-data` | E11 |
| `Origin: <APP_ORIGIN>` | E03, E04 (browsers send it automatically) |
| `X-Request-Id` (response) | Every response; quote it when reporting a problem, it identifies the request in the server log |
| `RateLimit`, `RateLimit-Policy` (response) | Every `/api` response (IETF draft 8 format) |
| `Retry-After` (response) | With 429 |

### Responses

Success:

```json
{ "data": { "id": "6750a1000000000000000010", "title": "JavaScript Basics" } }
```

Lists add `meta`:

```json
{ "data": [], "meta": { "page": 1, "pageSize": 20, "total": 0 } }
```

204 responses have no body.

Errors always use one envelope. `details` lists field errors (`path` is the field, dot-separated for nested fields) and is empty otherwise:

```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Check the highlighted fields.",
    "details": [{ "path": "title", "message": "Title must be at least 3 characters." }]
  }
}
```

No error response contains stack traces, queries or internal messages.

### Pagination

List endpoints take `page` (integer from 1, default 1) and `pageSize` (integer 1 to 100, default 20) in the query string. A page past the end returns an empty `data` array. Sort orders are fixed per endpoint.

### Error codes

| Status | Code | Meaning |
|---|---|---|
| 400 | `VALIDATION_ERROR` | Input failed validation; see `details` |
| 400 | `INVALID_JSON` | The body is not valid JSON |
| 400 | `INVALID_FILE` | The thumbnail is missing, not an image, or not JPEG, PNG or WebP |
| 401 | `UNAUTHENTICATED` | No valid access token, or no valid refresh cookie on E03 |
| 401 | `INVALID_CREDENTIALS` | Wrong email or password on login |
| 403 | `FORBIDDEN` | The token's role may not use this endpoint |
| 403 | `NOT_ENROLLED` | The student is not enrolled in the test's course |
| 403 | `ORIGIN_NOT_ALLOWED` | E03 or E04 called from another origin |
| 404 | `NOT_FOUND` | Unknown, deleted, or not visible to the caller; also unknown routes |
| 409 | `EMAIL_TAKEN` | An account with this email exists |
| 409 | `ALREADY_ENROLLED` | The student is already enrolled |
| 409 | `ATTEMPT_ALREADY_COMPLETED` | The test was already submitted or has expired |
| 409 | `ATTEMPT_EXPIRED` | Submitted after the deadline plus 30 seconds |
| 409 | `TEST_LOCKED` | The test has attempts, so its duration or questions cannot change |
| 409 | `TEST_INCOMPLETE` | Activating a test without questions, or emptying an active test |
| 413 | `PAYLOAD_TOO_LARGE` | Body or image over its limit |
| 429 | `RATE_LIMITED` | Too many requests; wait for `Retry-After` seconds |
| 500 | `INTERNAL_ERROR` | Unexpected server error |

Every endpoint can also answer 429 `RATE_LIMITED` and 500 `INTERNAL_ERROR`; the per-endpoint error tables below do not repeat them.

### Rate limits

Per client IP, in 15-minute windows:

| Scope | Limit |
|---|---|
| All `/api` routes together | 300 requests |
| `POST /api/v1/auth/login` | 10 requests |
| `POST /api/v1/auth/register` | 10 requests |
| `POST /api/v1/auth/refresh` | 60 requests |

## Endpoint index

| Id | Method | URL | Access | Purpose |
|---|---|---|---|---|
| [E01](#e01-register-a-student) | POST | `/api/v1/auth/register` | Public | Create a student account |
| [E02](#e02-log-in) | POST | `/api/v1/auth/login` | Public | Log in |
| [E03](#e03-refresh-the-session) | POST | `/api/v1/auth/refresh` | Refresh cookie | Rotate the refresh token, get a new access token |
| [E04](#e04-log-out) | POST | `/api/v1/auth/logout` | Refresh cookie | End the session |
| [E05](#e05-current-user) | GET | `/api/v1/auth/me` | Bearer, any role | Current user |
| [E06](#e06-list-courses) | GET | `/api/v1/admin/courses` | Admin | List courses |
| [E07](#e07-create-a-course) | POST | `/api/v1/admin/courses` | Admin | Create a course |
| [E08](#e08-get-a-course) | GET | `/api/v1/admin/courses/{id}` | Admin | Get a course |
| [E09](#e09-update-a-course) | PATCH | `/api/v1/admin/courses/{id}` | Admin | Edit, enable or disable a course |
| [E10](#e10-delete-a-course) | DELETE | `/api/v1/admin/courses/{id}` | Admin | Soft delete a course |
| [E11](#e11-replace-the-course-thumbnail) | PUT | `/api/v1/admin/courses/{id}/thumbnail` | Admin | Upload the thumbnail |
| [E12](#e12-list-enrolled-students) | GET | `/api/v1/admin/courses/{id}/students` | Admin | Enrolled students |
| [E13](#e13-list-tests) | GET | `/api/v1/admin/tests` | Admin | List tests |
| [E14](#e14-create-a-test) | POST | `/api/v1/admin/tests` | Admin | Create a test |
| [E15](#e15-get-a-test) | GET | `/api/v1/admin/tests/{id}` | Admin | Get a test with questions and answers |
| [E16](#e16-update-a-test) | PATCH | `/api/v1/admin/tests/{id}` | Admin | Edit, activate or deactivate a test |
| [E17](#e17-delete-a-test) | DELETE | `/api/v1/admin/tests/{id}` | Admin | Soft delete a test |
| [E18](#e18-replace-the-questions) | PUT | `/api/v1/admin/tests/{id}/questions` | Admin | Replace all questions |
| [E19](#e19-platform-statistics) | GET | `/api/v1/admin/stats` | Admin | Platform statistics |
| [E20](#e20-course-catalogue) | GET | `/api/v1/courses` | Student | Course catalogue |
| [E21](#e21-course-details) | GET | `/api/v1/courses/{id}` | Student | Course details |
| [E22](#e22-enroll-in-a-course) | POST | `/api/v1/courses/{id}/enrollments` | Student | Enroll |
| [E23](#e23-my-courses) | GET | `/api/v1/me/courses` | Student | My courses with progress |
| [E24](#e24-student-dashboard) | GET | `/api/v1/me/dashboard` | Student | Student dashboard |
| [E25](#e25-available-tests) | GET | `/api/v1/me/tests` | Student | Available tests |
| [E26](#e26-test-summary) | GET | `/api/v1/tests/{id}` | Student | Test summary before starting |
| [E27](#e27-start-or-resume-an-attempt) | POST | `/api/v1/tests/{id}/attempts` | Student | Start or resume |
| [E28](#e28-submit-answers) | POST | `/api/v1/attempts/{id}/submit` | Student | Submit answers |
| [E29](#e29-test-history) | GET | `/api/v1/me/attempts` | Student | History |
| [E30](#e30-attempt-result) | GET | `/api/v1/me/attempts/{id}` | Student | One result |
| [E31](#e31-health-check) | GET | `/api/health` | Public | Liveness and database status |

## Authentication

### E01 Register a student

`POST /api/v1/auth/register`

Creates a student account. It does not log the user in.

| | |
|---|---|
| Access | Public |
| Headers | `Content-Type: application/json` |
| Rate limit | 10 per 15 minutes per IP |

Body:

| Field | Type | Required | Rules |
|---|---|---|---|
| `name` | string | yes | Trimmed, 2 to 80 characters |
| `email` | string | yes | Trimmed and lowercased, valid email, at most 254 characters |
| `password` | string | yes | 8 to 128 characters, not trimmed |

Request:

```json
{ "name": "Asha Rao", "email": "asha@example.test", "password": "<password>" }
```

Response `201`:

```json
{
  "data": {
    "id": "6750a1000000000000000001",
    "name": "Asha Rao",
    "email": "asha@example.test",
    "role": "student"
  }
}
```

Errors:

| Status | Code | When |
|---|---|---|
| 400 | `VALIDATION_ERROR` | A field is missing or breaks a rule, or an extra field (such as `role`) is sent |
| 400 | `INVALID_JSON` | The body is not valid JSON |
| 409 | `EMAIL_TAKEN` | The email is already registered (`details` names `email`) |
| 413 | `PAYLOAD_TOO_LARGE` | Body over 100 kB |

Rules: the role is always `student`. Emails are compared lowercased, so `Asha@Example.test` and `asha@example.test` are the same account.

### E02 Log in

`POST /api/v1/auth/login`

| | |
|---|---|
| Access | Public |
| Headers | `Content-Type: application/json` |
| Rate limit | 10 per 15 minutes per IP |

Body:

| Field | Type | Required | Rules |
|---|---|---|---|
| `email` | string | yes | Trimmed and lowercased, valid email, at most 254 characters |
| `password` | string | yes | 1 to 128 characters |

Request:

```json
{ "email": "asha@example.test", "password": "<password>" }
```

Response `200`, with `Set-Cookie: refreshToken=<opaque>; Max-Age=604800; Path=/api/v1/auth; HttpOnly; Secure; SameSite=Strict`:

```json
{
  "data": {
    "accessToken": "eyJhbGciOiJIUzI1NiJ9.<payload>.<signature>",
    "user": {
      "id": "6750a1000000000000000001",
      "name": "Asha Rao",
      "email": "asha@example.test",
      "role": "student"
    }
  }
}
```

Errors:

| Status | Code | When |
|---|---|---|
| 400 | `VALIDATION_ERROR` | Missing or invalid field, or an extra field |
| 400 | `INVALID_JSON` | The body is not valid JSON |
| 401 | `INVALID_CREDENTIALS` | Unknown email or wrong password (the same response for both) |
| 413 | `PAYLOAD_TOO_LARGE` | Body over 100 kB |

Rules: each login starts a new session family for refresh token rotation. The password hash is verified even for an unknown email, so timing does not reveal which emails exist.

### E03 Refresh the session

`POST /api/v1/auth/refresh`

Revokes the presented refresh token, sets a new one and returns a new access token. The web app calls it on page load to restore the session and after a 401.

| | |
|---|---|
| Access | `refreshToken` cookie |
| Headers | `Origin: <APP_ORIGIN>`, `Cookie: refreshToken=<token>` |
| Body | None |
| Rate limit | 60 per 15 minutes per IP |

Response `200`: the same body as E02, with a new `Set-Cookie`.

Errors:

| Status | Code | When |
|---|---|---|
| 401 | `UNAUTHENTICATED` | No cookie, or the token is unknown, expired, revoked or reused, or the user no longer exists |
| 403 | `ORIGIN_NOT_ALLOWED` | `Origin` missing or different from `APP_ORIGIN` |

Rules:

- Each rotation gives the new token a fresh 7 days.
- Presenting a token that was already rotated (reuse) revokes every token of that login, which logs out the session everywhere.
- If two refreshes with the same token race, one succeeds and the other is treated as reuse.

### E04 Log out

`POST /api/v1/auth/logout`

| | |
|---|---|
| Access | `refreshToken` cookie (optional) |
| Headers | `Origin: <APP_ORIGIN>` |
| Body | None |

Response `204`, no body, with a `Set-Cookie` that clears `refreshToken`. Also 204 without a valid cookie.

Errors:

| Status | Code | When |
|---|---|---|
| 403 | `ORIGIN_NOT_ALLOWED` | `Origin` missing or different from `APP_ORIGIN` |

Rules: revokes every refresh token of the session family. Access tokens already issued stay valid until they expire (15 minutes by default).

### E05 Current user

`GET /api/v1/auth/me`

| | |
|---|---|
| Access | Bearer, any role |
| Headers | `Authorization: Bearer <accessToken>` |

Response `200`:

```json
{
  "data": {
    "id": "6750a1000000000000000001",
    "name": "Asha Rao",
    "email": "asha@example.test",
    "role": "student"
  }
}
```

Errors:

| Status | Code | When |
|---|---|---|
| 401 | `UNAUTHENTICATED` | Missing or invalid token, or the account no longer exists |

## Courses

### Objects

`AdminCourse` (E06 to E11):

| Field | Type | Description |
|---|---|---|
| `id` | string | Course id |
| `title` | string | 3 to 120 characters |
| `description` | string | 1 to 5000 characters |
| `status` | `enabled` or `disabled` | Disabled courses are hidden from the catalogue |
| `thumbnailUrl` | string or null | Path of the WebP thumbnail under `/uploads`, or null |
| `enrolledCount` | integer | Number of enrolled students |
| `createdAt`, `updatedAt` | date | Timestamps |

### E06 List courses

`GET /api/v1/admin/courses`

Non-deleted courses, newest first, with their enrollment counts.

| | |
|---|---|
| Access | Admin |
| Headers | `Authorization: Bearer <accessToken>` |
| Query | `page`, `pageSize` (see [Pagination](#pagination)) |

Response `200`:

```json
{
  "data": [
    {
      "id": "6750a1000000000000000010",
      "title": "JavaScript Basics",
      "description": "Variables, functions and arrays.",
      "status": "enabled",
      "thumbnailUrl": "/uploads/courses/9f3c1a7e2b4d4c0e.webp",
      "enrolledCount": 3,
      "createdAt": "2026-12-04T09:00:00.000Z",
      "updatedAt": "2026-12-04T09:05:00.000Z"
    }
  ],
  "meta": { "page": 1, "pageSize": 20, "total": 1 }
}
```

Errors:

| Status | Code | When |
|---|---|---|
| 400 | `VALIDATION_ERROR` | `page` or `pageSize` out of range, or an unknown query field |
| 401 | `UNAUTHENTICATED` | Missing or invalid token |
| 403 | `FORBIDDEN` | Not an admin |

### E07 Create a course

`POST /api/v1/admin/courses`

| | |
|---|---|
| Access | Admin |
| Headers | `Authorization: Bearer <accessToken>`, `Content-Type: application/json` |

Body:

| Field | Type | Required | Rules |
|---|---|---|---|
| `title` | string | yes | Trimmed, 3 to 120 characters; may repeat another course's title |
| `description` | string | yes | Trimmed, 1 to 5000 characters |
| `status` | string | no | `enabled` or `disabled`; default `disabled` |

Request:

```json
{ "title": "JavaScript Basics", "description": "Variables, functions and arrays.", "status": "disabled" }
```

Response `201`:

```json
{
  "data": {
    "id": "6750a1000000000000000010",
    "title": "JavaScript Basics",
    "description": "Variables, functions and arrays.",
    "status": "disabled",
    "thumbnailUrl": null,
    "enrolledCount": 0,
    "createdAt": "2026-12-04T09:00:00.000Z",
    "updatedAt": "2026-12-04T09:00:00.000Z"
  }
}
```

Errors:

| Status | Code | When |
|---|---|---|
| 400 | `VALIDATION_ERROR` | A field breaks a rule, or an extra field is sent |
| 400 | `INVALID_JSON` | The body is not valid JSON |
| 401 | `UNAUTHENTICATED` | Missing or invalid token |
| 403 | `FORBIDDEN` | Not an admin |
| 413 | `PAYLOAD_TOO_LARGE` | Body over 100 kB |

Rules: `createdBy` is taken from the token. Add a thumbnail afterwards with E11.

### E08 Get a course

`GET /api/v1/admin/courses/{id}`

| | |
|---|---|
| Access | Admin |
| Headers | `Authorization: Bearer <accessToken>` |
| Path | `id`: course id |

Response `200`: `{ "data": AdminCourse }`, as in E06.

Errors:

| Status | Code | When |
|---|---|---|
| 400 | `VALIDATION_ERROR` | Malformed id |
| 401 | `UNAUTHENTICATED` | Missing or invalid token |
| 403 | `FORBIDDEN` | Not an admin |
| 404 | `NOT_FOUND` | Unknown or deleted course |

### E09 Update a course

`PATCH /api/v1/admin/courses/{id}`

Edits the title or description, or enables or disables the course.

| | |
|---|---|
| Access | Admin |
| Headers | `Authorization: Bearer <accessToken>`, `Content-Type: application/json` |
| Path | `id`: course id |

Body: at least one of the fields below.

| Field | Type | Required | Rules |
|---|---|---|---|
| `title` | string | no | Trimmed, 3 to 120 characters |
| `description` | string | no | Trimmed, 1 to 5000 characters |
| `status` | string | no | `enabled` or `disabled` |

Request:

```json
{ "status": "enabled" }
```

Response `200`: `{ "data": AdminCourse }` with the new values.

Errors:

| Status | Code | When |
|---|---|---|
| 400 | `VALIDATION_ERROR` | Malformed id, empty body, a field breaks a rule, or an extra field |
| 400 | `INVALID_JSON` | The body is not valid JSON |
| 401 | `UNAUTHENTICATED` | Missing or invalid token |
| 403 | `FORBIDDEN` | Not an admin |
| 404 | `NOT_FOUND` | Unknown or deleted course |
| 413 | `PAYLOAD_TOO_LARGE` | Body over 100 kB |

Rules: disabling hides the course from the catalogue and blocks new enrollments and new attempts. Enrolled students keep seeing it as unavailable, and running attempts can still be submitted.

### E10 Delete a course

`DELETE /api/v1/admin/courses/{id}`

| | |
|---|---|
| Access | Admin |
| Headers | `Authorization: Bearer <accessToken>` |
| Path | `id`: course id |

Response `204`, no body.

Errors:

| Status | Code | When |
|---|---|---|
| 400 | `VALIDATION_ERROR` | Malformed id |
| 401 | `UNAUTHENTICATED` | Missing or invalid token |
| 403 | `FORBIDDEN` | Not an admin |
| 404 | `NOT_FOUND` | Unknown or already deleted course |

Rules: a soft delete (`deletedAt` is set). The course disappears from every list and its tests can no longer be started. Enrollments, tests, attempts and results are kept, history stays readable, and running attempts can still be submitted. The thumbnail file is kept.

### E11 Replace the course thumbnail

`PUT /api/v1/admin/courses/{id}/thumbnail`

| | |
|---|---|
| Access | Admin |
| Headers | `Authorization: Bearer <accessToken>`, `Content-Type: multipart/form-data` |
| Path | `id`: course id |

Body (`multipart/form-data`):

| Field | Type | Required | Rules |
|---|---|---|---|
| `thumbnail` | file | yes | One JPEG, PNG or WebP image, at most 2 MB. No other fields or files |

Example with curl:

```bash
curl -X PUT http://localhost:4000/api/v1/admin/courses/6750a1000000000000000010/thumbnail -H "Authorization: Bearer $TOKEN" -F "thumbnail=@cover.png"
```

Response `200`:

```json
{
  "data": {
    "id": "6750a1000000000000000010",
    "title": "JavaScript Basics",
    "description": "Variables, functions and arrays.",
    "status": "enabled",
    "thumbnailUrl": "/uploads/courses/1b2c3d4e5f6a7b8c.webp",
    "enrolledCount": 3,
    "createdAt": "2026-12-04T09:00:00.000Z",
    "updatedAt": "2026-12-04T09:30:00.000Z"
  }
}
```

Errors:

| Status | Code | When |
|---|---|---|
| 400 | `VALIDATION_ERROR` | Malformed id |
| 400 | `INVALID_FILE` | No file, a file that is not a JPEG, PNG or WebP image, or extra fields or files |
| 401 | `UNAUTHENTICATED` | Missing or invalid token |
| 403 | `FORBIDDEN` | Not an admin |
| 404 | `NOT_FOUND` | Unknown or deleted course |
| 413 | `PAYLOAD_TOO_LARGE` | Image over 2 MB |

Rules: the image is decoded, rotated by its EXIF orientation, cropped to 800 × 450 and re-encoded as WebP without metadata, under a new random file name. The previous file is then removed. The file type is decided by decoding, not by the file name or `Content-Type`.

### E12 List enrolled students

`GET /api/v1/admin/courses/{id}/students`

| | |
|---|---|
| Access | Admin |
| Headers | `Authorization: Bearer <accessToken>` |
| Path | `id`: course id |
| Query | `page`, `pageSize` |

Response `200`, newest enrollment first:

```json
{
  "data": [
    {
      "studentId": "6750a1000000000000000001",
      "name": "Asha Rao",
      "email": "asha@example.test",
      "enrolledAt": "2026-12-04T09:10:00.000Z"
    }
  ],
  "meta": { "page": 1, "pageSize": 20, "total": 1 }
}
```

Errors:

| Status | Code | When |
|---|---|---|
| 400 | `VALIDATION_ERROR` | Malformed id, or invalid paging |
| 401 | `UNAUTHENTICATED` | Missing or invalid token |
| 403 | `FORBIDDEN` | Not an admin |
| 404 | `NOT_FOUND` | Unknown or deleted course |

### E20 Course catalogue

`GET /api/v1/courses`

Enabled, non-deleted courses, newest first. `enrolled` says whether the caller is enrolled.

| | |
|---|---|
| Access | Student |
| Headers | `Authorization: Bearer <accessToken>` |
| Query | `page`, `pageSize` |

Response `200`:

```json
{
  "data": [
    {
      "id": "6750a1000000000000000010",
      "title": "JavaScript Basics",
      "description": "Variables, functions and arrays.",
      "thumbnailUrl": null,
      "enrolled": false
    }
  ],
  "meta": { "page": 1, "pageSize": 20, "total": 1 }
}
```

Errors:

| Status | Code | When |
|---|---|---|
| 400 | `VALIDATION_ERROR` | Invalid paging |
| 401 | `UNAUTHENTICATED` | Missing or invalid token |
| 403 | `FORBIDDEN` | Not a student |

### E21 Course details

`GET /api/v1/courses/{id}`

| | |
|---|---|
| Access | Student |
| Headers | `Authorization: Bearer <accessToken>` |
| Path | `id`: course id |

Response `200` for an enrolled student:

```json
{
  "data": {
    "id": "6750a1000000000000000010",
    "title": "JavaScript Basics",
    "description": "Variables, functions and arrays.",
    "thumbnailUrl": null,
    "available": true,
    "enrolled": true,
    "progress": { "completed": 1, "total": 2, "percent": 50 }
  }
}
```

For a student who is not enrolled, `enrolled` is `false` and `progress` is `null`.

Errors:

| Status | Code | When |
|---|---|---|
| 400 | `VALIDATION_ERROR` | Malformed id |
| 401 | `UNAUTHENTICATED` | Missing or invalid token |
| 403 | `FORBIDDEN` | Not a student |
| 404 | `NOT_FOUND` | Unknown or deleted course, or disabled and the caller is not enrolled |

Rules:

- An enrolled student sees a disabled course with `available: false`.
- `progress` counts finished tests (`completed`) over the tests that count (`total`): active tests of an enabled course, plus every test the student has attempted. `percent` is rounded, and null when `total` is 0.
- No roster or admin fields are returned.

## Enrollments

### E22 Enroll in a course

`POST /api/v1/courses/{id}/enrollments`

| | |
|---|---|
| Access | Student |
| Headers | `Authorization: Bearer <accessToken>`; `Content-Type: application/json` when sending `{}` |
| Path | `id`: course id |
| Body | None, or `{}`. Any field gives 400 |

Response `201`:

```json
{ "data": { "courseId": "6750a1000000000000000010", "enrolledAt": "2026-12-04T09:10:00.000Z" } }
```

Errors:

| Status | Code | When |
|---|---|---|
| 400 | `VALIDATION_ERROR` | Malformed id, or a non-empty body |
| 400 | `INVALID_JSON` | The body is not valid JSON |
| 401 | `UNAUTHENTICATED` | Missing or invalid token |
| 403 | `FORBIDDEN` | Not a student |
| 404 | `NOT_FOUND` | Unknown, deleted or disabled course |
| 409 | `ALREADY_ENROLLED` | Already enrolled (also when two requests race) |
| 413 | `PAYLOAD_TOO_LARGE` | Body over 100 kB |

Rules: there is no unenroll endpoint. The student id comes from the token.

### E23 My courses

`GET /api/v1/me/courses`

The caller's enrolled, non-deleted courses, newest enrollment first, with progress.

| | |
|---|---|
| Access | Student |
| Headers | `Authorization: Bearer <accessToken>` |
| Query | `page`, `pageSize` |

Response `200`:

```json
{
  "data": [
    {
      "id": "6750a1000000000000000010",
      "title": "JavaScript Basics",
      "thumbnailUrl": null,
      "available": true,
      "enrolledAt": "2026-12-04T09:10:00.000Z",
      "progress": { "completed": 1, "total": 2, "percent": 50 }
    }
  ],
  "meta": { "page": 1, "pageSize": 20, "total": 1 }
}
```

Errors:

| Status | Code | When |
|---|---|---|
| 400 | `VALIDATION_ERROR` | Invalid paging |
| 401 | `UNAUTHENTICATED` | Missing or invalid token |
| 403 | `FORBIDDEN` | Not a student |

Rules: disabled courses stay in the list with `available: false`; deleted courses are left out. Overdue attempts are marked expired before progress is computed.

## Tests

### Objects

`AdminTest` (E14 to E16, E18) includes the correct answers and is returned to admins only. `TestRow` (E13) is the same without `questions`.

| Field | Type | Description |
|---|---|---|
| `id`, `courseId` | string | Ids |
| `courseTitle`, `courseStatus` | string or null | The course's title and status |
| `courseDeleted` | boolean | The course was deleted |
| `title` | string | 3 to 120 characters |
| `durationMinutes` | integer | 1 to 300 |
| `status` | `active` or `inactive` | Only active tests can be started |
| `hasAttempts` | boolean | An attempt has started; duration and questions are locked |
| `questionCount` | integer | Number of questions |
| `isComplete` | boolean | `questionCount > 0` |
| `questions[]` | array | `{ id, text, options: [{ id, text, isCorrect }] }` |

### E13 List tests

`GET /api/v1/admin/tests`

Non-deleted tests, newest first, without questions.

| | |
|---|---|
| Access | Admin |
| Headers | `Authorization: Bearer <accessToken>` |
| Query | `courseId` (optional id: only that course's tests), `page`, `pageSize` |

Response `200`:

```json
{
  "data": [
    {
      "id": "6750a1000000000000000030",
      "courseId": "6750a1000000000000000010",
      "courseTitle": "JavaScript Basics",
      "courseStatus": "enabled",
      "courseDeleted": false,
      "title": "Functions quiz",
      "durationMinutes": 15,
      "status": "active",
      "hasAttempts": false,
      "questionCount": 1,
      "isComplete": true
    }
  ],
  "meta": { "page": 1, "pageSize": 20, "total": 1 }
}
```

Errors:

| Status | Code | When |
|---|---|---|
| 400 | `VALIDATION_ERROR` | Malformed `courseId`, invalid paging, or an unknown query field |
| 401 | `UNAUTHENTICATED` | Missing or invalid token |
| 403 | `FORBIDDEN` | Not an admin |

Rules: tests of a deleted course are still listed, with `courseDeleted: true`.

### E14 Create a test

`POST /api/v1/admin/tests`

| | |
|---|---|
| Access | Admin |
| Headers | `Authorization: Bearer <accessToken>`, `Content-Type: application/json` |

Body:

| Field | Type | Required | Rules |
|---|---|---|---|
| `courseId` | string | yes | Id of a non-deleted course |
| `title` | string | yes | Trimmed, 3 to 120 characters |
| `durationMinutes` | integer | yes | Whole number, 1 to 300 |

Request:

```json
{ "courseId": "6750a1000000000000000010", "title": "Functions quiz", "durationMinutes": 15 }
```

Response `201`:

```json
{
  "data": {
    "id": "6750a1000000000000000030",
    "courseId": "6750a1000000000000000010",
    "courseTitle": "JavaScript Basics",
    "courseStatus": "enabled",
    "courseDeleted": false,
    "title": "Functions quiz",
    "durationMinutes": 15,
    "status": "inactive",
    "hasAttempts": false,
    "questionCount": 0,
    "isComplete": false,
    "questions": []
  }
}
```

Errors:

| Status | Code | When |
|---|---|---|
| 400 | `VALIDATION_ERROR` | A field breaks a rule, or an extra field |
| 400 | `INVALID_JSON` | The body is not valid JSON |
| 401 | `UNAUTHENTICATED` | Missing or invalid token |
| 403 | `FORBIDDEN` | Not an admin |
| 404 | `NOT_FOUND` | Unknown or deleted course |
| 413 | `PAYLOAD_TOO_LARGE` | Body over 100 kB |

Rules: a new test is `inactive` with no questions. Add questions with E18, then activate with E16. A test can be created for a disabled course.

### E15 Get a test

`GET /api/v1/admin/tests/{id}`

| | |
|---|---|
| Access | Admin |
| Headers | `Authorization: Bearer <accessToken>` |
| Path | `id`: test id |

Response `200`:

```json
{
  "data": {
    "id": "6750a1000000000000000030",
    "courseId": "6750a1000000000000000010",
    "courseTitle": "JavaScript Basics",
    "courseStatus": "enabled",
    "courseDeleted": false,
    "title": "Functions quiz",
    "durationMinutes": 15,
    "status": "active",
    "hasAttempts": false,
    "questionCount": 1,
    "isComplete": true,
    "questions": [
      {
        "id": "6750a1000000000000000031",
        "text": "Which keyword declares a constant?",
        "options": [
          { "id": "6750a1000000000000000032", "text": "const", "isCorrect": true },
          { "id": "6750a1000000000000000033", "text": "var", "isCorrect": false }
        ]
      }
    ]
  }
}
```

Errors:

| Status | Code | When |
|---|---|---|
| 400 | `VALIDATION_ERROR` | Malformed id |
| 401 | `UNAUTHENTICATED` | Missing or invalid token |
| 403 | `FORBIDDEN` | Not an admin |
| 404 | `NOT_FOUND` | Unknown or deleted test |

### E16 Update a test

`PATCH /api/v1/admin/tests/{id}`

Edits the title or duration, or activates or deactivates the test.

| | |
|---|---|
| Access | Admin |
| Headers | `Authorization: Bearer <accessToken>`, `Content-Type: application/json` |
| Path | `id`: test id |

Body: at least one of the fields below. `courseId` cannot be changed.

| Field | Type | Required | Rules |
|---|---|---|---|
| `title` | string | no | Trimmed, 3 to 120 characters |
| `durationMinutes` | integer | no | Whole number, 1 to 300; refused once the test has attempts |
| `status` | string | no | `active` or `inactive`; `active` needs at least one question |

Request:

```json
{ "status": "active" }
```

Response `200`: `{ "data": AdminTest }`, as in E15.

Errors:

| Status | Code | When |
|---|---|---|
| 400 | `VALIDATION_ERROR` | Malformed id, empty body, a field breaks a rule, or an extra field such as `courseId` |
| 400 | `INVALID_JSON` | The body is not valid JSON |
| 401 | `UNAUTHENTICATED` | Missing or invalid token |
| 403 | `FORBIDDEN` | Not an admin |
| 404 | `NOT_FOUND` | Unknown or deleted test |
| 409 | `TEST_LOCKED` | `durationMinutes` sent for a test that has attempts |
| 409 | `TEST_INCOMPLETE` | Activating a test with no questions |
| 413 | `PAYLOAD_TOO_LARGE` | Body over 100 kB |

Rules: the update is all or nothing. Deactivating hides the test from students who have not started it; running attempts can still be submitted.

### E17 Delete a test

`DELETE /api/v1/admin/tests/{id}`

| | |
|---|---|
| Access | Admin |
| Headers | `Authorization: Bearer <accessToken>` |
| Path | `id`: test id |

Response `204`, no body.

Errors:

| Status | Code | When |
|---|---|---|
| 400 | `VALIDATION_ERROR` | Malformed id |
| 401 | `UNAUTHENTICATED` | Missing or invalid token |
| 403 | `FORBIDDEN` | Not an admin |
| 404 | `NOT_FOUND` | Unknown or already deleted test |

Rules: a soft delete. Results stay in the students' history, and running attempts can still be submitted.

### E18 Replace the questions

`PUT /api/v1/admin/tests/{id}/questions`

Saves the complete, ordered list of questions; it replaces the stored list.

| | |
|---|---|
| Access | Admin |
| Headers | `Authorization: Bearer <accessToken>`, `Content-Type: application/json` |
| Path | `id`: test id |
| Body limit | 1 MB |

Body:

| Field | Type | Required | Rules |
|---|---|---|---|
| `questions` | array | yes | 0 to 100 questions |
| `questions[].id` | string | no | Existing question id to keep; must belong to this test and appear once |
| `questions[].text` | string | yes | Trimmed, 1 to 1000 characters |
| `questions[].options` | array | yes | 2 to 6 options, exactly one with `isCorrect: true` |
| `questions[].options[].id` | string | no | Existing option id to keep; must belong to this test and appear once |
| `questions[].options[].text` | string | yes | Trimmed, 1 to 500 characters |
| `questions[].options[].isCorrect` | boolean | yes | |

Request:

```json
{
  "questions": [
    {
      "text": "Which keyword declares a constant?",
      "options": [
        { "text": "const", "isCorrect": true },
        { "text": "var", "isCorrect": false }
      ]
    }
  ]
}
```

Response `200`: `{ "data": AdminTest }` with the saved questions and their ids, as in E15.

Errors:

| Status | Code | When |
|---|---|---|
| 400 | `VALIDATION_ERROR` | Malformed id; a rule above is broken; an `id` that does not belong to this test or is repeated (`details` gives the path, such as `questions.0.options.1.id`) |
| 400 | `INVALID_JSON` | The body is not valid JSON |
| 401 | `UNAUTHENTICATED` | Missing or invalid token |
| 403 | `FORBIDDEN` | Not an admin |
| 404 | `NOT_FOUND` | Unknown or deleted test |
| 409 | `TEST_LOCKED` | The test has attempts |
| 409 | `TEST_INCOMPLETE` | An empty list sent for an active test |
| 413 | `PAYLOAD_TOO_LARGE` | Body over 1 MB |

Rules: questions and options sent without `id` get new ids. Every validation problem is reported at once in `details`.

## Test attempts

### Objects

`TestSummary` (E25, E26) never contains questions:

| Field | Type | Description |
|---|---|---|
| `id`, `courseId` | string | Ids |
| `title`, `courseTitle` | string | Titles (`courseTitle` can be null) |
| `durationMinutes`, `questionCount` | integer | |
| `myStatus` | string | `not_started`, `in_progress`, `submitted` or `expired` |
| `attemptId` | string or null | The caller's attempt, if any |
| `deadlineAt` | date or null | Deadline of the caller's attempt |

`Result` (E28, E30) for a finished attempt:

| Field | Type | Description |
|---|---|---|
| `attemptId`, `testId` | string | Ids |
| `testTitle`, `courseTitle` | string or null | Titles, still shown after deletion |
| `status` | `submitted` or `expired` | |
| `score`, `totalQuestions` | integer | Correct answers and number of questions |
| `percent` | integer | `round(score / totalQuestions × 100)` |
| `finishedAt` | date | Submission time, or the deadline when expired |
| `questions[]` | array | `{ id, text, selectedOptionId, options: [{ id, text, isCorrect }] }`; `selectedOptionId` is null when unanswered |

### E25 Available tests

`GET /api/v1/me/tests`

| | |
|---|---|
| Access | Student |
| Headers | `Authorization: Bearer <accessToken>` |
| Query | `page`, `pageSize` |

Response `200`, newest test first:

```json
{
  "data": [
    {
      "id": "6750a1000000000000000030",
      "title": "Functions quiz",
      "courseId": "6750a1000000000000000010",
      "courseTitle": "JavaScript Basics",
      "durationMinutes": 15,
      "questionCount": 1,
      "myStatus": "in_progress",
      "attemptId": "6750a1000000000000000040",
      "deadlineAt": "2026-12-04T09:35:00.000Z"
    }
  ],
  "meta": { "page": 1, "pageSize": 20, "total": 1 }
}
```

Errors:

| Status | Code | When |
|---|---|---|
| 400 | `VALIDATION_ERROR` | Invalid paging |
| 401 | `UNAUTHENTICATED` | Missing or invalid token |
| 403 | `FORBIDDEN` | Not a student |

Rules: the list holds active, non-deleted tests of enrolled, enabled, non-deleted courses (including ones already finished, with their status), plus every test with a running attempt, even if it was deactivated or deleted since. Overdue attempts are marked expired first.

### E26 Test summary

`GET /api/v1/tests/{id}`

Shown before the student starts a test.

| | |
|---|---|
| Access | Student |
| Headers | `Authorization: Bearer <accessToken>` |
| Path | `id`: test id |

Response `200`:

```json
{
  "data": {
    "id": "6750a1000000000000000030",
    "title": "Functions quiz",
    "courseId": "6750a1000000000000000010",
    "courseTitle": "JavaScript Basics",
    "durationMinutes": 15,
    "questionCount": 1,
    "myStatus": "not_started",
    "attemptId": null,
    "deadlineAt": null
  }
}
```

Errors:

| Status | Code | When |
|---|---|---|
| 400 | `VALIDATION_ERROR` | Malformed id |
| 401 | `UNAUTHENTICATED` | Missing or invalid token |
| 403 | `FORBIDDEN` | Not a student |
| 403 | `NOT_ENROLLED` | Not enrolled in the test's course |
| 404 | `NOT_FOUND` | Unknown test, or unavailable (inactive, deleted, or its course disabled or deleted) and the caller has no attempt |

### E27 Start or resume an attempt

`POST /api/v1/tests/{id}/attempts`

| | |
|---|---|
| Access | Student |
| Headers | `Authorization: Bearer <accessToken>`; `Content-Type: application/json` when sending `{}` |
| Path | `id`: test id |
| Body | None, or `{}` |

Response `201` (new attempt) or `200` (the running attempt resumed), same body:

```json
{
  "data": {
    "attemptId": "6750a1000000000000000040",
    "testId": "6750a1000000000000000030",
    "title": "Functions quiz",
    "startedAt": "2026-12-04T09:20:00.000Z",
    "deadlineAt": "2026-12-04T09:35:00.000Z",
    "serverTime": "2026-12-04T09:20:00.000Z",
    "questions": [
      {
        "id": "6750a1000000000000000031",
        "text": "Which keyword declares a constant?",
        "options": [
          { "id": "6750a1000000000000000032", "text": "const" },
          { "id": "6750a1000000000000000033", "text": "var" }
        ]
      }
    ]
  }
}
```

Errors:

| Status | Code | When |
|---|---|---|
| 400 | `VALIDATION_ERROR` | Malformed id, or a non-empty body |
| 400 | `INVALID_JSON` | The body is not valid JSON |
| 401 | `UNAUTHENTICATED` | Missing or invalid token |
| 403 | `FORBIDDEN` | Not a student |
| 403 | `NOT_ENROLLED` | Not enrolled in the test's course |
| 404 | `NOT_FOUND` | Unknown test, or no attempt yet and the test is unavailable |
| 409 | `ATTEMPT_ALREADY_COMPLETED` | The caller's attempt is submitted, expired, or past its deadline (it is then marked expired) |
| 413 | `PAYLOAD_TOO_LARGE` | Body over 100 kB |

Rules:

- Checks run in this order: the test exists (deleted ones included); the caller is enrolled; an existing attempt decides the outcome, whatever the test's state now; the test is available (active and not deleted, course enabled and not deleted); then the attempt is created.
- One attempt per student and test, ever. Two simultaneous starts create one attempt.
- `deadlineAt` is `startedAt` plus the duration. The client times the test from `serverTime` and `deadlineAt`.
- Starting the first attempt sets `hasAttempts` on the test, which locks its duration and questions.
- The response never contains `isCorrect`.

### E28 Submit answers

`POST /api/v1/attempts/{id}/submit`

| | |
|---|---|
| Access | Student; own attempts only |
| Headers | `Authorization: Bearer <accessToken>`, `Content-Type: application/json` |
| Path | `id`: attempt id |

Body:

| Field | Type | Required | Rules |
|---|---|---|---|
| `answers` | array | yes | 0 to 100 items; each `questionId` at most once |
| `answers[].questionId` | string | yes | A question of this test |
| `answers[].optionId` | string | yes | An option of that question |

Request:

```json
{ "answers": [{ "questionId": "6750a1000000000000000031", "optionId": "6750a1000000000000000032" }] }
```

Response `200`, the result with correct answers:

```json
{
  "data": {
    "attemptId": "6750a1000000000000000040",
    "testId": "6750a1000000000000000030",
    "testTitle": "Functions quiz",
    "courseTitle": "JavaScript Basics",
    "status": "submitted",
    "score": 1,
    "totalQuestions": 1,
    "percent": 100,
    "finishedAt": "2026-12-04T09:28:00.000Z",
    "questions": [
      {
        "id": "6750a1000000000000000031",
        "text": "Which keyword declares a constant?",
        "selectedOptionId": "6750a1000000000000000032",
        "options": [
          { "id": "6750a1000000000000000032", "text": "const", "isCorrect": true },
          { "id": "6750a1000000000000000033", "text": "var", "isCorrect": false }
        ]
      }
    ]
  }
}
```

Errors:

| Status | Code | When |
|---|---|---|
| 400 | `VALIDATION_ERROR` | Malformed ids, a repeated `questionId`, an extra field such as `score`, or an answer that does not belong to the test (the attempt stays open) |
| 400 | `INVALID_JSON` | The body is not valid JSON |
| 401 | `UNAUTHENTICATED` | Missing or invalid token |
| 403 | `FORBIDDEN` | Not a student |
| 404 | `NOT_FOUND` | Unknown attempt or another student's attempt |
| 409 | `ATTEMPT_ALREADY_COMPLETED` | Already submitted (including by a simultaneous request) |
| 409 | `ATTEMPT_EXPIRED` | Already expired, or more than 30 seconds past the deadline (the attempt is then marked expired with score 0) |
| 413 | `PAYLOAD_TOO_LARGE` | Body over 100 kB |

Rules:

- The server scores the answers against the stored correct options: one point per correct answer; unanswered questions score 0.
- Submissions are accepted until 30 seconds after `deadlineAt`, to absorb network delay.
- Deactivating, disabling or deleting the test or course after the start does not block submission.
- Only one submission can succeed.

### E29 Test history

`GET /api/v1/me/attempts`

The caller's finished attempts (`submitted` or `expired`), newest start first, including attempts at tests and courses deleted since.

| | |
|---|---|
| Access | Student |
| Headers | `Authorization: Bearer <accessToken>` |
| Query | `page`, `pageSize` |

Response `200`:

```json
{
  "data": [
    {
      "attemptId": "6750a1000000000000000040",
      "testTitle": "Functions quiz",
      "courseTitle": "JavaScript Basics",
      "status": "submitted",
      "score": 1,
      "totalQuestions": 1,
      "percent": 100,
      "finishedAt": "2026-12-04T09:28:00.000Z"
    }
  ],
  "meta": { "page": 1, "pageSize": 20, "total": 1 }
}
```

Errors:

| Status | Code | When |
|---|---|---|
| 400 | `VALIDATION_ERROR` | Invalid paging |
| 401 | `UNAUTHENTICATED` | Missing or invalid token |
| 403 | `FORBIDDEN` | Not a student |

### E30 Attempt result

`GET /api/v1/me/attempts/{id}`

| | |
|---|---|
| Access | Student; own attempts only |
| Headers | `Authorization: Bearer <accessToken>` |
| Path | `id`: attempt id |

Response `200` for a finished attempt: the same body as E28. An expired attempt has `status: "expired"`, `score: 0` and `selectedOptionId: null` everywhere.

Response `200` while the attempt is still running, without questions or answers:

```json
{
  "data": {
    "attemptId": "6750a1000000000000000040",
    "testId": "6750a1000000000000000030",
    "status": "in_progress",
    "deadlineAt": "2026-12-04T09:35:00.000Z"
  }
}
```

Errors:

| Status | Code | When |
|---|---|---|
| 400 | `VALIDATION_ERROR` | Malformed id |
| 401 | `UNAUTHENTICATED` | Missing or invalid token |
| 403 | `FORBIDDEN` | Not a student |
| 404 | `NOT_FOUND` | Unknown attempt or another student's attempt |

Rules: an overdue attempt is marked expired before it is returned.

## Dashboard

### E19 Platform statistics

`GET /api/v1/admin/stats`

| | |
|---|---|
| Access | Admin |
| Headers | `Authorization: Bearer <accessToken>` |

Response `200`:

```json
{
  "data": {
    "totals": { "students": 12, "courses": 3, "tests": 4, "attempts": 20 },
    "recentEnrollments": [
      { "studentName": "Asha Rao", "courseTitle": "JavaScript Basics", "enrolledAt": "2026-12-04T09:10:00.000Z" }
    ],
    "recentSubmissions": [
      {
        "studentName": "Asha Rao",
        "testTitle": "Functions quiz",
        "score": 1,
        "totalQuestions": 1,
        "submittedAt": "2026-12-04T09:28:00.000Z"
      }
    ]
  }
}
```

Errors:

| Status | Code | When |
|---|---|---|
| 401 | `UNAUTHENTICATED` | Missing or invalid token |
| 403 | `FORBIDDEN` | Not an admin |

Rules:

- `students` counts student accounts; `courses` and `tests` count non-deleted ones; `attempts` counts every attempt, running and expired included.
- The recent lists hold the latest five enrollments and submissions, newest first, with names only (no emails).
- Overdue attempts are marked expired first.

### E24 Student dashboard

`GET /api/v1/me/dashboard`

| | |
|---|---|
| Access | Student |
| Headers | `Authorization: Bearer <accessToken>` |

Response `200`:

```json
{
  "data": {
    "enrolledCount": 1,
    "completedTests": 1,
    "courses": [
      {
        "id": "6750a1000000000000000010",
        "title": "JavaScript Basics",
        "available": true,
        "progress": { "completed": 1, "total": 2, "percent": 50 }
      }
    ],
    "latestResults": [
      {
        "attemptId": "6750a1000000000000000040",
        "testTitle": "Functions quiz",
        "courseTitle": "JavaScript Basics",
        "status": "submitted",
        "score": 1,
        "totalQuestions": 1,
        "percent": 100,
        "finishedAt": "2026-12-04T09:28:00.000Z"
      }
    ]
  }
}
```

Errors:

| Status | Code | When |
|---|---|---|
| 401 | `UNAUTHENTICATED` | Missing or invalid token |
| 403 | `FORBIDDEN` | Not a student |

Rules: `enrolledCount` counts enrolled, non-deleted courses; `completedTests` counts finished attempts; `courses` holds at most 100 entries, newest enrollment first; `latestResults` holds the latest 5 finished attempts, in the `AttemptRow` format of E29.

## System

### E31 Health check

`GET /api/health`

| | |
|---|---|
| Access | Public |

Response `200` when the database is connected:

```json
{ "data": { "status": "ok" } }
```

Response `503` when it is not:

```json
{ "data": { "status": "unavailable" } }
```

Errors: 429 `RATE_LIMITED` (the shared `/api` limit applies). No version or configuration details are returned.

### Uploaded files

`GET /uploads/courses/<name>.webp` serves course thumbnails, publicly, with long-lived caching (`max-age` one year, `immutable`); file names are random and never reused. Use the `thumbnailUrl` returned by the API. An unknown file gives 404 in the error envelope.

### API reference

Outside production only (`NODE_ENV` other than `production`):

| URL | Content |
|---|---|
| `GET /api/docs` | Interactive reference (the Swagger/OpenAPI UI, rendered by Scalar) |
| `GET /api/openapi.json` | The OpenAPI 3.1 document |

## Implementation status

Checked against the routes registered in `application/server/src` and the contract table in `docs/system-architecture.md`:

| Check | Result |
|---|---|
| Contract endpoints (E01 to E31) | 31 documented, 31 implemented |
| Documented but not implemented | None |
| Implemented but not in the contract | `GET /api/docs` and `GET /api/openapi.json` (API reference, outside production only) and the static `/uploads` route, which the contract lists under "Static" |

Differences from the contract's wording, all minor, where this document follows the code:

- `GET /api/health` is behind the shared `/api` rate limit, so it can answer 429. The contract lists only 200 and 503.
- E27 answers `ATTEMPT_ALREADY_COMPLETED` for an expired attempt, as the contract says. An earlier OpenAPI description said `ATTEMPT_EXPIRED`; it has been corrected.
- `CONFLICT` (409) exists in the shared error codes as a fallback for an unexpected duplicate key. Every duplicate the API can produce is mapped to a specific code, so no endpoint is expected to return it.

The latest run of the API test suite, which calls every endpoint on a running server, is reported in [reports/api-testing/api-test-report.md](../reports/api-testing/api-test-report.md).
