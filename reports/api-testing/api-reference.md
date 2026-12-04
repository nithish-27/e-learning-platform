# API reference

Generated 2026-12-04T17:25:13.173Z by `npm run api:test:report`. Endpoint list and rules from the contract table in `docs/system-architecture.md`; request schemas and documented responses from the OpenAPI document (`docs/api/openapi.json`, built from the same Zod schemas the routes validate with); every example below is a real request and response recorded while the API tests ran against the running server. Tokens, cookies and passwords are replaced with placeholders.

All paths except `/api/health` are under `/api/v1`. Success bodies are `{ data }` or `{ data, meta }`; errors are `{ error: { code, message, details } }`.

## Inventory

| ID | Method | Path | Module | Access | Documented | In OpenAPI | Implemented | Tested |
|---|---|---|---|---|---|---|---|---|
| E01 | POST | `/api/v1/auth/register` | Auth | Public | yes | yes | yes | yes |
| E02 | POST | `/api/v1/auth/login` | Auth | Public | yes | yes | yes | yes |
| E03 | POST | `/api/v1/auth/refresh` | Auth | Public | yes | yes | yes | yes |
| E04 | POST | `/api/v1/auth/logout` | Auth | Public | yes | yes | yes | yes |
| E05 | GET | `/api/v1/auth/me` | Auth | Any logged-in user | yes | yes | yes | yes |
| E06 | GET | `/api/v1/admin/courses` | Courses | Admin | yes | yes | yes | yes |
| E07 | POST | `/api/v1/admin/courses` | Courses | Admin | yes | yes | yes | yes |
| E08 | GET | `/api/v1/admin/courses/:id` | Courses | Admin | yes | yes | yes | yes |
| E09 | PATCH | `/api/v1/admin/courses/:id` | Courses | Admin | yes | yes | yes | yes |
| E10 | DELETE | `/api/v1/admin/courses/:id` | Courses | Admin | yes | yes | yes | yes |
| E11 | PUT | `/api/v1/admin/courses/:id/thumbnail` | Courses | Admin | yes | yes | yes | yes |
| E12 | GET | `/api/v1/admin/courses/:id/students` | Courses | Admin | yes | yes | yes | yes |
| E13 | GET | `/api/v1/admin/tests` | Tests | Admin | yes | yes | yes | yes |
| E14 | POST | `/api/v1/admin/tests` | Tests | Admin | yes | yes | yes | yes |
| E15 | GET | `/api/v1/admin/tests/:id` | Tests | Admin | yes | yes | yes | yes |
| E16 | PATCH | `/api/v1/admin/tests/:id` | Tests | Admin | yes | yes | yes | yes |
| E17 | DELETE | `/api/v1/admin/tests/:id` | Tests | Admin | yes | yes | yes | yes |
| E18 | PUT | `/api/v1/admin/tests/:id/questions` | Tests | Admin | yes | yes | yes | yes |
| E19 | GET | `/api/v1/admin/stats` | Dashboard | Admin | yes | yes | yes | yes |
| E20 | GET | `/api/v1/courses` | Courses | Student | yes | yes | yes | yes |
| E21 | GET | `/api/v1/courses/:id` | Courses | Student | yes | yes | yes | yes |
| E22 | POST | `/api/v1/courses/:id/enrollments` | Enrollments | Student | yes | yes | yes | yes |
| E23 | GET | `/api/v1/me/courses` | Enrollments | Student | yes | yes | yes | yes |
| E24 | GET | `/api/v1/me/dashboard` | Dashboard | Student | yes | yes | yes | yes |
| E25 | GET | `/api/v1/me/tests` | Attempts | Student | yes | yes | yes | yes |
| E26 | GET | `/api/v1/tests/:id` | Attempts | Student | yes | yes | yes | yes |
| E27 | POST | `/api/v1/tests/:id/attempts` | Attempts | Student | yes | yes | yes | yes |
| E28 | POST | `/api/v1/attempts/:id/submit` | Attempts | Student | yes | yes | yes | yes |
| E29 | GET | `/api/v1/me/attempts` | Attempts | Student | yes | yes | yes | yes |
| E30 | GET | `/api/v1/me/attempts/:id` | Attempts | Student | yes | yes | yes | yes |
| E31 | GET | `/api/health` | System | Public | yes | yes | yes | yes |

Routes the server has that are not in the contract:

- `GET /api/openapi.json` (development only (not served in production))

## Auth

### E01 POST /api/v1/auth/register

Create student. Always creates a student. `409 EMAIL_TAKEN` when the email exists.

| | |
|---|---|
| Module | Auth |
| Access | Public |
| Authentication | none |
| Headers | `Content-Type: application/json` |
| Parameters | none |
| Input (contract) | name, email, password |
| Success (contract) | 201 User |
| Validation (contract) | lengths, email |
| Documented responses | 201, 400, 409, 413, 429, 500 |
| Responses seen in tests | 201, 400, 409, 413, 429 |

Request body schema (`application/json`):

```json
{
  "type": "object",
  "properties": {
    "name": {
      "type": "string",
      "minLength": 2,
      "maxLength": 80
    },
    "email": {
      "type": "string",
      "maxLength": 254
    },
    "password": {
      "type": "string",
      "minLength": 8,
      "maxLength": 128
    }
  },
  "required": [
    "name",
    "email",
    "password"
  ],
  "additionalProperties": false
}
```

**Success example**

Recorded from test "E01 POST /auth/register > [success] creates a student and never returns the password or hash":

```http
POST /api/v1/auth/register
```

Request body:

```json
{
  "name": "  Asha Rao ",
  "email": "Asha.Rao@API-Test.example",
  "password": "<password>"
}
```

Response 201:

```json
{
  "data": {
    "id": "6b12f7758bd04bf730ecaa13",
    "name": "Asha Rao",
    "email": "asha.rao@api-test.example",
    "role": "student"
  }
}
```

**Error example**

Recorded from test "E01 POST /auth/register > [duplicate] refuses an email that exists in any letter case":

```http
POST /api/v1/auth/register
```

Request body:

```json
{
  "name": "Copy",
  "email": "STUDENT-MX997XXL1@API-TEST.EXAMPLE",
  "password": "<password>"
}
```

Response 409:

```json
{
  "error": {
    "code": "EMAIL_TAKEN",
    "message": "An account with this email exists.",
    "details": [
      {
        "path": "email",
        "message": "An account with this email exists."
      }
    ]
  }
}
```

Errors returned during testing:

| Status | Code | Message |
|---|---|---|
| 400 | `VALIDATION_ERROR` | Check the highlighted fields. |
| 409 | `EMAIL_TAKEN` | An account with this email exists. |
| 413 | `PAYLOAD_TOO_LARGE` | The request is too large. |
| 429 | `RATE_LIMITED` | Too many requests. Try again later. |

### E02 POST /api/v1/auth/login

Open session. Sets the `refreshToken` cookie. One generic 401 for any wrong email or password.

| | |
|---|---|
| Module | Auth |
| Access | Public |
| Authentication | none |
| Headers | `Content-Type: application/json` |
| Parameters | none |
| Input (contract) | email, password |
| Success (contract) | 200 Session + cookie |
| Validation (contract) | required |
| Documented responses | 200, 400, 401, 413, 429, 500 |
| Responses seen in tests | 200, 400, 401, 429 |

Request body schema (`application/json`):

```json
{
  "type": "object",
  "properties": {
    "email": {
      "type": "string",
      "maxLength": 254
    },
    "password": {
      "type": "string",
      "minLength": 1,
      "maxLength": 128
    }
  },
  "required": [
    "email",
    "password"
  ],
  "additionalProperties": false
}
```

**Success example**

Recorded from test "E02 POST /auth/login > [success] returns an access token, the user and a locked-down refresh cookie":

```http
POST /api/v1/auth/login
```

Request body:

```json
{
  "email": "admin@api-test.example",
  "password": "<password>"
}
```

Response 200:

```json
{
  "data": {
    "accessToken": "<accessToken>",
    "user": {
      "id": "6b12f7750c48809f2206d34e",
      "name": "Administrator",
      "email": "admin@api-test.example",
      "role": "admin"
    }
  }
}
```

**Error example**

Recorded from test "E02 POST /auth/login > [validation] needs an email and a password":

```http
POST /api/v1/auth/login
```

Request body:

```json
{
  "email": "admin@api-test.example"
}
```

Response 400:

```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Check the highlighted fields.",
    "details": [
      {
        "path": "password",
        "message": "Invalid input: expected string, received undefined"
      }
    ]
  }
}
```

Errors returned during testing:

| Status | Code | Message |
|---|---|---|
| 400 | `INVALID_JSON` | The request body is not valid JSON. |
| 400 | `VALIDATION_ERROR` | Check the highlighted fields. |
| 401 | `INVALID_CREDENTIALS` | Email or password is incorrect. |
| 429 | `RATE_LIMITED` | Too many requests. Try again later. |

### E03 POST /api/v1/auth/refresh

Rotate and restore. Needs an allowed `Origin`. Reusing a rotated token revokes the whole session family.

