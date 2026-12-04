# Technical demonstration: storyboard

| | |
|---|---|
| Persona | Developers and reviewers |
| Video | [video.mp4](video.mp4), 2 min 35 s, 1920 x 1080, narrated, subtitles burned in |
| Subtitles | [subtitles.srt](subtitles.srt) |

One row per shot. Every application shot is the real application running against the demo database.

| # | Time | Chapter | Screen and action | Narration (start) |
|---:|---|---|---|---|
| 1 | 0:00 to 0:10 | Introduction | Card: "Behind the user interface" | This technical demonstration looks behind the user interface: the API, the tests, and t... |
| 2 | 0:10 to 0:21 | Purpose | Card: "How it is built and how it is verified" | It is meant for developers and reviewers. Everything shown here runs locally from the r... |
| 3 | 0:21 to 0:32 | Functionality | Card: "What this video covers" | We will look at the interactive API reference, the health check and the error format, t... |
| 4 | 0:33 to 0:45 | Live demonstration | API reference at /api/docs: the E-Learning API, grouped by module | In development, the API serves an interactive reference at slash API slash docs. It is... |
| 5 | 0:45 to 0:55 | Live demonstration | Sidebar groups: Authentication, Courses, Enrollments, Tests, Test attempts, Dashboard, System | The thirty-one endpoints are grouped by module: authentication, courses, enrollments, t... |
| 6 | 0:55 to 1:04 | Live demonstration | Operation "E28 Submit answers": access, request body, responses with examples | Each operation states who may call it, the request body, and every possible response wi... |
| 7 | 1:04 to 1:10 | Live demonstration | GET /api/health in the browser: status ok | The health endpoint reports whether the server and its database are up. Monitoring tool... |
| 8 | 1:10 to 1:21 | Live demonstration | GET /api/v1/auth/me without a token: 401 error envelope | Errors share one envelope: a code, a message, and details. This request has no token, s... |
| 9 | 1:21 to 1:37 | Live demonstration | Test summary (reports/summary.html): 584 tests, 0 failed, coverage per suite | The automated test summary covers 137 frontend tests, 241 backend tests and 206 HTTP AP... |
| 10 | 1:37 to 1:49 | Live demonstration | Newman output (reports/postman/newman-run.txt): 84 requests, 369 assertions, 0 failed | The Postman collection exercises all thirty-one endpoints. Its last recorded run with N... |
| 11 | 1:49 to 2:02 | Technical explanation | Card: "Architecture" | The repository is a monorepo: a React web app, an Express API, and a shared package wit... |
| 12 | 2:02 to 2:11 | Technical explanation | Card: "Security by design" | Security is built in: argon2 password hashes, access tokens kept in memory, and refresh... |
| 13 | 2:11 to 2:22 | Technical explanation | Card: "Security by design" | Authentication routes check the request origin and are rate limited. Every request is s... |
| 14 | 2:22 to 2:31 | Conclusion | Card: "Summary" | The platform is documented from its own schemas, tested at every level, and secure by d... |
| 15 | 2:31 to 2:34 | Conclusion | Card: "Thank you for watching" | Thank you for watching the E-Learning Platform demo series. |

## Visual design

- Frame: 1920 x 1080 at 30 fps; the browser viewport is 1280 x 720 CSS pixels at device scale 1.5, so text is large enough to read.
- Theme: the application in light mode.
- Opening and closing titles, and the purpose, functionality and technical chapters, are full-screen cards in the same font as the application.
- During application shots, a label at the top names the chapter, a pointer shows the mouse, and a ripple marks each click.
- Subtitles are burned in at the bottom; the same text is in subtitles.srt.
