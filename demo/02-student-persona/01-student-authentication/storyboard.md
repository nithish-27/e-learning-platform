# Student authentication: storyboard

| | |
|---|---|
| Persona | Student |
| Video | [video.mp4](video.mp4), 1 min 40 s, 1920 x 1080, narrated, subtitles burned in |
| Subtitles | [subtitles.srt](subtitles.srt) |

One row per shot. Every application shot is the real application running against the demo database.

| # | Time | Chapter | Screen and action | Narration (start) |
|---:|---|---|---|---|
| 1 | 0:00 to 0:07 | Introduction | Card: "Student authentication" | This video shows how a new student creates an account, signs in, and what the student r... |
| 2 | 0:07 to 0:18 | Purpose | Card: "Students create their own accounts" | Students sign up on their own. Registration gives them a personal account with the stud... |
| 3 | 0:18 to 0:26 | Functionality | Card: "What this module does" | The module covers registration with validation, login, the student navigation, the refu... |
| 4 | 0:27 to 0:32 | Live demonstration | Login page; "Create an account" link | A new student, Priya Shah, opens the login page and chooses Create an account. |
| 5 | 0:32 to 0:38 | Live demonstration | Empty form submitted; each field shows its error | If she submits the empty form, every field explains what is missing, before anything is... |
| 6 | 0:38 to 0:43 | Live demonstration | Name, email and password typed (password as dots) | She enters her name, her email, and a password of at least eight characters. |
| 7 | 0:43 to 0:51 | Live demonstration | Create account; login page with the confirmation and the email filled in | The account is created with the student role. The application confirms it, and fills in... |
| 8 | 0:51 to 0:53 | Live demonstration | Password typed; Log in; the student dashboard opens | She types her password and logs in. |
| 9 | 0:53 to 1:01 | Live demonstration | Student dashboard; sidebar with Dashboard, Courses, My courses, Tests, History | Students land on their own dashboard. The menu has student pages only: courses, my cour... |
| 10 | 1:01 to 1:09 | Live demonstration | Address /admin opened; page "You do not have access to this page." | If she opens an admin address, the application refuses. The API rejects admin requests... |
| 11 | 1:09 to 1:11 | Live demonstration | Logout; back on the login page | Logout ends her session. |
| 12 | 1:11 to 1:21 | Technical explanation | Card: "Registration" | Registration always creates a student: a role sent by the client is rejected. Passwords... |
| 13 | 1:21 to 1:31 | Technical explanation | Card: "Two layers of role checks" | Each page checks the role in the browser, and every API route checks it again on the se... |
| 14 | 1:31 to 1:37 | Conclusion | Card: "Summary" | Priya has an account. In the next video she browses the catalogue and enrolls in a course. |
| 15 | 1:37 to 1:39 | Conclusion | Card: "Thank you for watching" | Thank you for watching. |

## Visual design

- Frame: 1920 x 1080 at 30 fps; the browser viewport is 1280 x 720 CSS pixels at device scale 1.5, so text is large enough to read.
- Theme: the application in light mode.
- Opening and closing titles, and the purpose, functionality and technical chapters, are full-screen cards in the same font as the application.
- During application shots, a label at the top names the chapter, a pointer shows the mouse, and a ripple marks each click.
- Subtitles are burned in at the bottom; the same text is in subtitles.srt.
