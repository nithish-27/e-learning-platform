# Technical demonstration: explanation

| | |
|---|---|
| Persona | Developers and reviewers |
| Video | [video.mp4](video.mp4), 2 min 35 s, 1920 x 1080, narrated, subtitles burned in |
| Subtitles | [subtitles.srt](subtitles.srt) |

## Summary

A look behind the user interface: the interactive API reference generated from the validation schemas, the health check and the error envelope of the running API, the automated test summary, and the Postman run, followed by the architecture and security design.

## Purpose

Shows developers and reviewers how the platform is built and how it is verified, using the running API and the real reports in the repository.

## Functionality shown

- Interactive API reference (OpenAPI 3.1, rendered by Scalar) served by the API in development
- Health check with the database status
- Uniform error envelope without internal details
- Automated test summary: 584 tests, 0 failed
- Postman collection run: 84 requests, 369 assertions, 0 failed

## Chapters

| Time | Chapter | Content |
|---|---|---|
| 0:00 | Introduction | Opening title and what the video covers |
| 0:10 | Purpose | How it is built and how it is verified |
| 0:21 | Functionality | What this video covers |
| 0:33 | Live demonstration | API reference, health check, error envelope, test summary, Postman run |
| 1:49 | Technical explanation | Architecture, security design and quality checks |
| 2:22 | Conclusion | Summary and closing title |

## Technical explanation

- The OpenAPI document is built from the shared Zod schemas with zod-openapi (`application/server/src/docs/openapi.js`); a unit test checks every example against its schema. It is served at `/api/docs` and `/api/openapi.json` outside production only.
- Error responses always have the form `{ error: { code, message, details } }`; stack traces and database errors never reach the client.
- The test summary in `reports/summary.html` comes from `npm run test:report`: 137 frontend, 241 backend and 206 HTTP API tests.
- The Postman run in `reports/postman/newman-run.txt` was produced by Newman against a local API on a dedicated test database.
- Security: argon2 password hashes, short-lived JWT access tokens in memory, rotating HttpOnly refresh cookies with reuse detection, Origin checks, rate limits, Helmet security headers, strict request validation that rejects unknown fields, and role checks on every route.

### API endpoints used

| Endpoint | Purpose |
|---|---|
| `GET /api/docs` | Interactive API reference (development only) |
| `GET /api/openapi.json` | OpenAPI document (development only) |
| `GET /api/health` | Liveness and database status |
| `GET /api/v1/auth/me` | Shown without a token, to display the 401 error envelope |

## Demonstration data

- No accounts are used. The API reference, the health check and the error response come from the running demo API; the reports are the files committed in `reports/`.

## Notes

- In the recording environment, the network proxy blocks cdn.jsdelivr.net, where the API reference page loads its Scalar script. The recorder served the identical script from the `@scalar/api-reference` npm package instead. On a normal network no substitution is needed.

## Related documents

- [API documentation](../../docs/api-documentation.md)
- [System architecture](../../docs/system-architecture.md)
- [Testing guide](../../docs/testing.md)
- [Postman testing guide](../../docs/postman-testing-guide.md)
