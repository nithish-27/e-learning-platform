# Admin dashboard: explanation

| | |
|---|---|
| Persona | Administrator |
| Video | [video.mp4](video.mp4), 1 min 24 s, 1920 x 1080, narrated, subtitles burned in |
| Subtitles | [subtitles.srt](subtitles.srt) |

## Summary

The administrator reads the dashboard after the student activity of the earlier videos: the four totals, the recent enrollments and the recent submissions. They then check the enrolled students of a course and filter the test list by course.

## Purpose

The dashboard tells the administrator at a glance how the platform is used, and where to look next.

## Functionality shown

- Totals: students, courses, tests and attempts
- Recent enrollments: student, course and date
- Recent submissions: student, test, score and date
- Enrolled students of a course, from the course page
- Test list filtered by course

## Chapters

| Time | Chapter | Content |
|---|---|---|
| 0:00 | Introduction | Opening title and what the video covers |
| 0:06 | Purpose | See how the platform is used |
| 0:15 | Functionality | What the module does |
| 0:25 | Live demonstration | Dashboard after the student activity, then course roster and test filter |
| 0:56 | Technical explanation | One request for the whole dashboard; privacy of the recent lists |
| 1:13 | Conclusion | Summary and closing title |

## Technical explanation

- The dashboard is one request, `GET /api/v1/admin/stats`, that returns the totals and both recent lists.
- The recent lists carry names and titles only: no email addresses, answers or internal data.
- Deleted courses and tests are not counted.
- Only administrators may call it; a student token gets 403 Forbidden.

### API endpoints used

| Endpoint | Purpose |
|---|---|
| `GET /api/v1/admin/stats` | Totals, recent enrollments and recent submissions |
| `GET /api/v1/admin/courses/:id/students` | Enrolled students of a course |
| `GET /api/v1/admin/tests?courseId=` | Tests of one course |

## Demonstration data

- Activity created in the earlier videos: Priya Shah and Maya Patel enrolled and submitted tests, in addition to the seeded students Asha Rao and Daniel Kim.

## Related documents

- [API documentation](../../../docs/api-documentation.md)
- [Database schema](../../../docs/database-schema.md)
