# E-Learning Platform

A web app where an admin publishes courses and timed multiple-choice tests, and students enroll, take each test once and follow their progress.

- **Admin**: create, edit, enable, disable and delete courses (with a thumbnail); see who enrolled; build tests of up to 100 questions; activate them; read platform statistics.
- **Student**: register, browse the catalogue, enroll, take timed tests (scored on the server, auto-submitted at zero), see results with correct answers, history and progress per course.

![Student dashboard](docs/screenshots/08-student-dashboard.png)

## Stack

| Part                       | Technology                                                     |
| -------------------------- | -------------------------------------------------------------- |
| Frontend (`apps/web`)      | React 19, Vite, Mantine, TanStack Query, React Router          |
| Backend (`apps/api`)       | Node.js 24, Express 5, Mongoose, Zod, JWT (jose), argon2id     |
| Database                   | MongoDB 8 as a single-node replica set (transactions need one) |
| Shared (`packages/shared`) | Zod schemas and constants used by both sides                   |

The design is in [docs/system-architecture.md](docs/system-architecture.md); the build plan and its status are in [docs/development-execution-plan.md](docs/development-execution-plan.md).

## Requirements

- Node.js **24.15 or newer** (`engine-strict` is on, so older versions refuse to install)
- Docker, for the local MongoDB. Any MongoDB 8 replica set works too.

## Set up and run

Install the dependencies:

```bash
npm ci
```

Create your environment file and fill it in (the file explains each variable; for local use the defaults in its comments work):

```bash
cp .env.example .env
```

Generate a value for `JWT_ACCESS_SECRET`:

```bash
node -e "console.log(require('node:crypto').randomBytes(32).toString('base64url'))"
```

Start MongoDB (the health check sets up the replica set on first run):

```bash
docker compose up -d --wait
```

Create the indexes, then the admin account from `ADMIN_EMAIL` and `ADMIN_PASSWORD`:

```bash
npm run db:indexes
```

```bash
npm run db:seed
```

Start the API (port 4000) and the web app (port 5173) together:

```bash
npm run dev
```

Open http://localhost:5173. Log in with the admin account, or register as a student. Students can only register themselves; the admin comes from the seed.

### Frontend only, without a backend

```bash
npm run dev:mock
```

This serves the UI against an in-browser mock API. Its demo accounts (they exist only in the mock) are in `apps/web/src/test/mockData.js`: `admin@example.test` / `demo-admin-pass` and `student@example.test` / `demo-student-pass`.

## Tests and checks

MongoDB must be running (`docker compose up -d --wait`). The backend tests use the `elearn_test` database and the API tests use `elearn_api_test`; both refuse any database whose name does not end in `_test`. No test reads `.env` or touches development or production data.

Frontend and backend:

```bash
npm test
```

Every suite with coverage, plus the combined report (`reports/summary.html`) and the test case sheet (`reports/test-cases.csv`):

```bash
npm run test:report
```

API testing against the running server, with the API testing report and reference in `reports/api-testing/`:

```bash
npm run api:test:report
```

Single suites: `npm run test:web`, `npm run test:api`, `npm run coverage:web`, `npm run coverage:api`, `npm run api:test` (add file names to run some, for example `npm run api:test -- auth`). [docs/testing.md](docs/testing.md) explains every command, report and coverage figure.

```bash
npm run lint
```

```bash
npm run format:check
```

```bash
npm run build
```

End-to-end journey (needs `npm run dev` running and `ADMIN_EMAIL` and `ADMIN_PASSWORD` exported in your shell; install a browser first with `npx playwright install chromium`):

```bash
npm run test:e2e
```

## API

- Interactive reference: http://localhost:4000/api/docs (development only)
- OpenAPI file: [docs/api/openapi.json](docs/api/openapi.json). Regenerate it with `npm run docs:openapi`.
- Postman: import [docs/api/elearning.postman_collection.json](docs/api/elearning.postman_collection.json) and [docs/api/elearning.postman_environment.json](docs/api/elearning.postman_environment.json), set `adminEmail` and `adminPassword` in the environment, and run the folders in order. If your Postman does not send the `Secure` refresh cookie to `http://localhost`, the refresh and logout requests answer 401 and 204; everything else still runs.

All endpoints except `/api/health` are under `/api/v1`. Responses are `{ data }` or `{ data, meta }`; errors are `{ error: { code, message, details } }`.

## Production

```bash
npm run build
```

```bash
NODE_ENV=production npm start
```

In production the API also serves the built frontend, needs `UPLOAD_DIR` set to a persistent folder, and must sit behind HTTPS: the refresh cookie is `Secure`, `HttpOnly` and `SameSite=Strict`. The API reference is not served in production.

## Project layout

```text
apps/api/        Express API: src/modules/<feature>, src/middleware, test/, api-tests/
apps/web/        React app: src/features/<feature>, src/components, src/app
packages/shared/ Zod schemas and constants shared by both
e2e/             Playwright journey
docs/            Architecture, plans, API files, database notes, testing guide, screenshots
reports/         Generated test, coverage and API testing reports
scripts/         Report generators
```

## Documentation

| Document                                                                         | Contents                                               |
| -------------------------------------------------------------------------------- | ------------------------------------------------------ |
| [docs/database.md](docs/database.md)                                             | Collections, fields, indexes and rules                 |
| [docs/testing.md](docs/testing.md)                                               | Test suites, commands, reports and coverage            |
| [docs/test-report.md](docs/test-report.md)                                       | Every test case with its result                        |
| [reports/summary.md](reports/summary.md)                                         | Latest test and coverage summary                       |
| [reports/api-testing/api-test-report.md](reports/api-testing/api-test-report.md) | Latest API testing report                              |
| [docs/progress-report.md](docs/progress-report.md)                               | What each module delivered and how it was checked      |
| [docs/ai-usage.md](docs/ai-usage.md)                                             | How AI tools were used                                 |
| [docs/screenshots/](docs/screenshots/)                                           | Admin and student journeys at desktop and phone widths |
