# End-to-end workflow: explanation

| | |
|---|---|
| Persona | Administrator, then student |
| Video | [video.mp4](video.mp4), 2 min 04 s, 1920 x 1080, narrated, subtitles burned in |
| Subtitles | [subtitles.srt](subtitles.srt) |

## Summary

One continuous run through the whole platform: the administrator creates the course "Data Visualization", creates and activates the test "Charts quiz"; a new student, Maya Patel, registers, enrolls, takes and submits the test, and views her result.

## Purpose

Shows that the modules work together: content created by the administrator reaches a new student, and her result comes back, with no setup in between.

## Functionality shown

- Administrator: create an enabled course with a thumbnail
- Administrator: create a test, add two questions, save and activate
- Student: register and log in
- Student: enroll from the catalogue
- Student: take and submit the timed test
- Student: view the result and the history

## Chapters

| Time | Chapter | Content |
|---|---|---|
| 0:00 | Introduction | Opening title and what the video covers |
| 0:10 | Purpose | All modules working together |
| 0:17 | Functionality | The workflow |
| 0:28 | Live demonstration | The complete workflow, administrator then student |
| 1:36 | Technical explanation | What happened behind the scenes |
| 1:53 | Conclusion | Summary and closing title |

## Technical explanation

- Every step goes through the real API and MongoDB; nothing is mocked.
- The course is created enabled, so it appears in the catalogue at once; the test only appears to the student after it is activated and she has enrolled.
- The same journey runs as an automated Playwright test in `e2e/journeys.spec.js`.

### API endpoints used

| Endpoint | Purpose |
|---|---|
| `POST /api/v1/auth/login` | Administrator and student log in |
| `POST /api/v1/admin/courses` | Creates the course |
| `PUT /api/v1/admin/courses/:id/thumbnail` | Uploads the thumbnail |
| `POST /api/v1/admin/tests` | Creates the test |
| `PUT /api/v1/admin/tests/:id/questions` | Saves the questions |
| `PATCH /api/v1/admin/tests/:id` | Activates the test |
| `POST /api/v1/auth/register` | Registers the student |
| `POST /api/v1/courses/:id/enrollments` | Enrolls the student |
| `POST /api/v1/tests/:id/attempts` | Starts the attempt |
| `POST /api/v1/attempts/:id/submit` | Submits and scores the answers |
| `GET /api/v1/me/attempts/:id` | Shows the result |

## Demonstration data

- Demo administrator `admin@demo.example.test`.
- New course "Data Visualization" and test "Charts quiz" (5 minutes, two questions), created during the recording.
- New demo student Maya Patel, `maya.patel@example.test`, registered during the recording. Passwords come from the environment and appear only as dots.

## Related documents

- [Project README](../../README.md)
- [API documentation](../../docs/api-documentation.md)
- [Testing guide](../../docs/testing.md)
