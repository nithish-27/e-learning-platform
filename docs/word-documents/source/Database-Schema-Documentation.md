---
title: Database Schema Documentation
document_type: Database Documentation
description: |
  Describes the MongoDB collections of the E-Learning Platform: fields, data types, relationships, validation, indexes and integrity rules.
  
  It is written for developers and anyone who maintains the data.
product_service: E-Learning Platform
version: 1.0
date: 5 December 2026
company: E-Learning Platform
confidentiality: E-Learning Platform project documentation
---


# Overview of the data

The platform stores its data in six collections. Questions and answer options are kept inside the test they belong to, and a student's answers are kept inside the attempt. Course images are files on disk, not database records.

```mermaid
flowchart LR
  U[users] -->|sessions| R[refreshtokens]
  U -->|admin creates| C[courses]
  U -->|student enrolls| E[enrollments]
  C --> E
  C -->|contains| T[tests with embedded questions]
  U -->|student takes| A[attempts with embedded answers]
  T --> A
```
Caption: How the six collections relate (one to many in the arrow direction)

The field tables and indexes below were checked against the six model files in the server source.

# Database setup


| Topic | Implementation |
|---|---|
| Database | MongoDB 8.0, accessed with Mongoose 9 |
| Topology | A replica set (a single node locally, see docker-compose.yml). Starting an attempt and rotating a refresh token run in transactions, which need one |
| Collections | users, refreshtokens, courses, enrollments, tests, attempts |
| Common fields | Every document has _id (ObjectId), createdAt and updatedAt (set by Mongoose timestamps) and __v (Mongoose version key) |
| Global settings (db/connect.js) | strictQuery; sanitizeFilter (query operators in filters are rejected unless wrapped in mongoose.trusted()); runValidators on updates; autoIndex off in production |
| Validation layers | Zod schemas in packages/shared validate every request first; the Mongoose rules below are the second line |
| Deletion | Courses and tests are soft deleted (deletedAt). Users, enrollments and attempts are never deleted by the application. Refresh tokens are removed by a TTL index |

# Relationship diagram


PK is _id, FK an ObjectId reference (MongoDB has no foreign keys; the services check references), UK a unique field. Questions, options and answers are embedded documents.

```mermaid
erDiagram
  direction LR
  users ||--o{ refreshtokens : "has sessions"
  users ||--o{ courses : "creates (admin)"
  users ||--o{ enrollments : "enrolls (student)"
  courses ||--o{ enrollments : "has"
  users {
    ObjectId _id PK
    string name
    string email UK
    string passwordHash
    string role
  }
  refreshtokens {
    ObjectId _id PK
    ObjectId userId FK
    string familyId
    string tokenHash UK
    date expiresAt
    date revokedAt
  }
  courses {
    ObjectId _id PK
    string title
    string description
    string thumbnailPath
    string status
    ObjectId createdBy FK
    date deletedAt
  }
  enrollments {
    ObjectId _id PK
    ObjectId studentId FK
    ObjectId courseId FK
    date enrolledAt
  }
```
Caption: Accounts, sessions, courses and enrollments

```mermaid
erDiagram
  direction LR
  courses ||--o{ tests : "contains"
  tests ||--o{ questions : "embeds"
  questions ||--|{ options : "embeds"
  courses {
    ObjectId _id PK
    string title
    string description
    string thumbnailPath
    string status
    ObjectId createdBy FK
    date deletedAt
  }
  tests {
    ObjectId _id PK
    ObjectId courseId FK
    string title
    int durationMinutes
    string status
    boolean hasAttempts
    date deletedAt
  }
  questions {
    ObjectId _id PK
    string text
  }
  options {
    ObjectId _id PK
    string text
    boolean isCorrect
  }
```
Caption: Tests with embedded questions and options

```mermaid
erDiagram
  direction LR
  users ||--o{ attempts : "takes (student)"
  tests ||--o{ attempts : "receives"
  attempts ||--o{ answers : "embeds"
  users {
    ObjectId _id PK
    string name
    string email UK
    string passwordHash
    string role
  }
  tests {
    ObjectId _id PK
    ObjectId courseId FK
    string title
    int durationMinutes
    string status
    boolean hasAttempts
    date deletedAt
  }
  attempts {
    ObjectId _id PK
    ObjectId testId FK
    ObjectId studentId FK
    string status
    date startedAt
    date deadlineAt
    date submittedAt
    int score
    int totalQuestions
  }
  answers {
    ObjectId questionId FK
    ObjectId optionId FK
  }
```
Caption: Attempts with embedded answers