| | |
|---|---|
| Module | Auth |
| Access | Public |
| Authentication | Cookie |
| Headers | `Cookie: refreshToken=<token>` (set by login), `Origin: <APP_ORIGIN>`, `Content-Type: application/json` |
| Parameters | none |
| Input (contract) | none |
| Success (contract) | 200 Session + cookie |
| Validation (contract) | Origin |
| Documented responses | 200, 401, 403, 429, 500 |
| Responses seen in tests | 200, 401, 403, 429 |

**Success example**

Recorded from test "E03 POST /auth/refresh > [success] rotates the cookie and returns a new session; reusing the old one revokes the family":

```http
POST /api/v1/auth/refresh
```

Response 200:

```json
{
  "data": {
    "accessToken": "<accessToken>",
    "user": {
      "id": "6b12f7750c48809f2206d34e",
      "name": "Administrator",
      "email": "admin@api-test.example",
      "role": "admin"
    }
  }
}
```

**Error example**

Recorded from test "Rate limits > [security] E03 refresh allows 60 requests, then answers 429":

```http
POST /api/v1/auth/refresh
```

Response 429:

```json
{
  "error": {
    "code": "RATE_LIMITED",
    "message": "Too many requests. Try again later.",
    "details": []
  }
}
```

Errors returned during testing:

| Status | Code | Message |
|---|---|---|
| 401 | `UNAUTHENTICATED` | Please log in again. |
| 403 | `ORIGIN_NOT_ALLOWED` | This request origin is not allowed. |
| 429 | `RATE_LIMITED` | Too many requests. Try again later. |

### E04 POST /api/v1/auth/logout

End session. Revokes the session and clears the cookie. Needs an allowed `Origin`.

| | |
|---|---|
| Module | Auth |
| Access | Public |
| Authentication | Cookie |
| Headers | `Cookie: refreshToken=<token>` (set by login), `Origin: <APP_ORIGIN>`, `Content-Type: application/json` |
| Parameters | none |
| Input (contract) | none |
| Success (contract) | 204 |
| Validation (contract) | Origin |
| Documented responses | 204, 403, 429, 500 |
| Responses seen in tests | 204, 403 |

**Success example**

Recorded from test "E04 POST /auth/logout > [success] answers 204, clears the cookie and ends the refresh session":

```http
POST /api/v1/auth/logout
```

Response 204:

```json
(empty body)
```

**Error example**

_No recorded example._

Errors returned during testing:

| Status | Code | Message |
|---|---|---|
| 403 | `ORIGIN_NOT_ALLOWED` | This request origin is not allowed. |

### E05 GET /api/v1/auth/me

Current user.

| | |
|---|---|
| Module | Auth |
| Access | Any logged-in user |
| Authentication | Bearer |
| Headers | `Authorization: Bearer <access token>` |
| Parameters | none |
| Input (contract) | none |
| Success (contract) | 200 User |
| Validation (contract) | none |
| Documented responses | 200, 401, 429, 500 |
| Responses seen in tests | 200, 401 |

**Success example**

Recorded from test "E05 GET /auth/me > [success] returns the logged-in user for both roles":

```http
GET /api/v1/auth/me
```

Response 200:

```json
{
  "data": {
    "id": "6b12f7750c48809f2206d34e",
    "name": "Administrator",
    "email": "admin@api-test.example",
    "role": "admin"
  }
}
```

**Error example**

_No recorded example._

Errors returned during testing:

| Status | Code | Message |
|---|---|---|
| 401 | `UNAUTHENTICATED` | Please log in again. |

## Courses

### E06 GET /api/v1/admin/courses

List courses. Non-deleted courses, newest first.

| | |
|---|---|
| Module | Courses |
| Access | Admin |
| Authentication | Bearer |
| Headers | `Authorization: Bearer <access token>` |
| Parameters | `page` (query), `pageSize` (query) |
| Input (contract) | page, pageSize |
| Success (contract) | 200 AdminCourse[] |
| Validation (contract) | pagination |
| Documented responses | 200, 400, 401, 403, 429, 500 |
| Responses seen in tests | 200, 400, 401, 403 |

**Success example**

Recorded from test "E06 GET /admin/courses > [success] lists courses, newest first, with enrolled counts and page meta":

```http
GET /api/v1/admin/courses?pageSize=2
```

Response 200:

```json
{
  "data": [
    {
      "id": "6b12f770839003beb4600c47",
      "title": "Newer course",
      "description": "A course created by the API tests.",
      "status": "enabled",
      "thumbnailUrl": null,
      "enrolledCount": 1,
      "createdAt": "2026-12-04T17:25:04.442Z",
      "updatedAt": "2026-12-04T17:25:04.442Z"
    },
    {
      "id": "6b12f770839003beb4600c46",
      "title": "Older course",
      "description": "A course created by the API tests.",
      "status": "enabled",
      "thumbnailUrl": null,
      "enrolledCount": 0,
      "createdAt": "2026-12-04T17:25:04.435Z",
      "updatedAt": "2026-12-04T17:25:04.435Z"
    }
  ],
  "meta": {
    "page": 1,
    "pageSize": 2,
    "total": 2
  }
}
```

**Error example**

Recorded from test "Shared behaviour > [edge] list endpoints reject page 0 and a page size over the maximum":

```http
GET /api/v1/admin/courses?page=0
```

Response 400:

```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Check the highlighted fields.",
    "details": [
      {
        "path": "page",
        "message": "Too small: expected number to be >=1"
      }
    ]
  }
}
```

Errors returned during testing:

| Status | Code | Message |
|---|---|---|
| 400 | `VALIDATION_ERROR` | Check the highlighted fields. |
| 401 | `UNAUTHENTICATED` | Please log in again. |
| 403 | `FORBIDDEN` | You do not have access to this action. |

### E07 POST /api/v1/admin/courses

Create.

| | |
|---|---|
| Module | Courses |
| Access | Admin |
| Authentication | Bearer |
| Headers | `Authorization: Bearer <access token>`, `Content-Type: application/json` |
| Parameters | none |
| Input (contract) | title, description, status |
| Success (contract) | 201 AdminCourse |
| Validation (contract) | lengths, enum |
| Documented responses | 201, 400, 401, 403, 413, 429, 500 |
| Responses seen in tests | 201, 400, 401, 403 |

Request body schema (`application/json`):

```json
{
  "type": "object",
  "properties": {
    "title": {
      "type": "string",
      "minLength": 3,
      "maxLength": 120
    },
    "description": {
      "type": "string",
      "minLength": 1,
      "maxLength": 5000
    },
    "status": {
      "default": "disabled",
      "type": "string",
      "enum": [
        "enabled",
        "disabled"
      ]
    }
  },
  "required": [
    "title",
    "description"
  ],
  "additionalProperties": false
}
```

**Success example**

Recorded from test "E07 POST /admin/courses > [success] creates a course, disabled by default, with trimmed text":

```http
POST /api/v1/admin/courses
```

Request body:

```json
{
  "title": "  Node.js APIs  ",
  "description": " REST with Express. "
}
```

Response 201:

```json
{
  "data": {
    "id": "6b12f770839003beb4600c49",
    "title": "Node.js APIs",
    "description": "REST with Express.",
    "status": "disabled",
    "thumbnailUrl": null,
    "enrolledCount": 0,
    "createdAt": "2026-12-04T17:25:04.473Z",
    "updatedAt": "2026-12-04T17:25:04.473Z"
  }
}
```

**Error example**

Recorded from test "E07 POST /admin/courses > [validation] reports missing title and description":

```http
POST /api/v1/admin/courses
```

Request body:

```json
{}
```

Response 400:

```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Check the highlighted fields.",
    "details": [
      {
        "path": "title",
        "message": "Title is required."
      },
      {
        "path": "description",
        "message": "Description is required."
      }
    ]
  }
}
```

Errors returned during testing:

| Status | Code | Message |
|---|---|---|
| 400 | `VALIDATION_ERROR` | Check the highlighted fields. |
| 401 | `UNAUTHENTICATED` | Please log in again. |
| 403 | `FORBIDDEN` | You do not have access to this action. |

### E08 GET /api/v1/admin/courses/:id

View one.

| | |
|---|---|
| Module | Courses |
| Access | Admin |
| Authentication | Bearer |
| Headers | `Authorization: Bearer <access token>` |
| Parameters | `id` (path, required) |
| Input (contract) | id |
| Success (contract) | 200 AdminCourse |
| Validation (contract) | id |
| Documented responses | 200, 400, 401, 403, 404, 429, 500 |
| Responses seen in tests | 200, 400, 401, 403, 404 |

**Success example**

Recorded from test "E08 GET /admin/courses/:id > [success] returns one course, disabled ones included":

```http
GET /api/v1/admin/courses/6b12f770839003beb4600c4c
```

Response 200:

```json
{
  "data": {
    "id": "6b12f770839003beb4600c4c",
    "title": "Course mx997trn6",
    "description": "A course created by the API tests.",
    "status": "disabled",
    "thumbnailUrl": null,
    "enrolledCount": 0,
    "createdAt": "2026-12-04T17:25:04.501Z",
    "updatedAt": "2026-12-04T17:25:04.501Z"
  }
}
```

**Error example**

Recorded from test "E08 GET /admin/courses/:id > [not-found] answers 404 for an unknown id and 400 for a malformed one":

```http
GET /api/v1/admin/courses/0123456789abcdef01234567
```

Response 404:

```json
{
  "error": {
    "code": "NOT_FOUND",
    "message": "We could not find that item.",
    "details": []
  }
}
```

