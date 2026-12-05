# Test management: storyboard

| | |
|---|---|
| Persona | Administrator |
| Video | [video.mp4](video.mp4), 2 min 13 s, 1920 x 1080, narrated, subtitles burned in |
| Subtitles | [subtitles.srt](subtitles.srt) |

One row per shot. Every application shot is the real application running against the demo database.

| # | Time | Chapter | Screen and action | Narration (start) |
|---:|---|---|---|---|
| 1 | 0:00 to 0:07 | Introduction | Card: "Test management" | This video shows how the administrator writes a timed multiple choice test and publishe... |
| 2 | 0:07 to 0:18 | Purpose | Card: "Tests measure what students learned" | Tests let students check what they learned. Each test belongs to one course, has a time... |
| 3 | 0:18 to 0:29 | Functionality | Card: "What this module does" | The administrator creates a test, writes its questions in the question builder, saves t... |
| 4 | 0:30 to 0:36 | Live demonstration | Tests page with the seeded tests | The Tests page shows every test with its course, the number of questions, the duration... |
| 5 | 0:36 to 0:42 | Live demonstration | New test form: course "Python for Beginners", title "Python basics", duration 10 minutes | New test starts with the basics: the course, a title, and the duration in minutes. |
| 6 | 0:42 to 0:47 | Live demonstration | Create and add questions; the question builder opens | Create and add questions saves the test as a draft and opens the question builder. |
| 7 | 0:47 to 0:55 | Live demonstration | Question 1 typed with three options; option 1 marked correct | Each question has a text, two or more options, and exactly one correct answer. |
| 8 | 0:55 to 1:03 | Live demonstration | Question 2 typed; option 2 marked correct | The second question checks Boolean values. |
| 9 | 1:03 to 1:12 | Live demonstration | Question 3 typed; option 3 marked correct | And a third question about loops. |
| 10 | 1:12 to 1:18 | Live demonstration | Save; message "All changes saved." | Save stores all the questions at once. The test is still inactive, so students cannot s... |
| 11 | 1:18 to 1:24 | Live demonstration | Activate; the button changes to Deactivate | Activate publishes the test to the students of the course. The button now offers Deacti... |
| 12 | 1:24 to 1:30 | Live demonstration | Tests page filtered by "Python for Beginners": "Python basics", 3 questions, 10 min, Active | Back in the list, filtering by course shows the new test: three questions, ten minutes,... |
| 13 | 1:30 to 1:37 | Live demonstration | Filter back to all courses; the draft "Error handling" shows "Add a question to activate." | The draft test Error handling has no questions yet, so its switch is disabled and expla... |
| 14 | 1:37 to 1:46 | Technical explanation | Card: "Test endpoints" | Questions are saved together in one request, and the server checks that each question h... |
| 15 | 1:46 to 1:53 | Technical explanation | Card: "Rules enforced by the server" | A test cannot be activated without questions, and students only see active tests of the... |
| 16 | 1:53 to 2:03 | Technical explanation | Card: "Rules enforced by the server" | Correct answers never leave the server while a student is taking a test, and once someo... |
| 17 | 2:03 to 2:10 | Conclusion | Card: "Summary" | The test is live for the students of Python for Beginners. The last administrator video... |
| 18 | 2:10 to 2:12 | Conclusion | Card: "Thank you for watching" | Thank you for watching. |

## Visual design

- Frame: 1920 x 1080 at 30 fps; the browser viewport is 1280 x 720 CSS pixels at device scale 1.5, so text is large enough to read.
- Theme: the application in light mode.
- Opening and closing titles, and the purpose, functionality and technical chapters, are full-screen cards in the same font as the application.
- During application shots, a label at the top names the chapter, a pointer shows the mouse, and a ripple marks each click.
- Subtitles are burned in at the bottom; the same text is in subtitles.srt.
