# E-Learning Platform

A web application where an administrator publishes courses and timed multiple-choice tests, and students enroll, take each test once and follow their progress. Tests are timed and scored on the server, and correct answers are revealed only after submission.

![Student dashboard](docs/screenshots/08-student-dashboard.png)

## Contents

- [Key features](#key-features)
- [Technology stack](#technology-stack)
- [Architecture](#architecture)
- [Folder structure](#folder-structure)
- [Getting started](#getting-started)
- [Environment variables](#environment-variables)
- [Development commands](#development-commands)
- [Testing](#testing)
- [Demo videos](#demo-videos)
- [API documentation and Swagger](#api-documentation-and-swagger)
- [Production](#production)
- [Git workflow](#git-workflow)
- [Documentation index](#documentation-index)

## Key features

**Administrator**

- Create, edit, enable, disable and delete courses, each with a thumbnail image.
- See which students enrolled in each course.
- Build tests of up to 100 multiple-choice questions (2 to 6 options, one correct), set a duration, and activate or deactivate them. Questions and the duration lock once a student has started the test.
- Dashboard with totals of students, courses, tests and attempts, plus the latest enrollments and submissions.

**Student**

- Register, log in and stay logged in across page reloads (rotating refresh token in an HttpOnly cookie).
- Browse the course catalogue and enroll.
- Take each active test once, with a countdown timer. Answers are scored on the server, and an attempt left past its deadline is closed with score 0.
- Review each result with the correct answers, see the history of results, and track progress per course on the dashboard.

**Platform**

- Role-based access on every endpoint, strict input validation shared by the frontend and the API, rate limiting, security headers, and soft deletes that keep results readable.
- Responsive interface, usable on phones.

## Technology stack

| Part                            | Technology                                                                                                                         |
| ------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------- |
| Frontend (`application/client`) | React 19, Vite, Tailwind CSS 4, daisyUI 5, Radix Dialog, Motion, TanStack Query 5, React Router                                    |
| Backend (`application/server`)  | Node.js 24, Express 5, Mongoose 9, Zod 4, jose (JWT), argon2id, multer and sharp (images), pino (logs), helmet, express-rate-limit |
| Database                        | MongoDB 8 as a replica set (transactions need one); a single node locally through Docker                                           |
| Shared (`packages/shared`)      | Zod schemas, constants and error codes used by both sides                                                                          |
| API reference                   | OpenAPI 3.1 built with zod-openapi from the shared schemas, shown by Scalar                                                        |
| Tests                           | Vitest, Testing Library, MSW, supertest, Playwright                                                                                |

## Architecture

```mermaid
flowchart LR
  browser["Browser: React app"] -->|"HTTPS: /api/v1, Bearer token<br/>refresh cookie on /api/v1/auth"| api["Express API"]
  api --> mongo[("MongoDB")]
  api --> uploads[["Uploads folder: course thumbnails"]]
  shared["packages/shared: Zod schemas"] -.-> browser
  shared -.-> api
```

- A single-page React app talks to a JSON REST API under `/api/v1`. In development Vite serves the app on port 5173 and proxies `/api` and `/uploads` to the API on port 4000. In production the API also serves the built app, so both share one origin.
- The API is a modular monolith: one folder per feature in `application/server/src/modules` (auth, users, courses, enrollments, tests, attempts, dashboard), each with routes, services, a model and serializers. Role guards sit on the admin and student routers.
- Authentication uses a short-lived access token (JWT, 15 minutes) sent as a Bearer header, and a refresh token in an HttpOnly, Secure, SameSite=Strict cookie that rotates on every use. Reusing a rotated token revokes the session.
- The same Zod schemas validate forms in the browser and requests on the server.

The full design is in [docs/system-architecture.md](docs/system-architecture.md), with diagrams in [docs/architecture/](docs/architecture/).

## Folder structure

```text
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

## Getting started

### Prerequisites

- Node.js **24.15 or newer** (see `.nvmrc`; `engine-strict` is on, so older versions refuse to install).
- Docker, for the local MongoDB. Any MongoDB 8 replica set works too.

### 1. Install the dependencies

```bash
npm ci
```

### 2. Configure the environment

```bash
cp .env.example .env
```

Fill in `.env` as described in [Environment variables](#environment-variables). For local use, the defaults in the file's comments work. Generate a value for `JWT_ACCESS_SECRET`:

```bash
node -e "console.log(require('node:crypto').randomBytes(32).toString('base64url'))"
```

### 3. Set up the database

Start MongoDB. The health check initialises the replica set on the first run.

```bash
docker compose up -d --wait
```

Create the indexes:

```bash
npm run db:indexes
```

Create the administrator account from `ADMIN_EMAIL` and `ADMIN_PASSWORD`. Running it again changes nothing.

```bash
npm run db:seed
```

### 4. Start the backend and the frontend

Both together, the API on port 4000 and the web app on port 5173:

```bash
npm run dev
```

Or each in its own terminal. Backend only (restarts on changes):

```bash
npm run dev -w @elearn/api
```

Frontend only:

```bash
npm run dev -w @elearn/web
```

Open http://localhost:5173. Log in with the administrator account, or register as a student. Students can only register themselves; the administrator comes from the seed.

### Frontend without a backend

```bash
npm run dev:mock
```

This serves the interface against an in-browser mock API, with no database. Its demo accounts exist only in the mock: `admin@example.test` / `demo-admin-pass` and `student@example.test` / `demo-student-pass` (defined in `application/client/src/test/mockData.js`). The real API has no demo accounts; its administrator is whatever you set in `.env`.

## Environment variables

Read from `.env` at the repository root by the API scripts (`dev`, `start`, `db:indexes`, `db:seed`) and validated at startup by `application/server/src/config/env.js`. Never commit `.env`.

| Variable                        | Required      | Default     | Description                                                                                                        |
| ------------------------------- | ------------- | ----------- | ------------------------------------------------------------------------------------------------------------------ |
| `NODE_ENV`                      | yes           |             | `development`, `test` or `production`                                                                              |
| `PORT`                          | no            | `4000`      | API port                                                                                                           |
| `APP_ORIGIN`                    | yes           |             | Origin of the web app, such as `http://localhost:5173`. The refresh and logout endpoints accept only this `Origin` |
| `MONGODB_URI`                   | yes           |             | For example `mongodb://127.0.0.1:27017/elearn?directConnection=true`                                               |
| `JWT_ACCESS_SECRET`             | yes           |             | At least 32 characters; signs access tokens                                                                        |
| `ACCESS_TOKEN_TTL`              | no            | `15m`       | Access token lifetime                                                                                              |
| `REFRESH_TOKEN_TTL_DAYS`        | no            | `7`         | Refresh token lifetime in days                                                                                     |
| `UPLOAD_DIR`                    | in production | `./uploads` | Folder for course thumbnails                                                                                       |
| `LOG_LEVEL`                     | no            | `info`      | `fatal`, `error`, `warn`, `info`, `debug`, `trace` or `silent`                                                     |
| `ADMIN_EMAIL`, `ADMIN_PASSWORD` | for `db:seed` |             | The administrator account the seed creates; password 8 to 128 characters                                           |

An empty value counts as not set. If a variable is missing or invalid, the API prints its name (never its value) and exits.

## Development commands

| Command                | What it does                                                                     |
| ---------------------- | -------------------------------------------------------------------------------- |
| `npm run dev`          | API and web app in watch mode                                                    |
| `npm run dev:mock`     | Web app against the in-browser mock API                                          |
| `npm run build`        | Production build of the web app (`application/client/dist`)                      |
| `npm start`            | Start the API without watching (serves the built app when `NODE_ENV=production`) |
| `npm run db:indexes`   | Create the database indexes (never drops any)                                    |
| `npm run db:seed`      | Create the administrator account                                                 |
| `npm run docs:openapi` | Regenerate `docs/api/openapi.json`                                               |
| `npm run lint`         | ESLint                                                                           |
| `npm run format`       | Format with Prettier                                                             |
| `npm run format:check` | Check formatting                                                                 |

## Testing

MongoDB must be running (`docker compose up -d --wait`) for the backend and API tests. They use their own databases, `elearn_test` and `elearn_api_test`, and refuse any database whose name does not end in `_test`. No test reads `.env` or touches development or production data.

| Command                   | What it runs                                                                                                                                                               |
| ------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `npm test`                | Frontend and backend tests                                                                                                                                                 |
| `npm run test:web`        | Frontend tests (Vitest, Testing Library, MSW)                                                                                                                              |
| `npm run test:api`        | Backend tests (Vitest, supertest)                                                                                                                                          |
| `npm run coverage:web`    | Frontend tests with coverage                                                                                                                                               |
| `npm run coverage:api`    | Backend tests with coverage                                                                                                                                                |
| `npm run api:test`        | API tests over HTTP against a freshly started server; add file names to run some, such as `npm run api:test -- auth`                                                       |
| `npm run test:report`     | All three suites with coverage, then the combined report and the test case sheet                                                                                           |
| `npm run api:test:report` | API tests, then the API testing report and reference                                                                                                                       |
| `npm run test:e2e`        | Browser journeys with Playwright. Needs `npm run dev` running, `ADMIN_EMAIL` and `ADMIN_PASSWORD` exported in the shell, and a browser (`npx playwright install chromium`) |

Test reports:

| Report                                           | Location                                                                                  |
| ------------------------------------------------ | ----------------------------------------------------------------------------------------- |
| Combined summary (all suites, coverage)          | [reports/summary.md](reports/summary.md), `reports/summary.html`                          |
| Test case sheet                                  | [reports/test-cases.csv](reports/test-cases.csv)                                          |
| JUnit XML and JSON results                       | `reports/web/`, `reports/api/`, `reports/api-testing/`                                    |
| Coverage HTML (generated locally, not committed) | `reports/web/coverage/index.html`, `reports/api/coverage/index.html`                      |
| API testing report                               | [reports/api-testing/api-test-report.md](reports/api-testing/api-test-report.md), `.html` |

[docs/testing.md](docs/testing.md) explains every suite, command, report and coverage figure.

## Demo videos

[demo/README.md](demo/README.md) lists 11 narrated demo videos (1920 x 1080, about 20 minutes in total), recorded from the running application: an overview, four administrator videos, four student videos, an end-to-end workflow and a technical demonstration. Each video folder also has its explanation, narration script, storyboard, recording checklist and subtitles. The tools that recorded them are in [demo/tools/](demo/tools/README.md).

## API documentation and Swagger

| Resource                                                            | Location                                                                                                                                                                                                                                                                                 |
| ------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| API documentation (every endpoint, with examples, errors and rules) | [docs/api-documentation.md](docs/api-documentation.md)                                                                                                                                                                                                                                   |
| Interactive reference (Swagger/OpenAPI UI)                          | http://localhost:4000/api/docs                                                                                                                                                                                                                                                           |
| OpenAPI 3.1 document                                                | http://localhost:4000/api/openapi.json, and the committed copy [docs/api/openapi.json](docs/api/openapi.json)                                                                                                                                                                            |
| Postman collection, environment and guide                           | [postman/E-Learning-Platform.postman_collection.json](postman/E-Learning-Platform.postman_collection.json), [postman/E-Learning-Platform.postman_environment.json](postman/E-Learning-Platform.postman_environment.json), [docs/postman-testing-guide.md](docs/postman-testing-guide.md) |
| Database schema                                                     | [docs/database-schema.md](docs/database-schema.md)                                                                                                                                                                                                                                       |

Using the interactive reference:

1. Start the API in development (`npm run dev`). The reference is not served when `NODE_ENV=production`.
2. Open http://localhost:4000/api/docs. It is also reachable through the web dev server at http://localhost:5173/api/docs. The page loads its viewer script from `cdn.jsdelivr.net`, so the browser needs internet access.
3. Call **E02 Log in**, copy `accessToken` from the response, choose **Bearer** under Authentication, and paste the token. Requests sent from the page then run against your local API.

The document is built in `application/server/src/docs/openapi.js` from the same Zod schemas the routes validate with, and `application/server/test/openapi.test.js` checks every example in it against its schema. After changing an endpoint, update that file and run `npm run docs:openapi`.

To use Postman, import the collection and environment from `postman/`, set `adminEmail` and `adminPassword`, and run the collection in order. [docs/postman-testing-guide.md](docs/postman-testing-guide.md) explains setup, authentication, the run order and running it from the command line.

![API reference](docs/screenshots/api-reference.png)

## Production

```bash
npm run build
```

```bash
NODE_ENV=production npm start
```

In production the API serves the built frontend from the same origin, needs `UPLOAD_DIR` set to a persistent folder, skips automatic index creation (run `npm run db:indexes`), and must run behind HTTPS because the refresh cookie is `Secure`. The `Dockerfile` builds an image that does this; mount a volume at `/data/uploads` and set `UPLOAD_DIR` to it.

## Git workflow

`main` is the stable branch and holds only finalized code. Nothing is committed to it directly.

1. Start from the latest `main`: `git switch main`, then `git pull --ff-only`.
2. Create one branch per module: `feature/<module-name>`, in lowercase with hyphens, for example `feature/course-search`. Use `fix/<name>` for a defect that is not part of a module.
3. Complete the module on that branch, with meaningful commit messages.
4. Verify it: `npm run lint`, `npm run format:check`, `npm test`, `npm run build`.
5. Push the branch and open a pull request into `main`.
6. Merge only after the checks and the review pass and the pull request is approved.
7. Update your local `main` before starting the next module.

## Documentation index

| Document                                                                 | Contents                                                                    |
| ------------------------------------------------------------------------ | --------------------------------------------------------------------------- |
| [docs/api-documentation.md](docs/api-documentation.md)                   | Every API endpoint: access, parameters, bodies, responses, errors, rules    |
| [docs/database-schema.md](docs/database-schema.md)                       | Collections, fields, validation, indexes, relationships and integrity rules |
| [docs/system-architecture.md](docs/system-architecture.md)               | Approved system architecture and API contract                               |
| [docs/technical-blueprint.md](docs/technical-blueprint.md)               | Technology choices                                                          |
| [docs/ux-blueprint.md](docs/ux-blueprint.md)                             | Screens and user flows                                                      |
| [docs/development-execution-plan.md](docs/development-execution-plan.md) | Build plan and status                                                       |
| [docs/testing.md](docs/testing.md)                                       | Test suites, commands, reports and coverage                                 |
| [docs/test-report.md](docs/test-report.md)                               | Test case list from the delivery module                                     |
| [docs/progress-report.md](docs/progress-report.md)                       | What each module delivered and how it was checked                           |
| [docs/ai-usage.md](docs/ai-usage.md)                                     | How AI tools were used                                                      |
| [docs/screenshots/](docs/screenshots/)                                   | Admin and student screens at desktop and phone widths                       |
| [demo/README.md](demo/README.md)                                         | Narrated demo videos with scripts, storyboards and subtitles                |