Errors returned during testing:

| Status | Code | Message |
|---|---|---|
| 400 | `VALIDATION_ERROR` | Check the highlighted fields. |
| 401 | `UNAUTHENTICATED` | Please log in again. |
| 403 | `FORBIDDEN` | You do not have access to this action. |
| 404 | `NOT_FOUND` | We could not find that item. |

### E09 PATCH /api/v1/admin/courses/:id

Edit, enable, disable.

| | |
|---|---|
| Module | Courses |
| Access | Admin |
| Authentication | Bearer |
| Headers | `Authorization: Bearer <access token>`, `Content-Type: application/json` |
| Parameters | `id` (path, required) |
| Input (contract) | partial fields |
| Success (contract) | 200 AdminCourse |
| Validation (contract) | at least one |
| Documented responses | 200, 400, 401, 403, 404, 413, 429, 500 |
| Responses seen in tests | 200, 400, 401, 403, 404 |

Request body schema (`application/json`):

```json
{
  "type": "object",
  "properties": {
    "title": {
      "type": "string",
      "minLength": 3,
      "maxLength": 120
    },
    "description": {
      "type": "string",
      "minLength": 1,
      "maxLength": 5000
    },
    "status": {
      "type": "string",
      "enum": [
        "enabled",
        "disabled"
      ]
    }
  },
  "additionalProperties": false
}
```

**Success example**

Recorded from test "E09 PATCH /admin/courses/:id > [success] edits fields and enables or disables the course":

```http
PATCH /api/v1/admin/courses/6b12f770839003beb4600c4d
```

Request body:

```json
{
  "title": "Renamed course",
  "status": "enabled"
}
```

Response 200:

```json
{
  "data": {
    "id": "6b12f770839003beb4600c4d",
    "title": "Renamed course",
    "description": "A course created by the API tests.",
    "status": "enabled",
    "thumbnailUrl": null,
    "enrolledCount": 0,
    "createdAt": "2026-12-04T17:25:04.519Z",
    "updatedAt": "2026-12-04T17:25:04.524Z"
  }
}
```

**Error example**

Recorded from test "E09 PATCH /admin/courses/:id > [validation] needs at least one field and valid values":

```http
PATCH /api/v1/admin/courses/6b12f770839003beb4600c4e
```

Request body:

```json
{}
```

Response 400:

```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Check the highlighted fields.",
    "details": [
      {
        "path": "",
        "message": "Send at least one field."
      }
    ]
  }
}
```

Errors returned during testing:

| Status | Code | Message |
|---|---|---|
| 400 | `VALIDATION_ERROR` | Check the highlighted fields. |
| 401 | `UNAUTHENTICATED` | Please log in again. |
| 403 | `FORBIDDEN` | You do not have access to this action. |
| 404 | `NOT_FOUND` | We could not find that item. |

### E10 DELETE /api/v1/admin/courses/:id

Soft delete. History and running attempts are kept.

| | |
|---|---|
| Module | Courses |
| Access | Admin |
| Authentication | Bearer |
| Headers | `Authorization: Bearer <access token>` |
| Parameters | `id` (path, required) |
| Input (contract) | id |
| Success (contract) | 204 |
| Validation (contract) | id |
| Documented responses | 204, 400, 401, 403, 404, 429, 500 |
| Responses seen in tests | 204, 400, 401, 403, 404 |

**Success example**

Recorded from test "E10 DELETE /admin/courses/:id > [success] soft deletes: the course leaves the admin list and the catalogue":

```http
DELETE /api/v1/admin/courses/6b12f770839003beb4600c50
```

Response 204:

```json
(empty body)
```

**Error example**

Recorded from test "E10 DELETE /admin/courses/:id > [not-found] a second delete answers 404":

```http
DELETE /api/v1/admin/courses/6b12f770839003beb4600c52
```

Response 404:

```json
{
  "error": {
    "code": "NOT_FOUND",
    "message": "We could not find that item.",
    "details": []
  }
}
```

Errors returned during testing:

| Status | Code | Message |
|---|---|---|
| 400 | `VALIDATION_ERROR` | Check the highlighted fields. |
| 401 | `UNAUTHENTICATED` | Please log in again. |
| 403 | `FORBIDDEN` | You do not have access to this action. |
| 404 | `NOT_FOUND` | We could not find that item. |

### E11 PUT /api/v1/admin/courses/:id/thumbnail

Upload image. Re-encoded to an 800 × 450 WebP. The old file is removed.

| | |
|---|---|
| Module | Courses |
| Access | Admin |
| Authentication | Bearer |
| Headers | `Authorization: Bearer <access token>`, `Content-Type: multipart/form-data` |
| Parameters | `id` (path, required) |
| Input (contract) | multipart `thumbnail` |
| Success (contract) | 200 AdminCourse |
| Validation (contract) | type, 2 MB |
| Documented responses | 200, 400, 401, 403, 404, 413, 429, 500 |
| Responses seen in tests | 200, 400, 401, 403, 404, 413 |

Request body schema (`multipart/form-data`):

```json
{
  "type": "object",
  "properties": {
    "thumbnail": {
      "type": "string",
      "format": "binary",
      "description": "JPEG, PNG or WebP, at most 2 MB"
    }
  },
  "required": [
    "thumbnail"
  ]
}
```

**Success example**

Recorded from test "E11 PUT /admin/courses/:id/thumbnail > [success] stores the image as an 800 x 450 WebP served under /uploads":

```http
PUT /api/v1/admin/courses/6b12f770839003beb4600c53/thumbnail
```

Request body:

```json
<multipart/form-data: thumbnail>
```

Response 200:

```json
{
  "data": {
    "id": "6b12f770839003beb4600c53",
    "title": "Course mx997tve12",
    "description": "A course created by the API tests.",
    "status": "enabled",
    "thumbnailUrl": "/uploads/courses/1171acd95d9b3aa8.webp",
    "enrolledCount": 0,
    "createdAt": "2026-12-04T17:25:04.636Z",
    "updatedAt": "2026-12-04T17:25:04.683Z"
  }
}
```

**Error example**

Recorded from test "E11 PUT /admin/courses/:id/thumbnail > [validation] rejects a file that is not an image, whatever its declared type":

```http
PUT /api/v1/admin/courses/6b12f770839003beb4600c55/thumbnail
```

Request body:

```json
<multipart/form-data: thumbnail>
```

Response 400:

```json
{
  "error": {
    "code": "INVALID_FILE",
    "message": "Use a JPEG, PNG or WebP image up to 2 MB.",
    "details": []
  }
}
```

Errors returned during testing:

| Status | Code | Message |
|---|---|---|
| 400 | `INVALID_FILE` | Use a JPEG, PNG or WebP image up to 2 MB. |
| 401 | `UNAUTHENTICATED` | Please log in again. |
| 403 | `FORBIDDEN` | You do not have access to this action. |
| 404 | `NOT_FOUND` | We could not find that item. |
| 413 | `PAYLOAD_TOO_LARGE` | The image is larger than 2 MB. |

### E12 GET /api/v1/admin/courses/:id/students

Roster.

| | |
|---|---|
| Module | Courses |
| Access | Admin |
| Authentication | Bearer |
| Headers | `Authorization: Bearer <access token>` |
| Parameters | `id` (path, required), `page` (query), `pageSize` (query) |
| Input (contract) | id, page |
| Success (contract) | 200 Student[] |
| Validation (contract) | id, pagination |
| Documented responses | 200, 400, 401, 403, 404, 429, 500 |
| Responses seen in tests | 200, 400, 401, 403, 404 |

**Success example**

Recorded from test "E12 GET /admin/courses/:id/students > [success] lists enrolled students with their enrollment date":

```http
GET /api/v1/admin/courses/6b12f770839003beb4600c58/students
```

Response 200:

```json
{
  "data": [
    {
      "studentId": "6b12f770839003beb4600c44",
      "name": "Roster Student",
      "email": "student-mx997tnq1@api-test.example",
      "enrolledAt": "2026-12-04T17:25:04.910Z"
    }
  ],
  "meta": {
    "page": 1,
    "pageSize": 20,
    "total": 1
  }
}
```

**Error example**

Recorded from test "E12 GET /admin/courses/:id/students > [not-found] answers 404 for an unknown course":

```http
GET /api/v1/admin/courses/0123456789abcdef01234567/students
```

Response 404:

```json
{
  "error": {
    "code": "NOT_FOUND",
    "message": "We could not find that item.",
    "details": []
  }
}
```

Errors returned during testing:

| Status | Code | Message |
|---|---|---|
| 400 | `VALIDATION_ERROR` | Check the highlighted fields. |
| 401 | `UNAUTHENTICATED` | Please log in again. |
| 403 | `FORBIDDEN` | You do not have access to this action. |
| 404 | `NOT_FOUND` | We could not find that item. |

### E20 GET /api/v1/courses

Catalogue. Enabled, non-deleted courses.

| | |
|---|---|
| Module | Courses |
| Access | Student |
| Authentication | Bearer |
| Headers | `Authorization: Bearer <access token>` |
| Parameters | `page` (query), `pageSize` (query) |
| Input (contract) | page |
| Success (contract) | 200 CourseCard[] |
| Validation (contract) | pagination |
| Documented responses | 200, 400, 401, 403, 429, 500 |
| Responses seen in tests | 200, 400, 401, 403 |

