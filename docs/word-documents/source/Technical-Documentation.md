---
title: Technical Documentation
document_type: Technical Documentation
description: |
  Describes how the E-Learning Platform is built: architecture, technology, structure, modules, main workflows, security and operation.
  
  It is written for developers who will maintain or extend it.
product_service: E-Learning Platform
version: 1.0
date: 5 December 2026
company: E-Learning Platform
confidentiality: E-Learning Platform project documentation
---


# Overview

The platform is a web application where an administrator publishes courses and timed multiple-choice tests, and students enroll, take each test once and follow their progress. This document describes the code as it is on 5 December 2026. The longer design document in the repository records what was planned.

# System architecture

A single page web app talks to one server. The server is a modular monolith: one application, divided into a folder for each feature. In production the server also delivers the built web app, so both share one address.

```mermaid
flowchart LR
  P[Visitor, student, administrator] --> W[React single page app]
  W -->|JSON under /api/v1| A[Express API]
  A --> M[(MongoDB replica set)]
  A --> U[Uploads folder: course images]
  S[Shared validation package] -.-> W
  S -.-> A
```
Caption: System architecture

# Technology stack

Version numbers are the major versions declared in the package files.

| Area | Technology |
|---|---|
| Language and runtime | JavaScript, Node.js 24, npm workspaces |
| Web app | React 19, Vite 8, Tailwind CSS 4, daisyUI 5, TanStack Query 5, React Router 8 |
| Server | Express 5, Mongoose 9, Zod 4 |
| Database | MongoDB 8 replica set |
| Security libraries | jose (tokens), argon2 (password hashing), helmet, express-rate-limit |
| Files and logs | multer and sharp (images), pino (logs) |
| Testing | Vitest 5, Testing Library, MSW 3, supertest, Playwright |
| Delivery | Dockerfile, Docker Compose for the local database, GitHub Actions |

# Application structure

```
application/
  server/              Express API (@elearn/api)
    src/
      app.js             Middleware and routers
      server.js          Entry point: environment, database, HTTP server
      config/            Environment validation (the only reader of process.env)
      db/                Connection, index creation, admin seed
      docs/              OpenAPI document and the API reference route
      lib/               Errors, JWT, passwords, tokens, logging, pagination
      middleware/        Auth and roles, validation, errors, rate limits, uploads
      modules/           auth, users, courses, enrollments, tests, attempts, dashboard
      routes/            Admin and student routers
    test/                Backend tests (in-process, supertest)
    api-tests/           API tests over HTTP against the running server
  client/              React app (@elearn/web)
    src/
      app/               Router, layouts, route guards, error pages
      features/          auth, courses, tests, student, dashboard
      components/        Shared UI components
      hooks/, lib/       API client, formatting, error helpers
      test/              Test setup, mock API and test data
packages/
  shared/              Zod schemas and constants (@elearn/shared)
e2e/                   Playwright browser journeys
docs/                  Architecture, API and database documentation, plans, screenshots
docs/api/              OpenAPI file
postman/               Postman collection, environment and upload fixture
demo/                  Narrated demo videos, scripts and storyboards, and the recording tools
reports/               Generated test, coverage and API testing reports
scripts/               Report generators
docker-compose.yml     Local MongoDB
Dockerfile             Production image
```

# Modules

## Server modules

| Module | Responsibility |
|---|---|
| auth | Registration, login, refresh, logout, refresh token records |
| users | User model and what the API returns about a user |
| courses | Course management, student catalogue, course images |
| enrollments | Enrolling and the lists of enrolled students and courses |
| tests | Test authoring, questions, activation |
| attempts | Starting, timing, scoring, history and results |
| dashboard | Administrator statistics, student dashboard, progress |

## Web app areas

| Folder | Responsibility |
|---|---|
| app | Router, layouts, role guards, error pages, shared providers |
| features/auth | Sign in, registration, session state |
| features/courses | Administrator course screens |
| features/tests | Administrator test screens and student test taking |
| features/student | Dashboard, catalogue, course detail, my courses |
| features/dashboard | Administrator dashboard |
| components, hooks, lib | Shared screen parts, API client, formatting and error helpers |

## Screens and access

| Role | Paths |
|---|---|
| Visitor | /login, /register |
| Student | /student, /student/courses, /student/my-courses, /student/tests, /student/history, plus course, test attempt and result pages |
| Administrator | /admin, /admin/courses, /admin/tests and their create, detail and edit pages |

# Request handling

Every request passes the same steps in order. A failed step ends the request with the common error format.

![Path of a protected request through the server](diagrams/request.png)

# Authentication and sessions

Login returns a short-lived access token, kept in the browser's memory only. A refresh token sits in a protected cookie and is replaced on every use. When a request is refused because the token expired, the web app refreshes once and repeats the request. Browser tabs take turns, so a replaced cookie is not reused. Reusing an old refresh token ends that session.

```mermaid
sequenceDiagram
  participant B as Browser
  participant A as API
  participant D as MongoDB
  B->>A: Log in with email and password (E02)
  A->>D: Check password hash, store refresh token hash
  A-->>B: Access token and refresh cookie
  B->>A: Request with Bearer access token
  A-->>B: Data, or 401 when the token has expired
  B->>A: Refresh with cookie and Origin header (E03)
  A->>D: Revoke old refresh token, store the new one
  A-->>B: New access token and new cookie
```
Caption: Login, authenticated request and token refresh

