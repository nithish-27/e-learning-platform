# AI Usage Log

Entries record what really happened. Add one per task. Never include secrets.

## 2026-12-04: Project setup

| Field | Content |
|---|---|
| Tool and version | Claude Code (desktop app), model Claude Sonnet 5.5 |
| Task | Initialise frontend, backend, shared package and tooling (plan blocks B01 to B03, foundation part) |
| Prompt type | Initial |
| Prompt | "Initialize Frontend & Backend Project Structure": follow `docs/technical-blueprint.md` as the single source of truth, install, verify, and implement no business features |
| Files changed | `apps/`, `packages/shared/`, root configuration files |

Problems found and corrected during the work:

| Problem | Correction | Validation |
|---|---|---|
| Two generated files failed the Prettier check | Ran `prettier --write` on them | `npm run format:check` passes |
| The API reference page showed the vendor's own deployment popup and hosted features | Disabled telemetry, developer tools, external fonts, MCP and agent options in `apps/api/src/docs/openapi.js` | Page reloaded in a browser: popup gone |
| `npm audit` reports a critical finding in `cross-spawn` 7.0.6 | Not fixed: the patched releases are newer than the 7-day `min-release-age` rule. Run `npm audit fix` from 2026-12-06 | Open |

Developer review: **pending**. Read the code before relying on it.

## 2026-12-04: Architecture diagrams

| Field | Content |
|---|---|
| Tool and version | Claude Code (desktop app), model Claude Sonnet 5.5, Draw.io connector |
| Task | High-level and detailed technical architecture diagrams |
| Prompt type | Initial |
| Prompt | Create both diagrams from the project documents and the actual implementation, save `.drawio`, PNG and PDF, invent nothing, change no application code |
| Files changed | `docs/architecture/*.drawio`, this log |

| Problem | Correction | Validation |
|---|---|---|
| Most designed components are not built | Drawn with dashed outlines and labelled | XML parses; no duplicate ids or broken references |
| PNG and PDF export: the tool's permission check blocked the local renderer | Not worked around. Export from draw.io by hand | Open |

Developer review: **pending**. Open both diagrams and check the layout.

## 2026-12-04: Frontend implementation

| Field | Content |
|---|---|
| Tool and version | Claude Code (desktop app), model Claude Sonnet 5.5; skills apple-design, frontend-design, design-taste-frontend |
| Task | Admin and Student portals on mock data behind the documented API contracts |
| Prompt type | Initial |
| Prompt | "Implement the complete E-Learning Platform frontend in the existing project": follow the project documents, use the three design skills, add no undocumented features, verify |
| Files changed | `apps/web/`, `packages/shared/src/`, `eslint.config.js`, `package.json`, `.prettierignore`, `.claude/launch.json`, this log |

The mock API (`npm run dev:mock`) is a stand-in written for this work, not the backend. Demo
accounts are in `apps/web/src/test/mockData.js`. From the marketing-site skill only consistency
rules were applied; its page kit and stock photography conflict with the approved design.

Problems found and corrected during the work:

| Problem | Correction | Validation |
|---|---|---|
| Production build failed on an undefined breakpoint variable in a CSS module | Used the literal `48em` | `npm run build` passes |
| The mock service worker was copied into the production output | Moved to `apps/web/mock-public/`, served in mock mode only | Not present in `dist/` |
| An empty course selection showed "Invalid id." | Added a "Choose a course." check to the shared schema | Test and browser |
| The planned home page tests were removed with the placeholder page | Added `apps/web/src/app/app.test.jsx` | `npm test` passes |

Not verified: image upload, offline retry and session expiry in a browser; any real backend;
screen readers. The main bundle chunk is 532 kB (164 kB gzip), above Vite's warning limit.

Developer review: **pending**. Read the code before relying on it.

## 2026-12-04: Module 1, authentication (T-023 to T-039)

| Field | Content |
|---|---|
| Tool and version | Claude Code (cloud session), Claude Opus 5.5 |
| Task | Authentication backend and integration with the existing frontend |
| Prompt type | Initial |
| Prompt | "Application Development – Autonomous Module-by-Module Implementation": follow `docs/development-execution-plan.md` module by module, branch and PR per module, test and verify each before moving on |
| Files changed | See `docs/progress-report.md`, module 1 |

