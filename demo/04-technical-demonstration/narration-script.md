# Technical demonstration: narration script

| | |
|---|---|
| Persona | Developers and reviewers |
| Video | [video.mp4](video.mp4), 2 min 35 s, 1920 x 1080, narrated, subtitles burned in |
| Subtitles | [subtitles.srt](subtitles.srt) |

The narration as recorded. Times are from the start of the video. Text in brackets describes what is on screen; it is not spoken.

## Introduction (0:00 to 0:10)

**0:00** [Card: "Behind the user interface"] This technical demonstration looks behind the user interface: the API, the tests, and the design decisions that keep the platform secure.

## Purpose (0:10 to 0:21)

**0:10** [Card: "How it is built and how it is verified"] It is meant for developers and reviewers. Everything shown here runs locally from the repository: the API, its reference documentation, and the test reports.

## Functionality (0:21 to 0:32)

**0:21** [Card: "What this video covers"] We will look at the interactive API reference, the health check and the error format, the automated test results, the Postman run, and finally the architecture and security design.

## Live demonstration (0:33 to 1:49)

**0:33** [API reference at /api/docs: the E-Learning API, grouped by module] In development, the API serves an interactive reference at slash API slash docs. It is generated from the same Zod schemas the server uses to validate every request.

**0:45** [Sidebar groups: Authentication, Courses, Enrollments, Tests, Test attempts, Dashboard, System] The thirty-one endpoints are grouped by module: authentication, courses, enrollments, tests, test attempts, the dashboard, and the system checks.

**0:55** [Operation "E28 Submit answers": access, request body, responses with examples] Each operation states who may call it, the request body, and every possible response with an example. Here is the endpoint that submits a test.

**1:04** [GET /api/health in the browser: status ok] The health endpoint reports whether the server and its database are up. Monitoring tools can call it.

**1:10** [GET /api/v1/auth/me without a token: 401 error envelope] Errors share one envelope: a code, a message, and details. This request has no token, so the answer is 401, with no stack trace or internal detail.

**1:21** [Test summary (reports/summary.html): 584 tests, 0 failed, coverage per suite] The automated test summary covers 137 frontend tests, 241 backend tests and 206 HTTP API tests: 584 in total, with no failures, and code coverage for each suite.

**1:37** [Newman output (reports/postman/newman-run.txt): 84 requests, 369 assertions, 0 failed] The Postman collection exercises all thirty-one endpoints. Its last recorded run with Newman sent eighty-four requests and passed all three hundred sixty-nine assertions.

## Technical explanation (1:49 to 2:22)

**1:49** [Card: "Architecture"] The repository is a monorepo: a React web app, an Express API, and a shared package with the Zod schemas, error codes and limits that both sides use, over MongoDB.

**2:02** [Card: "Security by design"] Security is built in: argon2 password hashes, access tokens kept in memory, and refresh cookies that rotate and detect reuse.

**2:11** [Card: "Security by design"] Authentication routes check the request origin and are rate limited. Every request is strictly validated, unknown fields are rejected, and every route checks the user role.

## Conclusion (2:22 to 2:34)

**2:22** [Card: "Summary"] The platform is documented from its own schemas, tested at every level, and secure by design. That concludes the demo series.

**2:31** [Card: "Thank you for watching"] Thank you for watching the E-Learning Platform demo series.

---

347 words of narration in 2 min 35 s.
