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