**Success example**

Recorded from test "E20 GET /courses > [success] lists enabled courses only, marking the ones the student joined":

```http
GET /api/v1/courses?pageSize=100
```

Response 200:

```json
{
  "data": [
    {
      "id": "6b12f772a27285feea0150f4",
      "title": "Joined course",
      "description": "A course created by the API tests.",
      "thumbnailUrl": null,
      "enrolled": true
    },
    {
      "id": "6b12f772a27285feea0150f3",
      "title": "Open course",
      "description": "A course created by the API tests.",
      "thumbnailUrl": null,
      "enrolled": false
    }
  ],
  "meta": {
    "page": 1,
    "pageSize": 100,
    "total": 2
  }
}
```

**Error example**

Recorded from test "E20 GET /courses > [edge] paginates with page and pageSize":

```http
GET /api/v1/courses?pageSize=0
```

Response 400:

```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Check the highlighted fields.",
    "details": [
      {
        "path": "pageSize",
        "message": "Too small: expected number to be >=1"
      }
    ]
  }
}
```

Errors returned during testing:

| Status | Code | Message |
|---|---|---|
| 400 | `VALIDATION_ERROR` | Check the highlighted fields. |
| 401 | `UNAUTHENTICATED` | Please log in again. |
| 403 | `FORBIDDEN` | You do not have access to this action. |

### E21 GET /api/v1/courses/:id

Details. A disabled course is visible only to enrolled students. Progress only when enrolled.

| | |
|---|---|
| Module | Courses |
| Access | Student |
| Authentication | Bearer |
| Headers | `Authorization: Bearer <access token>` |
| Parameters | `id` (path, required) |
| Input (contract) | id |
| Success (contract) | 200 CourseDetail |
| Validation (contract) | id |
| Documented responses | 200, 400, 401, 403, 404, 429, 500 |
| Responses seen in tests | 200, 400, 401, 403, 404 |

**Success example**

Recorded from test "E21 GET /courses/:id > [success] shows an enabled course; progress appears once enrolled":

```http
GET /api/v1/courses/6b12f772a27285feea0150f7
```

Response 200:

```json
{
  "data": {
    "id": "6b12f772a27285feea0150f7",
    "title": "Course mx997v5z5",
    "description": "A course created by the API tests.",
    "thumbnailUrl": null,
    "available": true,
    "enrolled": false,
    "progress": null
  }
}
```

**Error example**

Recorded from test "E21 GET /courses/:id > [business] a disabled course is hidden from new students but stays visible to enrolled ones":

```http
GET /api/v1/courses/6b12f772a27285feea015112
```

Response 404:

```json
{
  "error": {
    "code": "NOT_FOUND",
    "message": "We could not find that item.",
    "details": []
  }
}
```

Errors returned during testing:

| Status | Code | Message |
|---|---|---|
| 400 | `VALIDATION_ERROR` | Check the highlighted fields. |
| 401 | `UNAUTHENTICATED` | Please log in again. |
| 403 | `FORBIDDEN` | You do not have access to this action. |
| 404 | `NOT_FOUND` | We could not find that item. |

## Tests

### E13 GET /api/v1/admin/tests

List tests.

| | |
|---|---|
| Module | Tests |
| Access | Admin |
| Authentication | Bearer |
| Headers | `Authorization: Bearer <access token>` |
| Parameters | `courseId` (query), `page` (query), `pageSize` (query) |
| Input (contract) | courseId, page |
| Success (contract) | 200 TestRow[] |
| Validation (contract) | id, pagination |
| Documented responses | 200, 400, 401, 403, 429, 500 |
| Responses seen in tests | 200, 400, 401, 403 |

**Success example**

Recorded from test "E13 GET /admin/tests > [success] lists tests with course, counts and status, without the questions":

```http
GET /api/v1/admin/tests?courseId=6b12f773899657fff61e3f94
```

Response 200:

```json
{
  "data": [
    {
      "id": "6b12f774899657fff61e3f95",
      "courseId": "6b12f773899657fff61e3f94",
      "courseTitle": "Authoring course",
      "courseStatus": "enabled",
      "courseDeleted": false,
      "title": "Listed test",
      "durationMinutes": 10,
      "status": "active",
      "hasAttempts": false,
      "questionCount": 3,
      "isComplete": true
    }
  ],
  "meta": {
    "page": 1,
    "pageSize": 20,
    "total": 1
  }
}
```

**Error example**

Recorded from test "E13 GET /admin/tests > [validation] rejects a malformed course filter":

```http
GET /api/v1/admin/tests?courseId=abc
```

Response 400:

```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Check the highlighted fields.",
    "details": [
      {
        "path": "courseId",
        "message": "Invalid id."
      }
    ]
  }
}
```

Errors returned during testing:

| Status | Code | Message |
|---|---|---|
| 400 | `VALIDATION_ERROR` | Check the highlighted fields. |
| 401 | `UNAUTHENTICATED` | Please log in again. |
| 403 | `FORBIDDEN` | You do not have access to this action. |

### E14 POST /api/v1/admin/tests

Create. Created inactive with no questions.

| | |
|---|---|
| Module | Tests |
| Access | Admin |
| Authentication | Bearer |
| Headers | `Authorization: Bearer <access token>`, `Content-Type: application/json` |
| Parameters | none |
| Input (contract) | courseId, title, durationMinutes |
| Success (contract) | 201 AdminTest |
| Validation (contract) | ranges |
| Documented responses | 201, 400, 401, 403, 404, 413, 429, 500 |
| Responses seen in tests | 201, 400, 401, 403, 404 |

Request body schema (`application/json`):

```json
{
  "type": "object",
  "properties": {
    "courseId": {
      "type": "string",
      "minLength": 1
    },
    "title": {
      "type": "string",
      "minLength": 3,
      "maxLength": 120
    },
    "durationMinutes": {
      "type": "integer",
      "minimum": 1,
      "maximum": 300
    }
  },
  "required": [
    "courseId",
    "title",
    "durationMinutes"
  ],
  "additionalProperties": false
}
```

**Success example**

Recorded from test "E14 POST /admin/tests > [success] creates an inactive, empty test":

```http
POST /api/v1/admin/tests
```

Request body:

```json
{
  "courseId": "6b12f773899657fff61e3f94",
  "title": "Closures",
  "durationMinutes": 20
}
```

Response 201:

```json
{
  "data": {
    "id": "6b12f774899657fff61e3fc8",
    "courseId": "6b12f773899657fff61e3f94",
    "courseTitle": "Authoring course",
    "courseStatus": "enabled",
    "courseDeleted": false,
    "title": "Closures",
    "durationMinutes": 20,
    "status": "inactive",
    "hasAttempts": false,
    "questionCount": 0,
    "isComplete": false,
    "questions": []
  }
}
```

**Error example**

Recorded from test "E14 POST /admin/tests > [validation] needs a course, a title and a whole duration from 1 to 300":

```http
POST /api/v1/admin/tests
```

Request body:

```json
{}
```

Response 400:

```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Check the highlighted fields.",
    "details": [
      {
        "path": "courseId",
        "message": "Choose a course."
      },
      {
        "path": "title",
        "message": "Title is required."
      },
      {
        "path": "durationMinutes",
        "message": "Duration must be a whole number from 1 to 300."
      }
    ]
  }
}
```

Errors returned during testing:

| Status | Code | Message |
|---|---|---|
| 400 | `VALIDATION_ERROR` | Check the highlighted fields. |
| 401 | `UNAUTHENTICATED` | Please log in again. |
| 403 | `FORBIDDEN` | You do not have access to this action. |
| 404 | `NOT_FOUND` | We could not find that item. |

### E15 GET /api/v1/admin/tests/:id

View with answers.

| | |
|---|---|
| Module | Tests |
| Access | Admin |
| Authentication | Bearer |
| Headers | `Authorization: Bearer <access token>` |
| Parameters | `id` (path, required) |
| Input (contract) | id |
| Success (contract) | 200 AdminTest |
| Validation (contract) | id |
| Documented responses | 200, 400, 401, 403, 404, 429, 500 |
| Responses seen in tests | 200, 400, 401, 403, 404 |

**Success example**

Recorded from test "E15 GET /admin/tests/:id > [success] returns the test with questions and the correct answers":

```http
GET /api/v1/admin/tests/6b12f774899657fff61e3fcc
```

Response 200:

