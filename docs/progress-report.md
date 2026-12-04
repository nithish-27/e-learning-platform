# Progress Report

One section per module of [development-execution-plan.md](development-execution-plan.md), written when the module was finished. Commands were run on Node 24 against the Docker Compose MongoDB replica set.

## Module 1: Authentication and roles (T-023 to T-039)

Branch `feat/auth`.

**Completed tasks**

| Task | Result |
|---|---|
| T-023, T-024 | `users` (unique lowercase email, `{role}` index, `passwordHash` unselectable, immutable role) and `refreshTokens` (unique `tokenHash`, `familyId` index, TTL on `expiresAt`) |
| T-025 | Shared auth schemas already existed; reused unchanged |
| T-026 | Argon2id helper (m=19456, t=2, p=1) with a dummy verification for unknown emails; unit test |
| T-027, T-029 | E01 register (role forced to student, 409 `EMAIL_TAKEN` on the email field), E02 login (one generic 401) |
| T-028, T-030 | HS256 access token with pinned algorithm, issuer and audience; refresh rotation in a transaction; reuse of a revoked token revokes the family; Origin check |
| T-031, T-032 | `requireAuth`, `requireRole`, admin and student routers; E04 logout (revokes the family, safe to repeat), E05 me |
| T-033 | Login 10, register 10, refresh 60 per 15 minutes; limits injectable for tests |
| T-034 | `npm run db:seed` upserts the admin with `$setOnInsert`; `db:indexes` now registers the models |
| T-035 to T-037 | Frontend already built against the contract; verified against the real API (below) |
| T-038 | `apps/api/test/auth.test.js`: TC-AUTH-01 to 12 |
| T-039 (P1) | Not added as UI tests; the existing `apiClient` tests cover refresh-once. TC-AUTH-13 checked in a browser |

**Files changed**: `apps/api/src/lib/{password,jwt,tokens,pagination}.js`, `apps/api/src/middleware/auth.js`, `apps/api/src/modules/{auth,users}/`, `apps/api/src/routes/`, `apps/api/src/db/{models,seed,syncIndexes}.js`, `apps/api/src/app.js`, `apps/api/test/{helpers,auth.test}.js`, `package.json` scripts.

**Tests performed**

- `npm test`: API 21 passed (4 files), web 8 passed.
- `npm run lint`, `npm run format:check`: pass.
- Browser (headless Chromium, `npm run dev` with real API): register, duplicate email in capitals shows the field error, wrong password banner, login lands on `/student`, reload keeps the session, `localStorage` and `sessionStorage` empty, cookie `HttpOnly`, `Secure`, `SameSite=Strict`, path `/api/v1/auth`; student on `/admin` gets `/403`, admin on `/student` gets `/403`; logout returns to `/login`; a visitor on `/student` is sent to `/login`. No page errors.

**Remaining issues**

- TC-AUTH-14 and 15 (expiry during use, refused refresh) are scheduled for the Integration and QA module with a short token lifetime.
- `npm audit` still reports the `cross-spawn` finding recorded in `docs/ai-usage.md` (blocked by `min-release-age`).
