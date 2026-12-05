# API reference

Generated 2026-12-04T18:53:24.680Z by `npm run api:test:report`. Endpoint list and rules from the contract table in `docs/system-architecture.md`; request schemas and documented responses from the OpenAPI document (`docs/api/openapi.json`, built from the same Zod schemas the routes validate with); every example below is a real request and response recorded while the API tests ran against the running server. Tokens, cookies and passwords are replaced with placeholders.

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

Create student. **Access:** Public.

Always creates a `student`; the admin account comes from `npm run db:seed`. Rate limited to 10 requests per 15 minutes per IP.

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
    "id": "6b130c20015958cfe308afea",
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
  "email": "STUDENT-MX9CDBV81@API-TEST.EXAMPLE",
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

Open session. **Access:** Public.

Returns an access token and sets the refresh cookie. A wrong email and a wrong password give the same 401. Rate limited to 10 requests per 15 minutes per IP.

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
      "id": "6b130c1f0c48809f2206d363",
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

Rotate and restore. **Access:** Refresh cookie and an allowed `Origin` header.

No body. Revokes the presented refresh token and issues a new one (7 more days). Presenting an already rotated token revokes every token of that login. Rate limited to 60 requests per 15 minutes per IP.

| | |
|---|---|
| Module | Auth |
| Access | Public |
| Authentication | Cookie |
| Headers | `Cookie: refreshToken=<token>` (set by login), `Origin: <APP_ORIGIN>`, `Content-Type: application/json` |
| Parameters | `Origin` (header, required) |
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
      "id": "6b130c1f0c48809f2206d363",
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

End session. **Access:** Refresh cookie and an allowed `Origin` header.

No body. Revokes every token of the session and clears the cookie; answers 204 even without a valid cookie.

| | |
|---|---|
| Module | Auth |
| Access | Public |
| Authentication | Cookie |
| Headers | `Cookie: refreshToken=<token>` (set by login), `Origin: <APP_ORIGIN>`, `Content-Type: application/json` |
| Parameters | `Origin` (header, required) |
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

Current user. **Access:** Bearer token, any role.

401 also when the account no longer exists.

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
    "id": "6b130c1f0c48809f2206d363",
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

List courses. **Access:** Bearer token with role `admin`.