```json
{
  "data": {
    "id": "6b12f774899657fff61e3fcc",
    "courseId": "6b12f773899657fff61e3f94",
    "courseTitle": "Authoring course",
    "courseStatus": "enabled",
    "courseDeleted": false,
    "title": "Test mx997wl86",
    "durationMinutes": 10,
    "status": "active",
    "hasAttempts": false,
    "questionCount": 3,
    "isComplete": true,
    "questions": [
      {
        "id": "6b12f774899657fff61e3fcd",
        "text": "Question 1",
        "options": [
          {
            "id": "6b12f774899657fff61e3fce",
            "text": "Option 1.0",
            "isCorrect": true
          },
          {
            "id": "6b12f774899657fff61e3fcf",
            "text": "Option 1.1",
            "isCorrect": false
          },
          {
            "id": "6b12f774899657fff61e3fd0",
            "text": "Option 1.2",
            "isCorrect": false
          }
        ]
      },
      {
        "id": "6b12f774899657fff61e3fd1",
        "text": "Question 2",
        "options": [
          {
            "id": "6b12f774899657fff61e3fd2",
            "text": "Option 2.0",
            "isCorrect": false
          },
          {
            "id": "6b12f774899657fff61e3fd3",
            "text": "Option 2.1",
            "isCorrect": true
          },
          {
            "id": "6b12f774899657fff61e3fd4",
            "text": "Option 2.2",
            "isCorrect": false
          }
        ]
      },
      {
        "id": "6b12f774899657fff61e3fd5",
        "text": "Question 3",
        "options": [
          {
            "id": "6b12f774899657fff61e3fd6",
            "text": "Option 3.0",
            "isCorrect": false
          },
          {
            "id": "6b12f774899657fff61e3fd7",
            "text": "Option 3.1",
            "isCorrect": false
          },
          {
            "id": "6b12f774899657fff61e3fd8",
            "text": "Option 3.2",
            "isCorrect": true
          }
        ]
      }
    ]
  }
}
```

**Error example**

Recorded from test "E15 GET /admin/tests/:id > [not-found] answers 404 for unknown and deleted tests and 400 for a bad id":

```http
GET /api/v1/admin/tests/0123456789abcdef01234567
```

Response 404:

```json
{
  "error": {
    "code": "NOT_FOUND",
    "message": "We could not find that item.",
    "details": []
  }
}
```

Errors returned during testing:

| Status | Code | Message |
|---|---|---|
| 400 | `VALIDATION_ERROR` | Check the highlighted fields. |
| 401 | `UNAUTHENTICATED` | Please log in again. |
| 403 | `FORBIDDEN` | You do not have access to this action. |
| 404 | `NOT_FOUND` | We could not find that item. |

### E16 PATCH /api/v1/admin/tests/:id

Edit, activate. `409 TEST_LOCKED` when changing the duration after attempts; `409 TEST_INCOMPLETE` when activating a test without questions.

| | |
|---|---|
| Module | Tests |
| Access | Admin |
| Authentication | Bearer |
| Headers | `Authorization: Bearer <access token>`, `Content-Type: application/json` |
| Parameters | `id` (path, required) |
| Input (contract) | title, durationMinutes, status |
| Success (contract) | 200 AdminTest |
| Validation (contract) | at least one |
| Documented responses | 200, 400, 401, 403, 404, 409, 413, 429, 500 |
| Responses seen in tests | 200, 400, 401, 403, 404, 409 |

Request body schema (`application/json`):

```json
{
  "type": "object",
  "properties": {
    "title": {
      "type": "string",
      "minLength": 3,
      "maxLength": 120
    },
    "durationMinutes": {
      "type": "integer",
      "minimum": 1,
      "maximum": 300
    },
    "status": {
      "type": "string",
      "enum": [
        "active",
        "inactive"
      ]
    }
  },
  "additionalProperties": false
}
```

**Success example**

Recorded from test "E16 PATCH /admin/tests/:id > [success] edits title and duration, activates and deactivates":

```http
PATCH /api/v1/admin/tests/6b12f774899657fff61e3ffe
```

Request body:

```json
{
  "title": "Renamed",
  "durationMinutes": 45
}
```

Response 200:

```json
{
  "data": {
    "id": "6b12f774899657fff61e3ffe",
    "courseId": "6b12f773899657fff61e3f94",
    "courseTitle": "Authoring course",
    "courseStatus": "enabled",
    "courseDeleted": false,
    "title": "Renamed",
    "durationMinutes": 45,
    "status": "inactive",
    "hasAttempts": false,
    "questionCount": 3,
    "isComplete": true,
    "questions": [
      {
        "id": "6b12f774899657fff61e3fff",
        "text": "Question 1",
        "options": [
          {
            "id": "6b12f774899657fff61e4000",
            "text": "Option 1.0",
            "isCorrect": true
          },
          {
            "id": "6b12f774899657fff61e4001",
            "text": "Option 1.1",
            "isCorrect": false
          },
          {
            "id": "6b12f774899657fff61e4002",
            "text": "Option 1.2",
            "isCorrect": false
          }
        ]
      },
      {
        "id": "6b12f774899657fff61e4003",
        "text": "Question 2",
        "options": [
          {
            "id": "6b12f774899657fff61e4004",
            "text": "Option 2.0",
            "isCorrect": false
          },
          {
            "id": "6b12f774899657fff61e4005",
            "text": "Option 2.1",
            "isCorrect": true
          },
          {
            "id": "6b12f774899657fff61e4006",
            "text": "Option 2.2",
            "isCorrect": false
          }
        ]
      },
      {
        "id": "6b12f774899657fff61e4007",
        "text": "Question 3",
        "options": [
          {
            "id": "6b12f774899657fff61e4008",
            "text": "Option 3.0",
            "isCorrect": false
          },
          {
            "id": "6b12f774899657fff61e4009",
            "text": "Option 3.1",
            "isCorrect": false
          },
          {
            "id": "6b12f774899657fff61e400a",
            "text": "Option 3.2",
            "isCorrect": true
          }
        ]
      }
    ]
  }
}
```

**Error example**

Recorded from test "E16 PATCH /admin/tests/:id > [business] cannot activate a test without questions":

```http
PATCH /api/v1/admin/tests/6b12f774899657fff61e4017
```

Request body:

```json
{
  "status": "active"
}
```

Response 409:

```json
{
  "error": {
    "code": "TEST_INCOMPLETE",
    "message": "Add at least one question before activating.",
    "details": []
  }
}
```

Errors returned during testing:

| Status | Code | Message |
|---|---|---|
| 400 | `VALIDATION_ERROR` | Check the highlighted fields. |
| 401 | `UNAUTHENTICATED` | Please log in again. |
| 403 | `FORBIDDEN` | You do not have access to this action. |
| 404 | `NOT_FOUND` | We could not find that item. |
| 409 | `TEST_INCOMPLETE` | Add at least one question before activating. |
| 409 | `TEST_LOCKED` | This test has attempts, so the duration cannot change. |

### E17 DELETE /api/v1/admin/tests/:id

Soft delete.

| | |
|---|---|
| Module | Tests |
| Access | Admin |
| Authentication | Bearer |
| Headers | `Authorization: Bearer <access token>` |
| Parameters | `id` (path, required) |
| Input (contract) | id |
| Success (contract) | 204 |
| Validation (contract) | id |
| Documented responses | 204, 400, 401, 403, 404, 429, 500 |
| Responses seen in tests | 204, 400, 401, 403, 404 |

**Success example**

Recorded from test "E17 DELETE /admin/tests/:id > [success] soft deletes the test; a second delete answers 404":

```http
DELETE /api/v1/admin/tests/6b12f774899657fff61e404e
```

Response 204:

```json
(empty body)
```

**Error example**

Recorded from test "E17 DELETE /admin/tests/:id > [success] soft deletes the test; a second delete answers 404":

```http
DELETE /api/v1/admin/tests/6b12f774899657fff61e404e
```

Response 404:

```json
{
  "error": {
    "code": "NOT_FOUND",
    "message": "We could not find that item.",
    "details": []
  }
}
```

Errors returned during testing:

| Status | Code | Message |
|---|---|---|
| 400 | `VALIDATION_ERROR` | Check the highlighted fields. |
| 401 | `UNAUTHENTICATED` | Please log in again. |
| 403 | `FORBIDDEN` | You do not have access to this action. |
| 404 | `NOT_FOUND` | We could not find that item. |

### E18 PUT /api/v1/admin/tests/:id/questions

Replace questions. Up to 100 questions, 2 to 6 options, exactly one correct. Body limit 1 MB. `409 TEST_LOCKED` after attempts; `409 TEST_INCOMPLETE` when emptying an active test.

| | |
|---|---|
| Module | Tests |
| Access | Admin |
| Authentication | Bearer |
| Headers | `Authorization: Bearer <access token>`, `Content-Type: application/json` |
| Parameters | `id` (path, required) |
| Input (contract) | questions[] |
| Success (contract) | 200 AdminTest |
| Validation (contract) | limits, one correct |
| Documented responses | 200, 400, 401, 403, 404, 409, 413, 429, 500 |
| Responses seen in tests | 200, 400, 401, 403, 404, 409, 413 |

Request body schema (`application/json`):

```json
{
  "type": "object",
  "properties": {
    "questions": {
      "maxItems": 100,
      "type": "array",
      "items": {
        "type": "object",
        "properties": {
          "id": {
            "type": "string",
            "pattern": "^[a-f\\d]{24}$"
          },
          "text": {
            "type": "string",
            "minLength": 1,
            "maxLength": 1000
          },
          "options": {
            "minItems": 2,
            "maxItems": 6,
            "type": "array",
            "items": {
              "type": "object",
              "properties": {
                "id": {
                  "type": "string",
                  "pattern": "^[a-f\\d]{24}$"
                },
                "text": {
                  "type": "string",
                  "minLength": 1,
                  "maxLength": 500
                },
                "isCorrect": {
                  "type": "boolean"
                }
              },
              "required": [
                "text",
                "isCorrect"
              ],
              "additionalProperties": false
            }
          }
        },
        "required": [
          "text",
          "options"
        ],
        "additionalProperties": false
      }
    }
  },
  "required": [
    "questions"
  ],
  "additionalProperties": false
}
```