# Main workflows

## Administrator

![Administrator workflow](diagrams/admin.png)

## Student test attempt

The server sets the deadline when the attempt starts and scores the answers itself. An attempt left past its deadline is closed with a score of zero.

```mermaid
sequenceDiagram
  participant S as Student
  participant A as API
  participant D as MongoDB
  S->>A: Start or resume (E27)
  A->>D: Check enrollment, create one attempt with a deadline
  A-->>S: Questions without correct answers
  S->>A: Submit answers (E28)
  A->>D: Score and save once, within the deadline plus 30 seconds
  A-->>S: Score
  S->>A: Read result (E30)
  A-->>S: Result with correct answers
```
Caption: Taking a test

# Implementation rules

| Topic | Implementation |
|---|---|
| Validation | The same Zod schemas check forms in the browser and requests on the server; unknown fields are rejected |
| One attempt per test | A unique database index; a second start returns the existing attempt |
| Scoring | One mark for each correct option; unanswered questions score zero |
| Time limit | Server deadline with a 30 second grace period for submission |
| Progress | Finished tests over tests the student can take or has attempted; computed on each request |
| Course images | JPEG, PNG or WebP up to 2 MB, re-encoded to 800 by 450 WebP under a random name |
| Limits | Up to 100 questions in a test, 2 to 6 options each, duration up to 300 minutes, page size up to 100 |
| Errors | One error format with a code, message and field details; no internal detail is sent |
| Logging | Structured logs with a request id; sensitive values are redacted |

# Security

| Control | Detail |
|---|---|
| Passwords | Stored only as Argon2id hashes |
| Roles | Guards on administrator and student routers; registration creates students only |
| Cross-site request forgery | Refresh and logout accept only the app's own origin; the cookie is HttpOnly, Secure and SameSite Strict |
| Rate limits | Per address in 15 minute windows: 300 overall, 10 login, 10 register, 60 refresh |
| Headers | helmet with a content security policy |
| Database queries | Query operators in input are rejected |
| Correct answers | Not sent to a student before submission |

# Running and delivery

## Local setup

| Step | Command |
|---|---|
| Install | npm ci |
| Configure | Copy .env.example to .env and fill it in |
| Start database | docker compose up -d --wait |
| Create indexes | npm run db:indexes |
| Create administrator | npm run db:seed |
| Run both applications | npm run dev |
| Run tests | npm test |

## Configuration

Read from .env at the repository root by the API scripts (dev, start, db:indexes, db:seed) and validated at startup by application/server/src/config/env.js. Never commit .env.

| Variable                        | Required      | Default     | Description                                                                                                        |
| ------------------------------- | ------------- | ----------- | ------------------------------------------------------------------------------------------------------------------ |
| NODE_ENV                      | yes           |             | development, test or production                                                                              |
| PORT                          | no            | 4000      | API port                                                                                                           |
| APP_ORIGIN                    | yes           |             | Origin of the web app, such as http://localhost:5173. The refresh and logout endpoints accept only this Origin |
| MONGODB_URI                   | yes           |             | For example mongodb://127.0.0.1:27017/elearn?directConnection=true                                               |
| JWT_ACCESS_SECRET             | yes           |             | At least 32 characters; signs access tokens                                                                        |
| ACCESS_TOKEN_TTL              | no            | 15m       | Access token lifetime                                                                                              |
| REFRESH_TOKEN_TTL_DAYS        | no            | 7         | Refresh token lifetime in days                                                                                     |
| UPLOAD_DIR                    | in production | ./uploads | Folder for course thumbnails                                                                                       |
| LOG_LEVEL                     | no            | info      | fatal, error, warn, info, debug, trace or silent                                                     |
| ADMIN_EMAIL, ADMIN_PASSWORD | for db:seed |             | The administrator account the seed creates; password 8 to 128 characters                                           |

An empty value counts as not set. If a variable is missing or invalid, the API prints its name (never its value) and exits.

## Production and continuous integration

The Dockerfile builds the web app and runs the server as an unprivileged user, with a volume for uploads. HTTPS is required because of the secure cookie. The workflow on GitHub installs, lints, checks formatting, starts the database, tests, builds and audits dependencies.

# Known limitations

| Item | State |
|---|---|
| Deployment | Not done. No hosted environment exists. |
| Continuous integration | No pull request has had a fully passing run. |
| Dependency audit | cross-spawn (critical) and minimatch (low) are open. |
| Rate limit counters | Held in memory in each process; several instances would need a shared store. |
| Build size | The build at delivery warned that the main file was over 500 kB. |
| Architecture images | The files in docs/architecture were drawn before the backend was built and still mark parts as not built. The diagrams in this document are drawn from the current code. |
| Developer review | Pending for the AI-generated code and documents. |


# Glossary

| Term | Meaning |
|---|---|
| API | The server interface that the web app calls over HTTP. |
| Endpoint | One method and path of the API. Numbered E01 to E31. |
| JWT access token | A signed, short-lived proof of who is calling, sent with each request. |
| Refresh token | A longer-lived random value in a protected cookie, used to get a new access token. |
| Soft delete | The record is marked as deleted and hidden, but kept. |
| Collection | A MongoDB group of documents, similar to a table. |
