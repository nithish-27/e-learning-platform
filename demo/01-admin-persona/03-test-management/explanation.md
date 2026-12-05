# Test management: explanation

| | |
|---|---|
| Persona | Administrator |
| Video | [video.mp4](video.mp4), 2 min 13 s, 1920 x 1080, narrated, subtitles burned in |
| Subtitles | [subtitles.srt](subtitles.srt) |

## Summary

The administrator creates the timed test "Python basics" for the course "Python for Beginners", writes three multiple choice questions in the question builder, saves them, activates the test, and shows why a test without questions cannot be activated.

## Purpose

Tests measure what students learned. This video shows how an administrator writes a test and publishes it to the students of a course.

## Functionality shown

- Create a test for a course with a title and a duration in minutes
- Question builder: question text, two or more options, exactly one correct option
- Save all questions in one step
- Activate and deactivate a test
- A test without questions cannot be activated
- Filter the test list by course

## Chapters

| Time | Chapter | Content |
|---|---|---|
| 0:00 | Introduction | Opening title and what the video covers |
| 0:07 | Purpose | Tests measure what students learned |
| 0:18 | Functionality | What the module does |
| 0:30 | Live demonstration | Create "Python basics" with three questions and activate it |
| 1:37 | Technical explanation | Test endpoints and the rules the server enforces |
| 2:03 | Conclusion | Summary and closing title |

## Technical explanation

- A new test is saved as an inactive draft; `PUT /admin/tests/:id/questions` replaces the whole question list in one request.
- The server checks every question: text, between two and six options, and exactly one correct option.
- Activation needs at least one question. Only active tests in enrolled courses are offered to students.
- Correct answers (`isCorrect`) are never sent to students before they submit.
- After the first attempt starts, the duration is locked so every attempt is timed the same way.

### API endpoints used

| Endpoint | Purpose |
|---|---|
| `POST /api/v1/admin/tests` | Creates a draft test for a course |
| `PUT /api/v1/admin/tests/:id/questions` | Saves all questions |
| `PATCH /api/v1/admin/tests/:id` | Activates, deactivates, renames or changes the duration |
| `GET /api/v1/admin/tests` | Lists tests, optionally for one course |
| `GET /api/v1/admin/tests/:id` | Test with its questions and correct answers (admin only) |
| `DELETE /api/v1/admin/tests/:id` | Soft delete |

## Demonstration data

- Test "Python basics" (10 minutes, three questions) created during the recording for "Python for Beginners".
- Seeded draft test "Error handling" (no questions) in Node.js APIs.

## Related documents

- [API documentation](../../../docs/api-documentation.md)
- [Database schema](../../../docs/database-schema.md)