**Success example**

Recorded from test "E18 PUT /admin/tests/:id/questions > [success] replaces the questions, keeping ids that are sent back":

```http
PUT /api/v1/admin/tests/6b12f774899657fff61e4067/questions
```

Request body:

```json
{
  "questions": [
    {
      "text": "Question 1",
      "options": [
        {
          "text": "Option 1.0",
          "isCorrect": true
        },
        {
          "text": "Option 1.1",
          "isCorrect": false
        },
        {
          "text": "Option 1.2",
          "isCorrect": false
        }
      ]
    },
    {
      "text": "Question 2",
      "options": [
        {
          "text": "Option 2.0",
          "isCorrect": false
        },
        {
          "text": "Option 2.1",
          "isCorrect": true
        },
        {
          "text": "Option 2.2",
          "isCorrect": false
        }
      ]
    },
    {
      "text": "Question 3",
      "options": [
        {
          "text": "Option 3.0",
          "isCorrect": false
        },
        {
          "text": "Option 3.1",
          "isCorrect": false
        },
        {
          "text": "Option 3.2",
          "isCorrect": true
        }
      ]
    }
  ]
}
```

Response 200:

```json
{
  "data": {
    "id": "6b12f774899657fff61e4067",
    "courseId": "6b12f773899657fff61e3f94",
    "courseTitle": "Authoring course",
    "courseStatus": "enabled",
    "courseDeleted": false,
    "title": "Test mx997wts14",
    "durationMinutes": 10,
    "status": "inactive",
    "hasAttempts": false,
    "questionCount": 3,
    "isComplete": true,
    "questions": [
      {
        "id": "6b12f774899657fff61e4068",
        "text": "Question 1",
        "options": [
          {
            "id": "6b12f774899657fff61e4069",
            "text": "Option 1.0",
            "isCorrect": true
          },
          {
            "id": "6b12f774899657fff61e406a",
            "text": "Option 1.1",
            "isCorrect": false
          },
          {
            "id": "6b12f774899657fff61e406b",
            "text": "Option 1.2",
            "isCorrect": false
          }
        ]
      },
      {
        "id": "6b12f774899657fff61e406c",
        "text": "Question 2",
        "options": [
          {
            "id": "6b12f774899657fff61e406d",
            "text": "Option 2.0",
            "isCorrect": false
          },
          {
            "id": "6b12f774899657fff61e406e",
            "text": "Option 2.1",
            "isCorrect": true
          },
          {
            "id": "6b12f774899657fff61e406f",
            "text": "Option 2.2",
            "isCorrect": false
          }
        ]
      },
      {
        "id": "6b12f774899657fff61e4070",
        "text": "Question 3",
        "options": [
          {
            "id": "6b12f774899657fff61e4071",
            "text": "Option 3.0",
            "isCorrect": false
          },
          {
            "id": "6b12f774899657fff61e4072",
            "text": "Option 3.1",
            "isCorrect": false
          },
          {
            "id": "6b12f774899657fff61e4073",
            "text": "Option 3.2",
            "isCorrect": true
          }
        ]
      }
    ]
  }
}
```

**Error example**

Recorded from test "E18 PUT /admin/tests/:id/questions > [validation] needs 2 to 6 options with exactly one correct, and text in each":

```http
PUT /api/v1/admin/tests/6b12f774899657fff61e408a/questions
```

Request body:

```json
{
  "questions": [
    {
      "text": "Question 1",
      "options": [
        {
          "text": "Option 1.0",
          "isCorrect": false
        },
        {
          "text": "Option 1.1",
          "isCorrect": false
        },
        {
          "text": "Option 1.2",
          "isCorrect": false
        }
      ]
    }
  ]
}
```

Response 400:

```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Check the highlighted fields.",
    "details": [
      {
        "path": "questions.0.options",
        "message": "Mark exactly one option as correct."
      }
    ]
  }
}
```

Errors returned during testing:

| Status | Code | Message |
|---|---|---|
| 400 | `VALIDATION_ERROR` | Check the highlighted fields. |
| 401 | `UNAUTHENTICATED` | Please log in again. |
| 403 | `FORBIDDEN` | You do not have access to this action. |
| 404 | `NOT_FOUND` | We could not find that item. |
| 409 | `TEST_INCOMPLETE` | An active test needs at least one question. |
| 409 | `TEST_LOCKED` | This test has attempts, so the questions cannot change. |
| 413 | `PAYLOAD_TOO_LARGE` | The request is too large. |

## Dashboard

### E19 GET /api/v1/admin/stats

Statistics. Expires overdue attempts first. Deleted courses and tests are not counted.

| | |
|---|---|
| Module | Dashboard |
| Access | Admin |
| Authentication | Bearer |
| Headers | `Authorization: Bearer <access token>` |
| Parameters | none |
| Input (contract) | none |
| Success (contract) | 200 Stats |
| Validation (contract) | none |
| Documented responses | 200, 401, 403, 429, 500 |
| Responses seen in tests | 200, 401, 403 |

**Success example**

Recorded from test "E19 GET /admin/stats > [success] counts students, live courses, live tests and attempts, with recent activity":

```http
GET /api/v1/admin/stats
```

Response 200:

```json
{
  "data": {
    "totals": {
      "students": 0,
      "courses": 0,
      "tests": 0,
      "attempts": 0
    },
    "recentEnrollments": [],
    "recentSubmissions": []
  }
}
```

**Error example**

_No recorded example._

Errors returned during testing:

| Status | Code | Message |
|---|---|---|
| 401 | `UNAUTHENTICATED` | Please log in again. |
| 403 | `FORBIDDEN` | You do not have access to this action. |

### E24 GET /api/v1/me/dashboard

Student summary. At most 100 courses and the latest 5 results.

| | |
|---|---|
| Module | Dashboard |
| Access | Student |
| Authentication | Bearer |
| Headers | `Authorization: Bearer <access token>` |
| Parameters | none |
| Input (contract) | none |
| Success (contract) | 200 StudentDashboard |
| Validation (contract) | none |
| Documented responses | 200, 401, 403, 429, 500 |
| Responses seen in tests | 200, 401, 403 |

**Success example**

Recorded from test "E24 GET /me/dashboard > [success] summarises courses, progress and the latest results":

```http
GET /api/v1/me/dashboard
```

Response 200:

```json
{
  "data": {
    "enrolledCount": 1,
    "completedTests": 1,
    "courses": [
      {
        "id": "6b12f76efed6b0955f050cbc",
        "title": "Dashboard course",
        "available": true,
        "progress": {
          "completed": 1,
          "total": 2,
          "percent": 50
        }
      }
    ],
    "latestResults": [
      {
        "attemptId": "6b12f76efed6b0955f050cf0",
        "testTitle": "Dash one",
        "courseTitle": "Dashboard course",
        "status": "submitted",
        "score": 3,
        "totalQuestions": 3,
        "percent": 100,
        "finishedAt": "2026-12-04T17:25:02.882Z"
      }
    ]
  }
}
```

**Error example**

_No recorded example._

Errors returned during testing:

| Status | Code | Message |
|---|---|---|
| 401 | `UNAUTHENTICATED` | Please log in again. |
| 403 | `FORBIDDEN` | You do not have access to this action. |

## Enrollments

### E22 POST /api/v1/courses/:id/enrollments

Enroll. Empty body. `409 ALREADY_ENROLLED` on a second enrollment.

| | |
|---|---|
| Module | Enrollments |
| Access | Student |
| Authentication | Bearer |
| Headers | `Authorization: Bearer <access token>`, `Content-Type: application/json` |
| Parameters | `id` (path, required) |
| Input (contract) | id, empty body |
| Success (contract) | 201 Enrollment |
| Validation (contract) | id |
| Documented responses | 201, 400, 401, 403, 404, 409, 413, 429, 500 |
| Responses seen in tests | 201, 400, 401, 403, 404, 409 |

Request body schema (`application/json`):

```json
{
  "type": "object",
  "properties": {},
  "additionalProperties": false
}
```

**Success example**

Recorded from test "E22 POST /courses/:id/enrollments > [success] enrolls the student":

```http
POST /api/v1/courses/6b12f772a27285feea015117/enrollments
```

Request body:

```json
{}
```

Response 201:

```json
{
  "data": {
    "courseId": "6b12f772a27285feea015117",
    "enrolledAt": "2026-12-04T17:25:06.526Z"
  }
}
```

**Error example**

Recorded from test "E22 POST /courses/:id/enrollments > [duplicate] a second enrollment answers 409 ALREADY_ENROLLED and creates nothing":

```http
POST /api/v1/courses/6b12f772a27285feea015119/enrollments
```

Request body:

```json
{}
```

Response 409:

```json
{
  "error": {
    "code": "ALREADY_ENROLLED",
    "message": "You are already enrolled in this course.",
    "details": []
  }
}
```

Errors returned during testing:

| Status | Code | Message |
|---|---|---|
| 400 | `VALIDATION_ERROR` | Check the highlighted fields. |
| 401 | `UNAUTHENTICATED` | Please log in again. |
| 403 | `FORBIDDEN` | You do not have access to this action. |
| 404 | `NOT_FOUND` | We could not find that item. |
| 409 | `ALREADY_ENROLLED` | You are already enrolled in this course. |

