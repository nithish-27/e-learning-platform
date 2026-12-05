# Test taking: explanation

| | |
|---|---|
| Persona | Student |
| Video | [video.mp4](video.mp4), 1 min 30 s, 1920 x 1080, narrated, subtitles burned in |
| Subtitles | [subtitles.srt](subtitles.srt) |

## Summary

Priya Shah starts the timed test "Python basics", answers its three questions while the timer runs, submits, and sees her score straight away.

## Purpose

Taking a test is the core of the student experience. This video shows a complete attempt, from the start dialog to the result.

## Functionality shown

- Available tests of the enrolled courses, each with its status
- Start dialog with the number of questions, the time limit and the single-attempt rule
- Focused attempt page with a countdown timer and an answered counter
- Confirmation before submitting
- Immediate result after submission

## Chapters

| Time | Chapter | Content |
|---|---|---|
| 0:00 | Introduction | Opening title and what the video covers |
| 0:07 | Purpose | Check what you learned, against the clock |
| 0:15 | Functionality | What the module does |
| 0:25 | Live demonstration | Priya takes "Python basics" and submits it |
| 1:03 | Technical explanation | Attempts, deadlines, answer secrecy and server-side scoring |
| 1:22 | Conclusion | Summary and closing title |

## Technical explanation

- Starting creates an attempt with a server-side deadline (`startedAt` + duration). Reopening the test resumes the same attempt instead of starting a new one.
- Questions are sent without `isCorrect`; the correct answers stay on the server until the attempt is submitted.
- Each student can attempt each test once (unique index on `attempts (studentId, testId)`); a second start of a finished test answers 409.
- On submit, the server checks that every answer belongs to the test and scores it itself. A `score` field sent by the client is rejected, and a second submission is refused.
- The deadline is enforced by the server, not only by the timer on screen.

### API endpoints used

| Endpoint | Purpose |
|---|---|
| `GET /api/v1/me/tests` | Available tests with their status |
| `GET /api/v1/tests/:id` | Test summary for the start dialog |
| `POST /api/v1/tests/:id/attempts` | Starts, or resumes, the attempt |
| `POST /api/v1/attempts/:id/submit` | Submits the answers and returns the result |
| `GET /api/v1/me/attempts/:id` | The result page |

## Demonstration data

- Demo student Priya Shah, enrolled in Python for Beginners.
- Test "Python basics": 10 minutes, three questions. She answers two correctly and one wrongly on purpose.

## Related documents

- [API documentation](../../../docs/api-documentation.md)
- [Database schema](../../../docs/database-schema.md)