Two pairs are unique: enrollments (studentId, courseId) and attempts (studentId, testId).

# Collections


Field tables omit _id, createdAt, updatedAt and __v, which every document has. "Required" is the Mongoose required rule.

## users


Accounts of both roles. Model: User, modules/users/user.model.js.

| Field | Type | Required | Default | Validation and notes |
|---|---|---|---|---|
| name | String | yes | | Trimmed, 2 to 80 characters |
| email | String | yes | | Trimmed, lowercased, at most 254 characters, must match ^[^\s@]+@[^\s@]+\.[^\s@]+$; **unique** |
| passwordHash | String | yes | | Argon2id encoded hash. select: false: never returned by a query unless asked for with +passwordHash |
| role | String | yes | student | admin or student; **immutable** |

Rules:

- Registration (E01) always creates a student. The only admin comes from npm run db:seed, which upserts ADMIN_EMAIL with the name Administrator; a second run changes nothing.
- There is no update or delete function for users.

Example:

```
{
  "_id": { "$oid": "6750a1000000000000000001" },
  "name": "Asha Rao",
  "email": "asha@example.test",
  "passwordHash": "<argon2id hash>",
  "role": "student",
  "createdAt": { "$date": "2026-12-04T09:00:00.000Z" },
  "updatedAt": { "$date": "2026-12-04T09:00:00.000Z" }
}
```

## refreshtokens


One document per issued refresh token. Model: RefreshToken, modules/auth/refreshToken.model.js.

| Field | Type | Required | Default | Validation and notes |
|---|---|---|---|---|
| userId | ObjectId → users | yes | | Owner of the session |
| familyId | String | yes | | A UUID created at login and kept through every rotation of that login |
| tokenHash | String | yes | | SHA-256 hex of the token; the token itself exists only in the browser cookie; **unique** |
| expiresAt | Date | yes | | Issue time plus REFRESH_TOKEN_TTL_DAYS (7 by default); TTL index |
| revokedAt | Date or null | no | null | Set on rotation, logout or reuse |

Rules:

- Refresh (E03) revokes the presented token and inserts its replacement in one transaction.
- Presenting a token that is already revoked revokes every token of its family (reuse detection). Logout (E04) does the same for the current family.
- MongoDB deletes a document once expiresAt has passed (TTL index with expireAfterSeconds: 0).

## courses


Model: Course, modules/courses/course.model.js.

| Field | Type | Required | Default | Validation and notes |
|---|---|---|---|---|
| title | String | yes | | Trimmed, 3 to 120 characters; titles may repeat |
| description | String | yes | | Trimmed, 1 to 5000 characters, plain text |
| thumbnailPath | String or null | no | null | Path relative to UPLOAD_DIR, such as courses/9f3c1a7e2b4d4c0e.webp; served at /uploads/<path>. Always an 800 × 450 WebP written by the server |
| status | String | yes | disabled | enabled or disabled |
| createdBy | ObjectId → users | yes | | The admin who created it; **immutable** |
| deletedAt | Date or null | no | null | Soft delete |

Rules:

- A disabled course leaves the catalogue and accepts no new enrollments or attempts. Students already enrolled still see it, marked unavailable.
- A deleted course disappears from every list. Its enrollments, tests and attempts are kept, so history and results stay readable, and running attempts can still be submitted.
- Replacing the thumbnail writes the new file before updating the document, then removes the old file. The file is kept when the course is deleted.

## enrollments


The many-to-many link between students and courses. Model: Enrollment, modules/enrollments/enrollment.model.js.

| Field | Type | Required | Default | Validation and notes |
|---|---|---|---|---|
| studentId | ObjectId → users | yes | | From the access token; **immutable** |
| courseId | ObjectId → courses | yes | | **immutable** |
| enrolledAt | Date | yes | now | |

Rules:

- One enrollment per student and course (unique index). A duplicate insert fails with error 11000, which the API returns as 409 ALREADY_ENROLLED.
- Enrolling requires a course that exists, is enabled and is not deleted (checked by the service).
- There is no unenroll function.

## tests