### E23 GET /api/v1/me/courses

My courses.

| | |
|---|---|
| Module | Enrollments |
| Access | Student |
| Authentication | Bearer |
| Headers | `Authorization: Bearer <access token>` |
| Parameters | `page` (query), `pageSize` (query) |
| Input (contract) | page |
| Success (contract) | 200 MyCourse[] |
| Validation (contract) | pagination |
| Documented responses | 200, 400, 401, 403, 429, 500 |
| Responses seen in tests | 200, 401, 403 |

**Success example**

Recorded from test "E23 GET /me/courses > [success] lists only my enrollments with availability and progress":

```http
GET /api/v1/me/courses
```

Response 200:

```json
{
  "data": [
    {
      "id": "6b12f772a27285feea01512a",
      "title": "Mine B",
      "thumbnailUrl": null,
      "available": false,
      "enrolledAt": "2026-12-04T17:25:06.748Z",
      "progress": {
        "completed": 0,
        "total": 0,
        "percent": null
      }
    },
    {
      "id": "6b12f772a27285feea015129",
      "title": "Mine A",
      "thumbnailUrl": null,
      "available": true,
      "enrolledAt": "2026-12-04T17:25:06.743Z",
      "progress": {
        "completed": 0,
        "total": 0,
        "percent": null
      }
    }
  ],
  "meta": {
    "page": 1,
    "pageSize": 20,
    "total": 2
  }
}
```

**Error example**

_No recorded example._

Errors returned during testing:

| Status | Code | Message |
|---|---|---|
| 401 | `UNAUTHENTICATED` | Please log in again. |
| 403 | `FORBIDDEN` | You do not have access to this action. |

## Attempts

### E25 GET /api/v1/me/tests

Available tests. Active tests of enrolled, enabled courses, plus every running attempt.

| | |
|---|---|
| Module | Attempts |
| Access | Student |
| Authentication | Bearer |
| Headers | `Authorization: Bearer <access token>` |
| Parameters | `page` (query), `pageSize` (query) |
| Input (contract) | page |
| Success (contract) | 200 TestSummary[] |
| Validation (contract) | pagination |
| Documented responses | 200, 400, 401, 403, 429, 500 |
| Responses seen in tests | 200, 401, 403 |

**Success example**

Recorded from test "E25 GET /me/tests > [success] lists active tests of enrolled, enabled courses only":

```http
GET /api/v1/me/tests?pageSize=100
```

Response 200:

```json
{
  "data": [
    {
      "id": "6b12f76aaf5c16beef3e4b21",
      "title": "Active one",
      "courseId": "6b12f769af5c16beef3e4b15",
      "courseTitle": "Attempts course",
      "durationMinutes": 10,
      "questionCount": 3,
      "myStatus": "not_started",
      "attemptId": null,
      "deadlineAt": null
    }
  ],
  "meta": {
    "page": 1,
    "pageSize": 100,
    "total": 1
  }
}
```

**Error example**

_No recorded example._

Errors returned during testing:

| Status | Code | Message |
|---|---|---|
| 401 | `UNAUTHENTICATED` | Please log in again. |
| 403 | `FORBIDDEN` | You do not have access to this action. |

### E26 GET /api/v1/tests/:id

One test summary.

| | |
|---|---|
| Module | Attempts |
| Access | Student |
| Authentication | Bearer |
| Headers | `Authorization: Bearer <access token>` |
| Parameters | `id` (path, required) |
| Input (contract) | id |
| Success (contract) | 200 TestSummary |
| Validation (contract) | id |
| Documented responses | 200, 400, 401, 403, 404, 429, 500 |
| Responses seen in tests | 200, 400, 401, 403, 404 |

**Success example**

Recorded from test "E26 GET /tests/:id > [success] returns the summary without questions or answers":

```http
GET /api/v1/tests/6b12f76aaf5c16beef3e4b6d
```

Response 200:

```json
{
  "data": {
    "id": "6b12f76aaf5c16beef3e4b6d",
    "title": "Test mx997ow410",
    "courseId": "6b12f769af5c16beef3e4b15",
    "courseTitle": "Attempts course",
    "durationMinutes": 10,
    "questionCount": 3,
    "myStatus": "not_started",
    "attemptId": null,
    "deadlineAt": null
  }
}
```

**Error example**

Recorded from test "E26 GET /tests/:id > [not-found] hides inactive, deleted and unknown tests":

```http
GET /api/v1/tests/6b12f76aaf5c16beef3e4b9f
```

Response 404:

```json
{
  "error": {
    "code": "NOT_FOUND",
    "message": "We could not find that item.",
    "details": []
  }
}
```

Errors returned during testing:

| Status | Code | Message |
|---|---|---|
| 400 | `VALIDATION_ERROR` | Check the highlighted fields. |
| 401 | `UNAUTHENTICATED` | Please log in again. |
| 403 | `FORBIDDEN` | You do not have access to this action. |
| 403 | `NOT_ENROLLED` | You must enroll in this course first. |
| 404 | `NOT_FOUND` | We could not find that item. |

### E27 POST /api/v1/tests/:id/attempts

Start or resume. 201 when started, 200 when resuming the running attempt. `409 ATTEMPT_ALREADY_COMPLETED` or `ATTEMPT_EXPIRED` when finished.

| | |
|---|---|
| Module | Attempts |
| Access | Student |
| Authentication | Bearer |
| Headers | `Authorization: Bearer <access token>`, `Content-Type: application/json` |
| Parameters | `id` (path, required) |
| Input (contract) | id, empty body |
| Success (contract) | 201 or 200 ActiveAttempt |
| Validation (contract) | id |
| Documented responses | 201, 400, 401, 403, 404, 409, 413, 429, 500 |
| Responses seen in tests | 200, 201, 400, 401, 403, 404, 409 |

Request body schema (`application/json`):

```json
{
  "type": "object",
  "properties": {},
  "additionalProperties": false
}
```

**Success example**

Recorded from test "E27 POST /tests/:id/attempts > [success] starts the timer and sends questions without correct answers":

```http
POST /api/v1/tests/6b12f76aaf5c16beef3e4bd1/attempts
```

Request body:

```json
{}
```

Response 201:

```json
{
  "data": {
    "attemptId": "6b12f76aaf5c16beef3e4bea",
    "testId": "6b12f76aaf5c16beef3e4bd1",
    "title": "Test mx997ozy14",
    "startedAt": "2026-12-04T17:24:58.339Z",
    "deadlineAt": "2026-12-04T17:34:58.339Z",
    "serverTime": "2026-12-04T17:24:58.339Z",
    "questions": [
      {
        "id": "6b12f76aaf5c16beef3e4bd2",
        "text": "Question 1",
        "options": [
          {
            "id": "6b12f76aaf5c16beef3e4bd3",
            "text": "Option 1.0"
          },
          {
            "id": "6b12f76aaf5c16beef3e4bd4",
            "text": "Option 1.1"
          },
          {
            "id": "6b12f76aaf5c16beef3e4bd5",
            "text": "Option 1.2"
          }
        ]
      },
      {
        "id": "6b12f76aaf5c16beef3e4bd6",
        "text": "Question 2",
        "options": [
          {
            "id": "6b12f76aaf5c16beef3e4bd7",
            "text": "Option 2.0"
          },
          {
            "id": "6b12f76aaf5c16beef3e4bd8",
            "text": "Option 2.1"
          },
          {
            "id": "6b12f76aaf5c16beef3e4bd9",
            "text": "Option 2.2"
          }
        ]
      },
      {
        "id": "6b12f76aaf5c16beef3e4bda",
        "text": "Question 3",
        "options": [
          {
            "id": "6b12f76aaf5c16beef3e4bdb",
            "text": "Option 3.0"
          },
          {
            "id": "6b12f76aaf5c16beef3e4bdc",
            "text": "Option 3.1"
          },
          {
            "id": "6b12f76aaf5c16beef3e4bdd",
            "text": "Option 3.2"
          }
        ]
      }
    ]
  }
}
```

**Error example**

Recorded from test "E27 POST /tests/:id/attempts > [duplicate] a finished test cannot be taken again":

```http
POST /api/v1/tests/6b12f76aaf5c16beef3e4c22/attempts
```

Request body:

```json
{}
```

Response 409:

```json
{
  "error": {
    "code": "ATTEMPT_ALREADY_COMPLETED",
    "message": "You have already completed this test.",
    "details": []
  }
}
```

Errors returned during testing:

| Status | Code | Message |
|---|---|---|
| 400 | `VALIDATION_ERROR` | Check the highlighted fields. |
| 401 | `UNAUTHENTICATED` | Please log in again. |
| 403 | `FORBIDDEN` | You do not have access to this action. |
| 403 | `NOT_ENROLLED` | You must enroll in this course first. |
| 404 | `NOT_FOUND` | We could not find that item. |
| 409 | `ATTEMPT_ALREADY_COMPLETED` | You have already completed this test. |

### E28 POST /api/v1/attempts/:id/submit

Submit and score. Scored on the server. Accepted until 30 s after the deadline. Unanswered questions score 0.

