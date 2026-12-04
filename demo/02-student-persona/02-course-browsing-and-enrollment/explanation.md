# Course browsing and enrollment: explanation

| | |
|---|---|
| Persona | Student |
| Video | [video.mp4](video.mp4), 1 min 28 s, 1920 x 1080, narrated, subtitles burned in |
| Subtitles | [subtitles.srt](subtitles.srt) |

## Summary

Priya Shah browses the course catalogue, opens "Python for Beginners", enrolls, and sees the course in My courses and on her dashboard.

## Purpose

Students choose what to learn. This video shows how a student finds a course and joins it.

## Functionality shown

- Catalogue of every enabled course, with image and description
- Course detail page with an Enroll button
- One-click enrollment with confirmation
- My courses with progress per course
- Dashboard counters updated after enrolling

## Chapters

| Time | Chapter | Content |
|---|---|---|
| 0:00 | Introduction | Opening title and what the video covers |
| 0:05 | Purpose | Students choose what to learn |
| 0:13 | Functionality | What the module does |
| 0:23 | Live demonstration | Priya browses the catalogue and enrolls in "Python for Beginners" |
| 0:54 | Technical explanation | Catalogue, enrollment and progress endpoints |
| 1:19 | Conclusion | Summary and closing title |

## Technical explanation

- The catalogue endpoint returns enabled courses only, page by page; disabled and deleted courses are hidden.
- Enrolling twice answers 409 `ALREADY_ENROLLED`; a unique index on `enrollments (studentId, courseId)` guarantees one enrollment per student and course.
- Progress is computed from the student's submitted attempts: completed tests out of the active tests of the course.
- Only students may enroll; an administrator token gets 403 Forbidden.
- After enrolling, the web app invalidates the cached catalogue, My courses, tests and dashboard queries so every page shows the new state.

### API endpoints used

| Endpoint | Purpose |
|---|---|
| `GET /api/v1/courses` | Catalogue of enabled courses |
| `GET /api/v1/courses/:id` | Course detail, with whether the student is enrolled |
| `POST /api/v1/courses/:id/enrollments` | Enrolls the student |
| `GET /api/v1/me/courses` | My courses with progress |
| `GET /api/v1/me/dashboard` | Student dashboard |

## Demonstration data

- Demo student Priya Shah (registered in the previous video).
- Course "Python for Beginners" with its test "Python basics" (created in the administrator videos).

## Related documents

- [API documentation](../../../docs/api-documentation.md)
- [Database schema](../../../docs/database-schema.md)