Timed multiple-choice tests with their questions embedded. Model: Test, modules/tests/test.model.js.

| Field | Type | Required | Default | Validation and notes |
|---|---|---|---|---|
| courseId | ObjectId → courses | yes | | **immutable** |
| title | String | yes | | Trimmed, 3 to 120 characters |
| durationMinutes | Number | yes | | Whole number, 1 to 300 |
| status | String | yes | inactive | active or inactive |
| hasAttempts | Boolean | yes | false | Set to true by the first attempt start; never reset |
| deletedAt | Date or null | no | null | Soft delete |
| questions | Array of question | no | empty list | At most 100 |

Embedded question (has its own _id):

| Field | Type | Required | Default | Validation and notes |
|---|---|---|---|---|
| _id | ObjectId | | generated | Kept when the admin edits the question and sends its id |
| text | String | yes | | Trimmed, 1 to 1000 characters |
| options | Array of option | | | 2 to 6 options, exactly one with isCorrect: true |

Embedded option (has its own _id):

| Field | Type | Required | Default | Validation and notes |
|---|---|---|---|---|
| _id | ObjectId | | generated | Kept on edit, as for questions |
| text | String | yes | | Trimmed, 1 to 500 characters |
| isCorrect | Boolean | yes | false | |

Rules:

- A test is created inactive with no questions. Activating needs at least one question; emptying the questions of an active test is refused.
- Once hasAttempts is true, durationMinutes and questions cannot change (409 TEST_LOCKED). The title and status still can.
- Student queries exclude questions.options.isCorrect in the projection, so correct answers never leave the server while an attempt runs.
- Deactivating or deleting a test does not stop running attempts.

Example:

```
{
  "_id": { "$oid": "6750a1000000000000000030" },
  "courseId": { "$oid": "6750a1000000000000000010" },
  "title": "Functions quiz",
  "durationMinutes": 15,
  "status": "active",
  "hasAttempts": true,
  "deletedAt": null,
  "questions": [
    {
      "_id": { "$oid": "6750a1000000000000000031" },
      "text": "Which keyword declares a constant?",
      "options": [
        { "_id": { "$oid": "6750a1000000000000000032" }, "text": "const", "isCorrect": true },
        { "_id": { "$oid": "6750a1000000000000000033" }, "text": "var", "isCorrect": false }
      ]
    }
  ]
}
```

## attempts


One student's single attempt at one test. Model: Attempt, modules/attempts/attempt.model.js.

| Field | Type | Required | Default | Validation and notes |
|---|---|---|---|---|
| testId | ObjectId → tests | yes | | **immutable** |
| studentId | ObjectId → users | yes | | From the access token; **immutable** |
| status | String | yes | in_progress | in_progress, submitted or expired |
| startedAt | Date | yes | | Server time at start; **immutable** |
| deadlineAt | Date | yes | | startedAt + durationMinutes; **immutable** |
| submittedAt | Date or null | no | null | Set on submission only |
| score | Number or null | no | null | At least 0. Computed by the server; 0 when expired |
| totalQuestions | Number | yes | | Number of questions at start, 1 to 100 |
| answers | Array of answer | no | empty list | At most 100 |

Embedded answer (no _id):

| Field | Type | Required | Notes |
|---|---|---|---|
| questionId | ObjectId | yes | A question of the attempt's test |
| optionId | ObjectId | yes | An option of that question |

Rules:

- One attempt per student and test (unique index). Two parallel starts create one attempt; the second request returns it.
- in_progress changes to submitted or expired; both are final.
- A submission is accepted until 30 seconds after deadlineAt. Overdue attempts are marked expired with score: 0 before any read that shows them (lists, results, dashboards, statistics).
- The API checks that each answer belongs to the test and that each question is answered at most once; unanswered questions score 0.
- Results show finishedAt = submittedAt, or deadlineAt for an expired attempt.

Example:

```
{
  "_id": { "$oid": "6750a1000000000000000040" },
  "testId": { "$oid": "6750a1000000000000000030" },
  "studentId": { "$oid": "6750a1000000000000000001" },
  "status": "submitted",
  "startedAt": { "$date": "2026-12-04T09:20:00.000Z" },
  "deadlineAt": { "$date": "2026-12-04T09:35:00.000Z" },
  "submittedAt": { "$date": "2026-12-04T09:28:00.000Z" },
  "score": 1,
  "totalQuestions": 1,
  "answers": [
    {
      "questionId": { "$oid": "6750a1000000000000000031" },
      "optionId": { "$oid": "6750a1000000000000000032" }
    }
  ]
}
```