Non-deleted courses, newest first, with their enrollment count.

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
      "id": "6b130c2197a21da204b087a8",
      "title": "Newer course",
      "description": "A course created by the API tests.",
      "status": "enabled",
      "thumbnailUrl": null,
      "enrolledCount": 1,
      "createdAt": "2026-12-04T18:53:21.634Z",
      "updatedAt": "2026-12-04T18:53:21.634Z"
    },
    {
      "id": "6b130c2197a21da204b087a7",
      "title": "Older course",
      "description": "A course created by the API tests.",
      "status": "enabled",
      "thumbnailUrl": null,
      "enrolledCount": 0,
      "createdAt": "2026-12-04T18:53:21.629Z",
      "updatedAt": "2026-12-04T18:53:21.629Z"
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

Create. **Access:** Bearer token with role `admin`.

`status` defaults to `disabled`. Titles may repeat.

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
    "id": "6b130c2197a21da204b087aa",
    "title": "Node.js APIs",
    "description": "REST with Express.",
    "status": "disabled",
    "thumbnailUrl": null,
    "enrolledCount": 0,
    "createdAt": "2026-12-04T18:53:21.655Z",
    "updatedAt": "2026-12-04T18:53:21.655Z"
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

View one. **Access:** Bearer token with role `admin`.

404 when unknown or deleted.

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
GET /api/v1/admin/courses/6b130c2197a21da204b087ad
```

Response 200:

```json
{
  "data": {
    "id": "6b130c2197a21da204b087ad",
    "title": "Course mx9cdd3c6",
    "description": "A course created by the API tests.",
    "status": "disabled",
    "thumbnailUrl": null,
    "enrolledCount": 0,
    "createdAt": "2026-12-04T18:53:21.674Z",
    "updatedAt": "2026-12-04T18:53:21.674Z"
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

Edit, enable, disable. **Access:** Bearer token with role `admin`.

At least one field. Disabling removes the course from the catalogue and blocks new enrollments and attempts; enrolled students still see it as unavailable.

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
PATCH /api/v1/admin/courses/6b130c2197a21da204b087ae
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
    "id": "6b130c2197a21da204b087ae",
    "title": "Renamed course",
    "description": "A course created by the API tests.",
    "status": "enabled",
    "thumbnailUrl": null,
    "enrolledCount": 0,
    "createdAt": "2026-12-04T18:53:21.685Z",
    "updatedAt": "2026-12-04T18:53:21.689Z"
  }
}
```

**Error example**

Recorded from test "E09 PATCH /admin/courses/:id > [validation] needs at least one field and valid values":

```http
PATCH /api/v1/admin/courses/6b130c2197a21da204b087af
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

Soft delete. **Access:** Bearer token with role `admin`.

Sets `deletedAt`. The course disappears everywhere; enrollments, tests, attempts and results are kept, and running attempts can still be submitted.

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
DELETE /api/v1/admin/courses/6b130c2197a21da204b087b1
```

Response 204:

```json
(empty body)
```

**Error example**

Recorded from test "E10 DELETE /admin/courses/:id > [not-found] a second delete answers 404":

```http
DELETE /api/v1/admin/courses/6b130c2197a21da204b087b3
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

Upload image. **Access:** Bearer token with role `admin`.

Re-encoded to an 800 × 450 WebP under a random name; the previous file is removed. Also `INVALID_FILE` ("Send one image in the \"thumbnail\" field.") when other fields or files are sent; `PAYLOAD_TOO_LARGE` says "The image is larger than 2 MB."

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
      "description": "One JPEG, PNG or WebP image, at most 2 MB; no other fields"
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
PUT /api/v1/admin/courses/6b130c2197a21da204b087b4/thumbnail
```

Request body:

```json
<multipart/form-data: thumbnail>
```

Response 200:

```json
{
  "data": {
    "id": "6b130c2197a21da204b087b4",
    "title": "Course mx9cdd5m12",
    "description": "A course created by the API tests.",
    "status": "enabled",
    "thumbnailUrl": "/uploads/courses/81ebefc81ebfe9a7.webp",
    "enrolledCount": 0,
    "createdAt": "2026-12-04T18:53:21.755Z",
    "updatedAt": "2026-12-04T18:53:21.797Z"
  }
}
```

**Error example**

Recorded from test "E11 PUT /admin/courses/:id/thumbnail > [validation] rejects a file that is not an image, whatever its declared type":

```http
PUT /api/v1/admin/courses/6b130c2197a21da204b087b6/thumbnail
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

Roster. **Access:** Bearer token with role `admin`.

Newest enrollment first. 404 when the course is unknown or deleted.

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
GET /api/v1/admin/courses/6b130c2197a21da204b087b9/students
```

Response 200:

```json
{
  "data": [
    {
      "studentId": "6b130c2197a21da204b087a5",
      "name": "Roster Student",
      "email": "student-mx9cdd0h1@api-test.example",
      "enrolledAt": "2026-12-04T18:53:21.984Z"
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

Catalogue. **Access:** Bearer token with role `student`.

Enabled, non-deleted courses, newest first, with `enrolled` for the caller.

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
      "id": "6b130c1ee7cceed88fb5cf5f",
      "title": "Joined course",
      "description": "A course created by the API tests.",
      "thumbnailUrl": null,
      "enrolled": true
    },
    {
      "id": "6b130c1ee7cceed88fb5cf5e",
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

Details. **Access:** Bearer token with role `student`.

404 when unknown, deleted, or disabled and the caller is not enrolled. An enrolled student sees a disabled course with `available: false`. `progress` only when enrolled.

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
GET /api/v1/courses/6b130c1ee7cceed88fb5cf62
```

Response 200:

```json
{
  "data": {
    "id": "6b130c1ee7cceed88fb5cf62",
    "title": "Course mx9cdat25",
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
GET /api/v1/courses/6b130c1ee7cceed88fb5cf7d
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

List tests. **Access:** Bearer token with role `admin`.

Non-deleted tests, newest first, optionally of one course. Questions are not included.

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
GET /api/v1/admin/tests?courseId=6b130c1bf9954e511602875c
```

Response 200:

```json
{
  "data": [
    {
      "id": "6b130c1bf9954e511602875d",
      "courseId": "6b130c1bf9954e511602875c",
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

Create. **Access:** Bearer token with role `admin`.

Created `inactive` with no questions. 404 when the course is unknown or deleted.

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
  "courseId": "6b130c1bf9954e511602875c",
  "title": "Closures",
  "durationMinutes": 20
}
```

Response 201:

```json
{
  "data": {
    "id": "6b130c1bf9954e5116028790",
    "courseId": "6b130c1bf9954e511602875c",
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

View with answers. **Access:** Bearer token with role `admin`.

Includes the correct answers. 404 when unknown or deleted.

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
GET /api/v1/admin/tests/6b130c1bf9954e5116028794
```

Response 200:

```json
{
  "data": {
    "id": "6b130c1bf9954e5116028794",
    "courseId": "6b130c1bf9954e511602875c",
    "courseTitle": "Authoring course",
    "courseStatus": "enabled",
    "courseDeleted": false,
    "title": "Test mx9cd85c6",
    "durationMinutes": 10,
    "status": "active",
    "hasAttempts": false,
    "questionCount": 3,
    "isComplete": true,
    "questions": [
      {
        "id": "6b130c1bf9954e5116028795",
        "text": "Question 1",
        "options": [
          {
            "id": "6b130c1bf9954e5116028796",
            "text": "Option 1.0",
            "isCorrect": true
          },
          {
            "id": "6b130c1bf9954e5116028797",
            "text": "Option 1.1",
            "isCorrect": false
          },
          {
            "id": "6b130c1bf9954e5116028798",
            "text": "Option 1.2",
            "isCorrect": false
          }
        ]
      },
      {
        "id": "6b130c1bf9954e5116028799",
        "text": "Question 2",
        "options": [
          {
            "id": "6b130c1bf9954e511602879a",
            "text": "Option 2.0",
            "isCorrect": false
          },
          {
            "id": "6b130c1bf9954e511602879b",
            "text": "Option 2.1",
            "isCorrect": true
          },
          {
            "id": "6b130c1bf9954e511602879c",
            "text": "Option 2.2",
            "isCorrect": false
          }
        ]
      },
      {
        "id": "6b130c1bf9954e511602879d",
        "text": "Question 3",
        "options": [
          {
            "id": "6b130c1bf9954e511602879e",
            "text": "Option 3.0",
            "isCorrect": false
          },
          {
            "id": "6b130c1bf9954e511602879f",
            "text": "Option 3.1",
            "isCorrect": false
          },
          {
            "id": "6b130c1bf9954e51160287a0",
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

Edit, activate. **Access:** Bearer token with role `admin`.

At least one field; `courseId` cannot change. All or nothing. `TEST_LOCKED` when the duration is sent after the first attempt started; `TEST_INCOMPLETE` when activating a test without questions. Deactivating does not stop running attempts.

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
PATCH /api/v1/admin/tests/6b130c1bf9954e51160287c6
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
    "id": "6b130c1bf9954e51160287c6",
    "courseId": "6b130c1bf9954e511602875c",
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
        "id": "6b130c1bf9954e51160287c7",
        "text": "Question 1",
        "options": [
          {
            "id": "6b130c1bf9954e51160287c8",
            "text": "Option 1.0",
            "isCorrect": true
          },
          {
            "id": "6b130c1bf9954e51160287c9",
            "text": "Option 1.1",
            "isCorrect": false
          },
          {
            "id": "6b130c1bf9954e51160287ca",
            "text": "Option 1.2",
            "isCorrect": false
          }
        ]
      },
      {
        "id": "6b130c1bf9954e51160287cb",
        "text": "Question 2",
        "options": [
          {
            "id": "6b130c1bf9954e51160287cc",
            "text": "Option 2.0",
            "isCorrect": false
          },
          {
            "id": "6b130c1bf9954e51160287cd",
            "text": "Option 2.1",
            "isCorrect": true
          },
          {
            "id": "6b130c1bf9954e51160287ce",
            "text": "Option 2.2",
            "isCorrect": false
          }
        ]
      },
      {
        "id": "6b130c1bf9954e51160287cf",
        "text": "Question 3",
        "options": [
          {
            "id": "6b130c1bf9954e51160287d0",
            "text": "Option 3.0",
            "isCorrect": false
          },
          {
            "id": "6b130c1bf9954e51160287d1",
            "text": "Option 3.1",
            "isCorrect": false
          },
          {
            "id": "6b130c1bf9954e51160287d2",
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
PATCH /api/v1/admin/tests/6b130c1bf9954e51160287df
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

Soft delete. **Access:** Bearer token with role `admin`.

Sets `deletedAt`. Results are kept; running attempts can still be submitted.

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
DELETE /api/v1/admin/tests/6b130c1bf9954e5116028816
```

Response 204:

```json
(empty body)
```

**Error example**

Recorded from test "E17 DELETE /admin/tests/:id > [success] soft deletes the test; a second delete answers 404":

```http
DELETE /api/v1/admin/tests/6b130c1bf9954e5116028816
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

Replace questions. **Access:** Bearer token with role `admin`.

The complete, ordered list replaces the stored one. Up to 100 questions, 2 to 6 options each, exactly one correct. Send an existing `id` to keep a question or option id; it must belong to this test and appear once. Body limit 1 MB. `TEST_LOCKED` once an attempt has started; `TEST_INCOMPLETE` when emptying an active test.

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
PUT /api/v1/admin/tests/6b130c1bf9954e511602882f/questions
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
    "id": "6b130c1bf9954e511602882f",
    "courseId": "6b130c1bf9954e511602875c",
    "courseTitle": "Authoring course",
    "courseStatus": "enabled",
    "courseDeleted": false,
    "title": "Test mx9cd8bx14",
    "durationMinutes": 10,
    "status": "inactive",
    "hasAttempts": false,
    "questionCount": 3,
    "isComplete": true,
    "questions": [
      {
        "id": "6b130c1bf9954e5116028830",
        "text": "Question 1",
        "options": [
          {
            "id": "6b130c1bf9954e5116028831",
            "text": "Option 1.0",
            "isCorrect": true
          },
          {
            "id": "6b130c1bf9954e5116028832",
            "text": "Option 1.1",
            "isCorrect": false
          },
          {
            "id": "6b130c1bf9954e5116028833",
            "text": "Option 1.2",
            "isCorrect": false
          }
        ]
      },
      {
        "id": "6b130c1bf9954e5116028834",
        "text": "Question 2",
        "options": [
          {
            "id": "6b130c1bf9954e5116028835",
            "text": "Option 2.0",
            "isCorrect": false
          },
          {
            "id": "6b130c1bf9954e5116028836",
            "text": "Option 2.1",
            "isCorrect": true
          },
          {
            "id": "6b130c1bf9954e5116028837",
            "text": "Option 2.2",
            "isCorrect": false
          }
        ]
      },
      {
        "id": "6b130c1bf9954e5116028838",
        "text": "Question 3",
        "options": [
          {
            "id": "6b130c1bf9954e5116028839",
            "text": "Option 3.0",
            "isCorrect": false
          },
          {
            "id": "6b130c1bf9954e511602883a",
            "text": "Option 3.1",
            "isCorrect": false
          },
          {
            "id": "6b130c1bf9954e511602883b",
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
PUT /api/v1/admin/tests/6b130c1bf9954e5116028852/questions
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

Statistics. **Access:** Bearer token with role `admin`.

Marks overdue attempts as expired first. Deleted courses and tests are not counted; every attempt is.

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

Student summary. **Access:** Bearer token with role `student`.

`enrolledCount` counts non-deleted courses; `completedTests` counts finished attempts; `courses` holds at most 100 and `latestResults` the latest 5.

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
        "id": "6b130c1d4dc750845779b963",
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
        "attemptId": "6b130c1d4dc750845779b997",
        "testTitle": "Dash one",
        "courseTitle": "Dashboard course",
        "status": "submitted",
        "score": 3,
        "totalQuestions": 3,
        "percent": 100,
        "finishedAt": "2026-12-04T18:53:17.261Z"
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

Enroll. **Access:** Bearer token with role `student`.

Body empty or `{}`. 404 when the course is unknown, deleted or disabled.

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
  "additionalProperties": false,
  "description": "Empty object, or no body"
}
```

**Success example**

Recorded from test "E22 POST /courses/:id/enrollments > [success] enrolls the student":

```http
POST /api/v1/courses/6b130c1ee7cceed88fb5cf82/enrollments
```

Request body:

```json
{}
```

Response 201:

```json
{
  "data": {
    "courseId": "6b130c1ee7cceed88fb5cf82",
    "enrolledAt": "2026-12-04T18:53:18.882Z"
  }
}
```

**Error example**

Recorded from test "E22 POST /courses/:id/enrollments > [duplicate] a second enrollment answers 409 ALREADY_ENROLLED and creates nothing":

```http
POST /api/v1/courses/6b130c1ee7cceed88fb5cf84/enrollments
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

My courses. **Access:** Bearer token with role `student`.

Enrolled, non-deleted courses, newest enrollment first. Disabled ones have `available: false`.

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
      "id": "6b130c1fe7cceed88fb5cf95",
      "title": "Mine B",
      "thumbnailUrl": null,
      "available": false,
      "enrolledAt": "2026-12-04T18:53:19.057Z",
      "progress": {
        "completed": 0,
        "total": 0,
        "percent": null
      }
    },
    {
      "id": "6b130c1fe7cceed88fb5cf94",
      "title": "Mine A",
      "thumbnailUrl": null,
      "available": true,
      "enrolledAt": "2026-12-04T18:53:19.054Z",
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

Available tests. **Access:** Bearer token with role `student`.

Active, non-deleted tests of enrolled, enabled, non-deleted courses, plus every test with a running attempt; newest test first.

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
      "id": "6b130c17bb93836d034f13f0",
      "title": "Active one",
      "courseId": "6b130c17bb93836d034f13e4",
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

One test summary. **Access:** Bearer token with role `student`.

404 when unknown, or unavailable and the caller has no attempt; `NOT_ENROLLED` when the caller is not enrolled in its course.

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
GET /api/v1/tests/6b130c17bb93836d034f143c
```

Response 200:

```json
{
  "data": {
    "id": "6b130c17bb93836d034f143c",
    "title": "Test mx9cd59x10",
    "courseId": "6b130c17bb93836d034f13e4",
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
GET /api/v1/tests/6b130c17bb93836d034f146e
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

Start or resume. **Access:** Bearer token with role `student`.

Body empty or `{}`. Checks in order: the test exists (deleted included); the caller is enrolled; an existing attempt decides (running and in time: resumed with 200; finished or overdue: `ATTEMPT_ALREADY_COMPLETED`); the test is available (active, not deleted, course enabled and not deleted). A new attempt locks the test for edits. `deadlineAt` = start + duration.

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
| Documented responses | 200, 201, 400, 401, 403, 404, 409, 413, 429, 500 |
| Responses seen in tests | 200, 201, 400, 401, 403, 404, 409 |

Request body schema (`application/json`):

```json
{
  "type": "object",
  "properties": {},
  "additionalProperties": false,
  "description": "Empty object, or no body"
}
```

**Success example**

Recorded from test "E27 POST /tests/:id/attempts > [success] starts the timer and sends questions without correct answers":

```http
POST /api/v1/tests/6b130c17bb93836d034f14a0/attempts
```

Request body:

```json
{}
```

Response 201:

```json
{
  "data": {
    "attemptId": "6b130c17bb93836d034f14b9",
    "testId": "6b130c17bb93836d034f14a0",
    "title": "Test mx9cd5d114",
    "startedAt": "2026-12-04T18:53:11.672Z",
    "deadlineAt": "2026-12-04T19:03:11.672Z",
    "serverTime": "2026-12-04T18:53:11.672Z",
    "questions": [
      {
        "id": "6b130c17bb93836d034f14a1",
        "text": "Question 1",
        "options": [
          {
            "id": "6b130c17bb93836d034f14a2",
            "text": "Option 1.0"
          },
          {
            "id": "6b130c17bb93836d034f14a3",
            "text": "Option 1.1"
          },
          {
            "id": "6b130c17bb93836d034f14a4",
            "text": "Option 1.2"
          }
        ]
      },
      {
        "id": "6b130c17bb93836d034f14a5",
        "text": "Question 2",
        "options": [
          {
            "id": "6b130c17bb93836d034f14a6",
            "text": "Option 2.0"
          },
          {
            "id": "6b130c17bb93836d034f14a7",
            "text": "Option 2.1"
          },
          {
            "id": "6b130c17bb93836d034f14a8",
            "text": "Option 2.2"
          }
        ]
      },
      {
        "id": "6b130c17bb93836d034f14a9",
        "text": "Question 3",
        "options": [
          {
            "id": "6b130c17bb93836d034f14aa",
            "text": "Option 3.0"
          },
          {
            "id": "6b130c17bb93836d034f14ab",
            "text": "Option 3.1"
          },
          {
            "id": "6b130c17bb93836d034f14ac",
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
POST /api/v1/tests/6b130c17bb93836d034f14f1/attempts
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

Submit and score. **Access:** Bearer token with role `student`.

Scored on the server; any other field, such as a score, is rejected. Each `questionId` at most once; unanswered questions score 0. An answer that does not belong to the test gives `VALIDATION_ERROR` and the attempt stays open. Accepted until 30 s after the deadline; later the attempt is marked expired with score 0 (`ATTEMPT_EXPIRED`). 404 for another student's attempt.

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
POST /api/v1/attempts/6b130c17bb93836d034f158a/submit
```

Request body:

```json
{
  "answers": [
    {
      "questionId": "6b130c17bb93836d034f1572",
      "optionId": "6b130c17bb93836d034f1573"
    },
    {
      "questionId": "6b130c17bb93836d034f1576",
      "optionId": "6b130c17bb93836d034f1578"
    },
    {
      "questionId": "6b130c17bb93836d034f157a",
      "optionId": "6b130c17bb93836d034f157b"
    }
  ]
}
```

Response 200:

```json
{
  "data": {
    "attemptId": "6b130c17bb93836d034f158a",
    "testId": "6b130c17bb93836d034f1571",
    "testTitle": "Test mx9cd5ky23",
    "courseTitle": "Attempts course",
    "status": "submitted",
    "score": 2,
    "totalQuestions": 3,
    "percent": 67,
    "finishedAt": "2026-12-04T18:53:11.967Z",
    "questions": [
      {
        "id": "6b130c17bb93836d034f1572",
        "text": "Question 1",
        "selectedOptionId": "6b130c17bb93836d034f1573",
        "options": [
          {
            "id": "6b130c17bb93836d034f1573",
            "text": "Option 1.0",
            "isCorrect": true
          },
          {
            "id": "6b130c17bb93836d034f1574",
            "text": "Option 1.1",
            "isCorrect": false
          },
          {
            "id": "6b130c17bb93836d034f1575",
            "text": "Option 1.2",
            "isCorrect": false
          }
        ]
      },
      {
        "id": "6b130c17bb93836d034f1576",
        "text": "Question 2",
        "selectedOptionId": "6b130c17bb93836d034f1578",
        "options": [
          {
            "id": "6b130c17bb93836d034f1577",
            "text": "Option 2.0",
            "isCorrect": false
          },
          {
            "id": "6b130c17bb93836d034f1578",
            "text": "Option 2.1",
            "isCorrect": true
          },
          {
            "id": "6b130c17bb93836d034f1579",
            "text": "Option 2.2",
            "isCorrect": false
          }
        ]
      },
      {
        "id": "6b130c17bb93836d034f157a",
        "text": "Question 3",
        "selectedOptionId": "6b130c17bb93836d034f157b",
        "options": [
          {
            "id": "6b130c17bb93836d034f157b",
            "text": "Option 3.0",
            "isCorrect": false
          },
          {
            "id": "6b130c17bb93836d034f157c",
            "text": "Option 3.1",
            "isCorrect": false
          },
          {
            "id": "6b130c17bb93836d034f157d",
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
POST /api/v1/attempts/6b130c18bb93836d034f15be/submit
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

History. **Access:** Bearer token with role `student`.

Finished attempts (`submitted` or `expired`), newest start first, including those of deleted tests and courses.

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
      "attemptId": "6b130c18bb93836d034f168d",
      "testTitle": "History two",
      "courseTitle": "Attempts course",
      "status": "submitted",
      "score": 0,
      "totalQuestions": 3,
      "percent": 0,
      "finishedAt": "2026-12-04T18:53:12.308Z"
    },
    {
      "attemptId": "6b130c18bb93836d034f168c",
      "testTitle": "History one",
      "courseTitle": "Attempts course",
      "status": "submitted",
      "score": 3,
      "totalQuestions": 3,
      "percent": 100,
      "finishedAt": "2026-12-04T18:53:12.289Z"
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

One result. **Access:** Bearer token with role `student`.

The full review once finished. While the attempt runs, only `attemptId`, `testId`, `status` and `deadlineAt`. 404 for an unknown id or another student’s attempt.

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
GET /api/v1/me/attempts/6b130c18bb93836d034f16c1
```

Response 200:

```json
{
  "data": {
    "attemptId": "6b130c18bb93836d034f16c1",
    "testId": "6b130c18bb93836d034f16a8",
    "status": "in_progress",
    "deadlineAt": "2026-12-04T19:03:12.377Z"
  }
}
```

**Error example**

Recorded from test "E30 GET /me/attempts/:id > [security] another student gets 404 for my result":

```http
GET /api/v1/me/attempts/6b130c18bb93836d034f16f5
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

Liveness. **Access:** Public. No version or configuration details are returned.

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
| Documented responses | 200, 429, 503 |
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
