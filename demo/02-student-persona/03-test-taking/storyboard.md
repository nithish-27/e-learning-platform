# Test taking: storyboard

| | |
|---|---|
| Persona | Student |
| Video | [video.mp4](video.mp4), 1 min 30 s, 1920 x 1080, narrated, subtitles burned in |
| Subtitles | [subtitles.srt](subtitles.srt) |

One row per shot. Every application shot is the real application running against the demo database.

| # | Time | Chapter | Screen and action | Narration (start) |
|---:|---|---|---|---|
| 1 | 0:00 to 0:07 | Introduction | Card: "Test taking" | This video follows a student through a timed test: starting it, answering the questions... |
| 2 | 0:07 to 0:15 | Purpose | Card: "Check what you learned, against the clock" | Tests let students check what they learned. Each test is timed, can be taken once, and... |
| 3 | 0:15 to 0:24 | Functionality | Card: "What this module does" | The student sees the tests of her courses, starts one after reading the rules, answers... |
| 4 | 0:25 to 0:31 | Live demonstration | Tests page: "Python basics", not started | Tests lists every active test in the courses Priya joined. Each test can be taken once. |
| 5 | 0:31 to 0:38 | Live demonstration | Start opens the dialog: questions, time limit, one attempt | Start opens a summary: the number of questions, the time limit, and a reminder that the... |
| 6 | 0:38 to 0:45 | Live demonstration | Start test; the attempt page with the timer | Start test begins the attempt. The timer counts down from the ten minutes set by the ad... |
| 7 | 0:45 to 0:50 | Live demonstration | Answers chosen for questions 1 and 2; the counter shows 2 of 3 | She chooses one answer for each question, and the counter shows how many she has answered. |
| 8 | 0:50 to 0:54 | Live demonstration | Answer chosen for question 3 (a wrong one, on purpose) | For the last question she is not sure, and picks repeat. |
| 9 | 0:54 to 0:59 | Live demonstration | Submit; confirmation dialog | Submit asks for confirmation, because the answers cannot be changed afterwards. |
| 10 | 0:59 to 1:03 | Live demonstration | Submit test; the result page with the score 2 / 3 | She confirms, and the result appears at once: two out of three. |
| 11 | 1:03 to 1:13 | Technical explanation | Card: "Attempt endpoints" | Starting a test creates an attempt with a deadline on the server. The questions are sen... |
| 12 | 1:13 to 1:22 | Technical explanation | Card: "Fair scoring" | On submit, the server scores the answers itself. A score sent by the client is rejected... |
| 13 | 1:22 to 1:27 | Conclusion | Card: "Summary" | Priya has finished her first test. The next video looks at her result and history in de... |
| 14 | 1:27 to 1:29 | Conclusion | Card: "Thank you for watching" | Thank you for watching. |

## Visual design

- Frame: 1920 x 1080 at 30 fps; the browser viewport is 1280 x 720 CSS pixels at device scale 1.5, so text is large enough to read.
- Theme: the application in light mode.
- Opening and closing titles, and the purpose, functionality and technical chapters, are full-screen cards in the same font as the application.
- During application shots, a label at the top names the chapter, a pointer shows the mouse, and a ripple marks each click.
- Subtitles are burned in at the bottom; the same text is in subtitles.srt.