| | |
|---|---|
| Module | Attempts |
| Access | Student |
| Authentication | Bearer |
| Headers | `Authorization: Bearer <access token>`, `Content-Type: application/json` |
| Parameters | `id` (path, required) |
| Input (contract) | answers[] |
| Success (contract) | 200 Result |
| Validation (contract) | ids, unique |
| Documented responses | 200, 400, 401, 403, 404, 409, 413, 429, 500 |
| Responses seen in tests | 200, 400, 401, 403, 404, 409 |

Request body schema (`application/json`):

```json
{
  "type": "object",
  "properties": {
    "answers": {
      "maxItems": 100,
      "type": "array",
      "items": {
        "type": "object",
        "properties": {
          "questionId": {
            "type": "string",
            "pattern": "^[a-f\\d]{24}$"
          },
          "optionId": {
            "type": "string",
            "pattern": "^[a-f\\d]{24}$"
          }
        },
        "required": [
          "questionId",
          "optionId"
        ],
        "additionalProperties": false
      }
    }
  },
  "required": [
    "answers"
  ],
  "additionalProperties": false
}
```

**Success example**

Recorded from test "E28 POST /attempts/:id/submit > [success] scores on the server and returns the review with correct answers":

```http
POST /api/v1/attempts/6b12f76aaf5c16beef3e4cbb/submit
```

Request body:

```json
{
  "answers": [
    {
      "questionId": "6b12f76aaf5c16beef3e4ca3",
      "optionId": "6b12f76aaf5c16beef3e4ca4"
    },
    {
      "questionId": "6b12f76aaf5c16beef3e4ca7",
      "optionId": "6b12f76aaf5c16beef3e4ca9"
    },
    {
      "questionId": "6b12f76aaf5c16beef3e4cab",
      "optionId": "6b12f76aaf5c16beef3e4cac"
    }
  ]
}
```

Response 200:

```json
{
  "data": {
    "attemptId": "6b12f76aaf5c16beef3e4cbb",
    "testId": "6b12f76aaf5c16beef3e4ca2",
    "testTitle": "Test mx997p7j23",
    "courseTitle": "Attempts course",
    "status": "submitted",
    "score": 2,
    "totalQuestions": 3,
    "percent": 67,
    "finishedAt": "2026-12-04T17:24:58.620Z",
    "questions": [
      {
        "id": "6b12f76aaf5c16beef3e4ca3",
        "text": "Question 1",
        "selectedOptionId": "6b12f76aaf5c16beef3e4ca4",
        "options": [
          {
            "id": "6b12f76aaf5c16beef3e4ca4",
            "text": "Option 1.0",
            "isCorrect": true
          },
          {
            "id": "6b12f76aaf5c16beef3e4ca5",
            "text": "Option 1.1",
            "isCorrect": false
          },
          {
            "id": "6b12f76aaf5c16beef3e4ca6",
            "text": "Option 1.2",
            "isCorrect": false
          }
        ]
      },
      {
        "id": "6b12f76aaf5c16beef3e4ca7",
        "text": "Question 2",
        "selectedOptionId": "6b12f76aaf5c16beef3e4ca9",
        "options": [
          {
            "id": "6b12f76aaf5c16beef3e4ca8",
            "text": "Option 2.0",
            "isCorrect": false
          },
          {
            "id": "6b12f76aaf5c16beef3e4ca9",
            "text": "Option 2.1",
            "isCorrect": true
          },
          {
            "id": "6b12f76aaf5c16beef3e4caa",
            "text": "Option 2.2",
            "isCorrect": false
          }
        ]
      },
      {
        "id": "6b12f76aaf5c16beef3e4cab",
        "text": "Question 3",
        "selectedOptionId": "6b12f76aaf5c16beef3e4cac",
        "options": [
          {
            "id": "6b12f76aaf5c16beef3e4cac",
            "text": "Option 3.0",
            "isCorrect": false
          },
          {
            "id": "6b12f76aaf5c16beef3e4cad",
            "text": "Option 3.1",
            "isCorrect": false
          },
          {
            "id": "6b12f76aaf5c16beef3e4cae",
            "text": "Option 3.2",
            "isCorrect": true
          }
        ]
      }
    ]
  }
}
```

**Error example**

Recorded from test "E28 POST /attempts/:id/submit > [security] a score sent by the client is rejected, not trusted":

```http
POST /api/v1/attempts/6b12f76aaf5c16beef3e4cef/submit
```

Request body:

```json
{
  "answers": [],
  "score": 3
}
```

Response 400:

```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Check the highlighted fields.",
    "details": [
      {
        "path": "",
        "message": "Unrecognized key: \"score\""
      }
    ]
  }
}
```

Errors returned during testing:

| Status | Code | Message |
|---|---|---|
| 400 | `VALIDATION_ERROR` | Check the highlighted fields. |
| 401 | `UNAUTHENTICATED` | Please log in again. |
| 403 | `FORBIDDEN` | You do not have access to this action. |
| 404 | `NOT_FOUND` | We could not find that item. |
| 409 | `ATTEMPT_ALREADY_COMPLETED` | You have already completed this test. |
| 409 | `ATTEMPT_EXPIRED` | Time expired. Your score is 0. |

### E29 GET /api/v1/me/attempts

History. Finished attempts, newest first.

| | |
|---|---|
| Module | Attempts |
| Access | Student |
| Authentication | Bearer |
| Headers | `Authorization: Bearer <access token>` |
| Parameters | `page` (query), `pageSize` (query) |
| Input (contract) | page |
| Success (contract) | 200 AttemptRow[] |
| Validation (contract) | pagination |
| Documented responses | 200, 400, 401, 403, 429, 500 |
| Responses seen in tests | 200, 401, 403 |

**Success example**

Recorded from test "E29 GET /me/attempts > [success] lists my finished attempts, newest first, without answers":

```http
GET /api/v1/me/attempts
```

Response 200:

```json
{
  "data": [
    {
      "attemptId": "6b12f76aaf5c16beef3e4dbe",
      "testTitle": "History two",
      "courseTitle": "Attempts course",
      "status": "submitted",
      "score": 0,
      "totalQuestions": 3,
      "percent": 0,
      "finishedAt": "2026-12-04T17:24:58.981Z"
    },
    {
      "attemptId": "6b12f76aaf5c16beef3e4dbd",
      "testTitle": "History one",
      "courseTitle": "Attempts course",
      "status": "submitted",
      "score": 3,
      "totalQuestions": 3,
      "percent": 100,
      "finishedAt": "2026-12-04T17:24:58.963Z"
    }
  ],
  "meta": {
    "page": 1,
    "pageSize": 20,
    "total": 2
  }
}
```

**Error example**

_No recorded example._

Errors returned during testing:

| Status | Code | Message |
|---|---|---|
| 401 | `UNAUTHENTICATED` | Please log in again. |
| 403 | `FORBIDDEN` | You do not have access to this action. |

### E30 GET /api/v1/me/attempts/:id

One result.

| | |
|---|---|
| Module | Attempts |
| Access | Student |
| Authentication | Bearer |
| Headers | `Authorization: Bearer <access token>` |
| Parameters | `id` (path, required) |
| Input (contract) | id |
| Success (contract) | 200 Result |
| Validation (contract) | id |
| Documented responses | 200, 400, 401, 403, 404, 429, 500 |
| Responses seen in tests | 200, 401, 403, 404 |

**Success example**

Recorded from test "E30 GET /me/attempts/:id > [security] an attempt in progress shows no questions or answers":

```http
GET /api/v1/me/attempts/6b12f76baf5c16beef3e4df2
```

Response 200:

```json
{
  "data": {
    "attemptId": "6b12f76baf5c16beef3e4df2",
    "testId": "6b12f76baf5c16beef3e4dd9",
    "status": "in_progress",
    "deadlineAt": "2026-12-04T17:34:59.043Z"
  }
}
```

**Error example**

Recorded from test "E30 GET /me/attempts/:id > [security] another student gets 404 for my result":

```http
GET /api/v1/me/attempts/6b12f76baf5c16beef3e4e26
```

Response 404:

```json
{
  "error": {
    "code": "NOT_FOUND",
    "message": "We could not find that item.",
    "details": []
  }
}
```

Errors returned during testing:

| Status | Code | Message |
|---|---|---|
| 401 | `UNAUTHENTICATED` | Please log in again. |
| 403 | `FORBIDDEN` | You do not have access to this action. |
| 404 | `NOT_FOUND` | We could not find that item. |

## System

### E31 GET /api/health

Liveness.

| | |
|---|---|
| Module | System |
| Access | Public |
| Authentication | none |
| Headers | none |
| Parameters | none |
| Input (contract) | none |
| Success (contract) | 200 or 503 |
| Validation (contract) | none |
| Documented responses | 200, 503 |
| Responses seen in tests | 200, 429 |

**Success example**

Recorded from test "E31 GET /api/health > [success] answers 200 with status ok while the database is up":

```http
GET /api/health
```

Response 200:

```json
{
  "data": {
    "status": "ok"
  }
}
```

**Error example**

Recorded from test "Rate limits > [security] all API routes share a limit of 300 requests":

```http
GET /api/health
```

Response 429:

```json
{
  "error": {
    "code": "RATE_LIMITED",
    "message": "Too many requests. Try again later.",
    "details": []
  }
}
```

Errors returned during testing:

| Status | Code | Message |
|---|---|---|
| 429 | `RATE_LIMITED` | Too many requests. Try again later. |
