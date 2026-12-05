# Application overview: explanation

| | |
|---|---|
| Persona | Both (administrator and student) |
| Video | [video.mp4](video.mp4), 2 min 01 s, 1920 x 1080, narrated, subtitles burned in |
| Subtitles | [subtitles.srt](subtitles.srt) |

## Summary

A short tour of the E-Learning Platform: what it is for, its two roles, the main screens of each role, and how it is built. It introduces the videos that follow.

## Purpose

Gives a first-time viewer the context for the module videos: who uses the platform, what each role can do, and where each feature lives in the application.

## Functionality shown

- Administrator dashboard with totals and recent activity
- Course list and test list of the administrator
- Student dashboard with progress and latest results
- Course catalogue, available tests and attempt history of the student
- Role-based navigation: each role sees only its own menu

## Chapters

| Time | Chapter | Content |
|---|---|---|
| 0:00 | Introduction | Opening title and what the video covers |
| 0:09 | Purpose | Courses, tests and progress in one place |
| 0:23 | Functionality | Seven modules, two roles |
| 0:39 | Live demonstration | Tour of the administrator screens, then the student screens |
| 1:30 | Technical explanation | Architecture of the web app, API and database |
| 1:48 | Conclusion | Summary and closing title |

## Technical explanation

- React 19 single-page application (Vite, Tailwind CSS with daisyUI, TanStack Query, React Router) in `application/client`.
- Express 5 REST API under `/api/v1` in `application/server`, with Mongoose models on MongoDB.
- Zod schemas shared by the browser and the server in `packages/shared`.
- Authentication with a 15-minute JWT access token kept in memory and a rotating refresh token in an HttpOnly cookie.

### API endpoints used

| Endpoint | Purpose |
|---|---|
| `POST /api/v1/auth/login` | Signs in the administrator and the student |
| `GET /api/v1/admin/stats` | Administrator dashboard |
| `GET /api/v1/admin/courses` | Course list |
| `GET /api/v1/admin/tests` | Test list |
| `GET /api/v1/me/dashboard` | Student dashboard |
| `GET /api/v1/courses` | Course catalogue |
| `GET /api/v1/me/tests` | Available tests |
| `GET /api/v1/me/attempts` | Attempt history |

## Demonstration data

- Demo administrator `admin@demo.example.test` (password from the environment, shown as dots).
- Demo student Asha Rao (`asha.rao@example.test`), seeded with one enrollment and one submitted test.
- Seeded courses: JavaScript Basics, Web Accessibility, Node.js APIs.

## Related documents

- [Project README](../../README.md)
- [System architecture](../../docs/system-architecture.md)
- [API documentation](../../docs/api-documentation.md)