# Indexes


Declared on the schemas and created by npm run db:indexes (which never drops an index). This list matches getIndexes() on a database built by the application; every collection also has the default _id index.

| Collection | Index | Options | Used for |
|---|---|---|---|
| users | { email: 1 } | unique | Login; duplicate registration |
| users | { role: 1 } | | Counting students |
| refreshtokens | { tokenHash: 1 } | unique | Finding the presented token |
| refreshtokens | { familyId: 1 } | | Revoking a family |
| refreshtokens | { expiresAt: 1 } | TTL, expireAfterSeconds: 0 | Removing expired tokens |
| courses | { status: 1, deletedAt: 1 } | | Catalogue |
| courses | { deletedAt: 1, createdAt: -1, _id: -1 } | | Admin course list and count |
| enrollments | { studentId: 1, courseId: 1 } | unique | No double enrollment; a student's courses |
| enrollments | { courseId: 1 } | | Roster; enrollment counts |
| enrollments | { enrolledAt: -1, _id: -1 } | | Recent enrollments on the admin dashboard |
| tests | { courseId: 1, status: 1 } | | Tests of a course; available tests |
| tests | { deletedAt: 1, createdAt: -1, _id: -1 } | | Admin test list and count |
| attempts | { studentId: 1, testId: 1 } | unique | One attempt per test; a student's history |
| attempts | { testId: 1 } | | Attempts of a test |
| attempts | { status: 1, submittedAt: -1, _id: -1 } | | Recent submissions on the admin dashboard |
| attempts | { status: 1, deadlineAt: 1 } | | Finding overdue attempts |

# Data integrity


| Concern | How it is enforced |
|---|---|
| Unique email | Unique index on the lowercased email; 409 EMAIL_TAKEN |
| Duplicate enrollment | Unique index; 409 ALREADY_ENROLLED |
| One attempt per test | Unique index; a losing parallel start reads and returns the existing attempt |
| Double submission | One conditional update filtered on _id, studentId, status: 'in_progress' and the deadline plus 30 seconds, so only one submission can score |
| Starting versus editing a test | Starting sets hasAttempts: true on an active, non-deleted test and inserts the attempt in one transaction; question and duration edits filter on hasAttempts: false, so one side fails cleanly |
| Activating versus emptying | Activation filters on questions.0 existing; saving an empty list filters on status: 'inactive' |
| Refresh token rotation | Transaction: revoke the old token (filter revokedAt: null) and insert the new one |
| Correct answers | Read only by admin endpoints and by results of finished attempts |
| Ownership | The student id comes from the access token and is part of every attempt and enrollment filter |
| Fields clients cannot set | role, createdBy, courseId (after creation), deletedAt, hasAttempts, score, status of attempts: the strict Zod schemas reject them |
| History after deletion | Courses and tests are only soft deleted, so results still resolve their titles |

# Data that is not stored


- **Progress, scores per course and statistics** are computed on each request from enrollments, tests and attempts.
- **Thumbnails** are files under UPLOAD_DIR (./uploads by default, git-ignored), not database documents.
- **Access tokens** are signed JWTs and are not stored; only refresh token hashes are.

# Local setup and maintenance


| Task | Command |
|---|---|
| Start MongoDB (single-node replica set rs0, bound to 127.0.0.1, data in the mongo-data volume, no password: development only) | docker compose up -d --wait |
| Create the indexes | npm run db:indexes |
| Create the admin account from ADMIN_EMAIL and ADMIN_PASSWORD | npm run db:seed |

Databases used by the project:

| Database | Used by |
|---|---|
| Set by MONGODB_URI (elearn in .env.example) | Development server |
| elearn_test | Backend tests (npm run test:api); emptied before every test |
| elearn_api_test | API (HTTP) tests (npm run api:test); dropped and re-created for every test file |

Both test helpers refuse any database whose name does not end in _test.


# Glossary

| Term | Meaning |
|---|---|
| Collection | A MongoDB group of documents, similar to a table. |
| Soft delete | The record is marked as deleted and hidden, but kept. |
| Refresh token | A longer-lived random value in a protected cookie, used to get a new access token. |