| Problem | Correction | Validation |
|---|---|---|
| The design skills named in the prompt (Superpower, Pony Tail, Light Mode) are not installed in the session | Followed `docs/ux-blueprint.md` and the existing light Mantine theme; recorded as a limitation | Not applicable |
| Container had Node 22 and no running Docker daemon; `engine-strict` needs Node 24 | Used the preinstalled Node 24 and started the Docker daemon for the Compose replica set | `npm ci`, `npm test` pass |
| First browser script used label selectors that matched the password visibility button | Changed the script, not the app | Journey passes |

Developer review: **pending**.

## 2026-12-04: Modules 2 to 8, courses through delivery (T-040 to T-109)

| Field | Content |
|---|---|
| Tool and version | Claude Code (cloud session), Claude Opus 5.5 |
| Task | Course management, enrollment, test authoring, test taking, progress and dashboards, integration and QA, documentation |
| Prompt type | Continuation of the module 1 prompt (no new instructions) |
| Workflow | Per module: read the plan and architecture sections, write the backend against the existing frontend and shared schemas, write API tests named after the plan's test IDs, run tests, lint and format, check the screens in headless Chromium against the real API, update the plan and progress report, commit on the module branch |
| Files changed | See `docs/progress-report.md`, modules 2 to 7, and the module 8 commit |

| Problem | Correction | Validation |
|---|---|---|
| A toast covered the sticky save bar in the question builder | Notifications moved to the top centre | Browser |
| Test expectations written by the AI were wrong twice (a 201 asserted as 200; a score of 2 expected where the answers earn 1) | Fixed the tests after reading the rule, not the code under test | Suites pass |
| Result review squeezed option text to one letter per line at 360 px | `ReviewOption` wraps its marks under the text | Screenshot at 360 and 1280 px |
| A rate-limited session restore blamed the network | Specific message; documented limits unchanged | Web test |
| The Inter font drew `->` as an arrow inside quiz options | Turned off contextual alternates for body text and inputs | Computed style and screenshot |
| Downloading `newman` to run the Postman collection was refused by the session's safety policy | Ran the collection with a small local script instead (not committed) | 36 of 36 assertions pass |
| `npm audit` critical in `cross-spawn` | Not overridden: the fix is younger than the repository's `min-release-age=7` | Recorded in the test report |
| Pushing to GitHub failed with 403: the Claude GitHub App has no access to the repository | Branches kept locally; no pull requests opened | Needs the repository owner |

Not verified: screen readers, real deployment (P1 tasks T-099 to T-103 not done), query plans on large data (T-094).

Developer review: **pending**. Read the code before relying on it.

## 2026-12-05: Move the workspaces to `client/` and `server/`, document the Git workflow

| Field | Content |
|---|---|
| Tool and version | Claude Code, Claude Sonnet 5.5 |
| Task | Rename `apps/web` to `client/` and `apps/api` to `server/`, update every reference, add the branch and pull request workflow to the README |
| Prompt type | Developer instruction |
| Workflow | `git mv`, fix relative paths, run `npm ci`, lint, format check, tests, HTTP API tests, build and a Docker smoke test on `feature/project-structure` |
| Files changed | Folder moves, workspace and package paths, `Dockerfile`, ESLint config, path constants in server, client and scripts, documentation. Package names and API endpoints unchanged |

| Problem | Correction | Validation |
|---|---|---|
| Folders are one level shallower, so relative paths pointed outside the repository | Updated every `../` path | Tests, build, container health check |
| `npm run api:test:report` stops on Windows with `ERR_UNSUPPORTED_ESM_URL_SCHEME`; same code on `main` | Not changed here | Report paths checked with a temporary copy |
| One course edit form test fails intermittently, on `main` too | Not changed here | Repeated runs on both |

Not verified: `npm run dev`, end-to-end tests. Generated reports, demo videos and the PNG diagram still show the old paths.

Developer review: **pending**.

## 2026-12-05: Group the applications under `application/`

| Field | Content |
|---|---|
| Tool and version | Claude Code, Claude Sonnet 5.5 |
| Task | Move `client/` and `server/` into an `application/` folder |
| Prompt type | Developer instruction |
| Workflow | `git mv`, workspace glob `application/*`, relative paths, documentation, then `npm ci`, lint, format check, tests, build and a Docker smoke test |
| Files changed | Folder moves and path references. Package names, `packages/shared` and API endpoints unchanged |

Not verified: end-to-end tests. Generated reports, demo videos and the PNG diagram still show older paths.

Developer review: **pending**.
