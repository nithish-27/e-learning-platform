# Results and history: explanation

| | |
|---|---|
| Persona | Student |
| Video | [video.mp4](video.mp4), 1 min 24 s, 1920 x 1080, narrated, subtitles burned in |
| Subtitles | [subtitles.srt](subtitles.srt) |

## Summary

Priya Shah reviews her result for "Python basics": the score, the percentage and every question with her answer and the correct answer. She then checks her history, her course progress and her dashboard.

## Purpose

Results help students learn from their mistakes and follow their progress. This video shows every place a student sees her results.

## Functionality shown

- Dashboard with completed tests, course progress and latest results
- History of every submitted attempt with date, score and status
- Result page with score, percentage and a review of every question
- For each question: the chosen answer and the correct answer
- My courses with progress per course

## Chapters

| Time | Chapter | Content |
|---|---|---|
| 0:00 | Introduction | Opening title and what the video covers |
| 0:06 | Purpose | Learn from every attempt |
| 0:15 | Functionality | What the module does |
| 0:24 | Live demonstration | Priya reviews her result for "Python basics", her history and her progress |
| 0:53 | Technical explanation | Result, history and dashboard endpoints; ownership of results |
| 1:13 | Conclusion | Summary and closing title |

## Technical explanation

- The result endpoint returns the review with the correct answers only after the attempt is finished.
- A result belongs to its student: another student cannot open it, and an administrator token gets 403 on student result endpoints.
- History lists the student's attempts, newest first, page by page.
- Results stay in the history when a course or test is later deleted, because deletion is soft.
- The dashboard is one request that returns the counters, the progress per course and the latest results.

### API endpoints used

| Endpoint | Purpose |
|---|---|
| `GET /api/v1/me/dashboard` | Counters, progress and latest results |
| `GET /api/v1/me/attempts` | History of attempts |
| `GET /api/v1/me/attempts/:id` | Result with the question review |
| `GET /api/v1/me/courses` | My courses with progress |

## Demonstration data

- Demo student Priya Shah and her attempt at "Python basics" (2 of 3, recorded in the previous video).

## Related documents

- [API documentation](../../../docs/api-documentation.md)
- [Database schema](../../../docs/database-schema.md)
