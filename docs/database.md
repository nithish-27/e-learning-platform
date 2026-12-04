# Database

MongoDB 8, run as a replica set (a single node locally) because starting an attempt and rotating a refresh token use transactions. Mongoose models live in `apps/api/src/modules/*/*.model.js`; `npm run db:indexes` creates every index listed here.

Global Mongoose settings: `strictQuery`, `sanitizeFilter` (operator objects in filters are rejected unless wrapped in `mongoose.trusted`) and `runValidators` on updates. Every collection has `createdAt` and `updatedAt`.

## Relationships

```mermaid
erDiagram
  users ||--o{ refreshtokens : "has sessions"
  users ||--o{ courses : "creates (admin)"
  users ||--o{ enrollments : "enrolls (student)"
  courses ||--o{ enrollments : ""
  courses ||--o{ tests : ""
  tests ||--o{ attempts : ""
  users ||--o{ attempts : "takes (student)"
```

Questions and options are embedded in `tests`; answers are embedded in `attempts`. Progress, scores per course and statistics are computed, not stored.

## Collections

### users

| Field | Type | Rules |
|---|---|---|
| name | string | 2 to 80 characters, trimmed |
| email | string | unique, lowercase, valid email, at most 254 |
| passwordHash | string | argon2id; never selected unless asked for |
| role | `admin` or `student` | immutable; registration always creates `student`, the admin comes from `npm run db:seed` |

Indexes: `{email: 1}` unique, `{role: 1}`.

### refreshtokens

| Field | Type | Rules |
|---|---|---|
| userId | ObjectId → users | required |
| familyId | string | one per login; reuse of a rotated token revokes the whole family |
| tokenHash | string | SHA-256 of the token; the token itself is only in the cookie |
| expiresAt | date | 7 days after issue by default |
| revokedAt | date or null | set on rotation, logout or reuse |

Indexes: `{tokenHash: 1}` unique, `{familyId: 1}`, `{expiresAt: 1}` with TTL 0 (MongoDB deletes expired tokens).

### courses

| Field | Type | Rules |
|---|---|---|
| title | string | 3 to 120 |
| description | string | 1 to 5000 |
| thumbnailPath | string or null | relative path under `UPLOAD_DIR`, served at `/uploads/...`; always an 800 × 450 WebP |
| status | `enabled` or `disabled` | default `disabled` |
| createdBy | ObjectId → users | immutable |
| deletedAt | date or null | soft delete |

Indexes: `{status: 1, deletedAt: 1}`.

A disabled course leaves the catalogue but stays visible, as unavailable, to students already enrolled. A deleted course disappears everywhere; its enrollments, tests and attempts stay so history and results remain readable.

### enrollments

| Field | Type | Rules |
|---|---|---|
| studentId | ObjectId → users | immutable |
| courseId | ObjectId → courses | immutable |
| enrolledAt | date | default now |

Indexes: `{studentId: 1, courseId: 1}` unique (no double enrollment), `{courseId: 1}`, `{enrolledAt: -1}`.

### tests

| Field | Type | Rules |
|---|---|---|
| courseId | ObjectId → courses | immutable |
| title | string | 3 to 120 |
| durationMinutes | integer | 1 to 300; cannot change once `hasAttempts` is true |
| status | `active` or `inactive` | default `inactive`; activation needs at least one question |
| hasAttempts | boolean | set when the first attempt starts, never reset; locks duration and questions |
| deletedAt | date or null | soft delete |
| questions | array, at most 100 | each `{_id, text (1 to 1000), options}` |
| questions.options | array of 2 to 6 | each `{_id, text (1 to 500), isCorrect}`; exactly one correct |

Indexes: `{courseId: 1, status: 1}`.

Student reads exclude `questions.options.isCorrect` in the query projection, so correct answers never leave the server while an attempt runs.

### attempts

| Field | Type | Rules |
|---|---|---|
| testId | ObjectId → tests | immutable |
| studentId | ObjectId → users | immutable |
| status | `in_progress`, `submitted` or `expired` | the last two are final |
| startedAt, deadlineAt | date | immutable; deadline = start + duration |
| submittedAt | date or null | null when expired |
| score | integer or null | computed on the server; 0 when expired |
| totalQuestions | integer | copied at start, 1 to 100 |
| answers | array of `{questionId, optionId}` | at most 100 |

Indexes: `{studentId: 1, testId: 1}` unique (one attempt per test), `{testId: 1}`, `{submittedAt: -1}`, `{status: 1, deadlineAt: 1}` (finding overdue attempts).

Submission is one conditional update filtered on `_id`, `studentId`, `status: 'in_progress'` and a deadline no more than 30 seconds past, so a double submit cannot score twice. Overdue attempts are marked `expired` before any read that shows them.

## Local data

- `docker compose up -d --wait` starts MongoDB with a named volume (`mongo-data`), bound to `127.0.0.1` only; it has no password and is for development.
- The API tests use the `elearn_test` database and empty it before each test; they refuse any database whose name does not end in `_test`.
- Uploaded thumbnails are files under `UPLOAD_DIR` (`./uploads` by default, git-ignored), not database documents.
