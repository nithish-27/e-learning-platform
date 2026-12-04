# End-to-end workflow: storyboard

| | |
|---|---|
| Persona | Administrator, then student |
| Video | [video.mp4](video.mp4), 2 min 04 s, 1920 x 1080, narrated, subtitles burned in |
| Subtitles | [subtitles.srt](subtitles.srt) |

One row per shot. Every application shot is the real application running against the demo database.

| # | Time | Chapter | Screen and action | Narration (start) |
|---:|---|---|---|---|
| 1 | 0:00 to 0:10 | Introduction | Card: "From a new course to a student result" | This video runs the whole platform in one go: the administrator publishes a new course... |
| 2 | 0:10 to 0:17 | Purpose | Card: "All modules working together" | The module videos show each feature on its own. This one shows them working together, w... |
| 3 | 0:17 to 0:27 | Functionality | Card: "The workflow" | The administrator creates a course, then creates and activates a test. A new student re... |
| 4 | 0:28 to 0:33 | Live demonstration | Administrator logs in | The administrator signs in. |
| 5 | 0:33 to 0:41 | Live demonstration | New course "Data Visualization": title, description, status Enabled, thumbnail | Step one: a new course, Data Visualization. This time it is enabled straight away, with... |
| 6 | 0:41 to 0:43 | Live demonstration | Save; the course page opens | Save creates the course. |
| 7 | 0:43 to 0:50 | Live demonstration | New test "Charts quiz" for "Data Visualization", 5 minutes; Create and add questions | Step two: a five-minute test called Charts quiz for the new course. |
| 8 | 0:50 to 1:02 | Live demonstration | Two questions added, each with its correct option marked | Two questions, each with one correct option. |
| 9 | 1:02 to 1:07 | Live demonstration | Save, then Activate | Save, then Activate. The test is now live for students of the course. |
| 10 | 1:07 to 1:09 | Live demonstration | Logout | The administrator logs out. |
| 11 | 1:09 to 1:15 | Live demonstration | Register: Maya Patel; Create account | Step three: a new student, Maya Patel, creates an account. |
| 12 | 1:15 to 1:17 | Live demonstration | Login with the pre-filled email; the student dashboard opens | She logs in and lands on her dashboard. |
| 13 | 1:17 to 1:22 | Live demonstration | Catalogue; "Data Visualization"; Enroll; "Enrolled." | Step four: she finds Data Visualization in the catalogue and enrolls. |
| 14 | 1:22 to 1:27 | Live demonstration | Tests; Start "Charts quiz"; Start test | Step five: the new test is waiting in her Tests page. She starts it. |
| 15 | 1:27 to 1:31 | Live demonstration | Both questions answered correctly; Submit; Submit test | She answers both questions and submits. |
| 16 | 1:31 to 1:34 | Live demonstration | Result page: 2 / 2, 100% | Step six: her result, two out of two. |
| 17 | 1:34 to 1:36 | Live demonstration | History with the submitted attempt | And the attempt is saved in her history. |
| 18 | 1:36 to 1:46 | Technical explanation | Card: "Behind the scenes" | Behind the scenes, every step was a request to the REST API, validated, checked against... |
| 19 | 1:46 to 1:53 | Technical explanation | Card: "Behind the scenes" | The same journey also runs as an automated Playwright end-to-end test, so it is checked... |
| 20 | 1:53 to 2:01 | Conclusion | Card: "Summary" | From an empty course to a student result in a few minutes: the administrator and studen... |
| 21 | 2:01 to 2:03 | Conclusion | Card: "Thank you for watching" | Thank you for watching. |

## Visual design

- Frame: 1920 x 1080 at 30 fps; the browser viewport is 1280 x 720 CSS pixels at device scale 1.5, so text is large enough to read.
- Theme: the application in light mode.
- Opening and closing titles, and the purpose, functionality and technical chapters, are full-screen cards in the same font as the application.
- During application shots, a label at the top names the chapter, a pointer shows the mouse, and a ripple marks each click.
- Subtitles are burned in at the bottom; the same text is in subtitles.srt.
