# Application overview: storyboard

| | |
|---|---|
| Persona | Both (administrator and student) |
| Video | [video.mp4](video.mp4), 2 min 00 s, 1920 x 1080, narrated, subtitles burned in |
| Subtitles | [subtitles.srt](subtitles.srt) |

One row per shot. Every application shot is the real application running against the demo database.

| # | Time | Chapter | Screen and action | Narration (start) |
|---:|---|---|---|---|
| 1 | 0:00 to 0:09 | Introduction | Card: "Welcome to the E-Learning Platform" | Welcome to the E-Learning Platform. This overview introduces the application, its two u... |
| 2 | 0:09 to 0:17 | Purpose | Card: "Courses, tests and progress in one place" | The platform lets an organisation publish courses with short multiple choice tests, and... |
| 3 | 0:17 to 0:23 | Purpose | Card: "Courses, tests and progress in one place" | Everything runs in one web application, and each user sees only the screens for their r... |
| 4 | 0:23 to 0:29 | Functionality | Card: "Seven modules, two roles" | There are seven functional modules. Administrators manage courses, tests, and a dashboard. |
| 5 | 0:29 to 0:38 | Functionality | Card: "Seven modules, two roles" | Students browse and enroll in courses, take timed tests, and review their results and h... |
| 6 | 0:39 to 0:45 | Live demonstration | Login page; the administrator signs in with the demo account | Let's start as the administrator. The demo uses a dedicated demo account and safe sampl... |
| 7 | 0:45 to 0:54 | Live demonstration | Administrator dashboard: totals, recent enrollments and recent submissions | The administrator lands on the dashboard: totals for students, courses, tests and attem... |
| 8 | 0:54 to 1:00 | Live demonstration | Courses page: thumbnail, title, status switch, enrolled count, actions | The Courses page lists every course with its image, its status, and the number of enrol... |
| 9 | 1:00 to 1:06 | Live demonstration | Tests page: course, questions, duration and status of each test | The Tests page lists the tests of every course, with their questions, duration and status. |
| 10 | 1:06 to 1:12 | Live demonstration | Logout, then the demo student Asha Rao signs in | Now the student view. After logging out, Asha Rao, a demo student, signs in. |
| 11 | 1:12 to 1:20 | Live demonstration | Student dashboard: enrolled courses, completed tests, course progress, latest results | Her dashboard shows her enrolled courses, her completed tests, the progress in each cou... |
| 12 | 1:20 to 1:24 | Live demonstration | Course catalogue with the enabled courses | The catalogue shows every course that is open for enrollment. |
| 13 | 1:24 to 1:28 | Live demonstration | Tests page, then History page | Tests lists the tests she can take, and History keeps every test she has submitted. |
| 14 | 1:28 to 1:37 | Technical explanation | Card: "How it is built" | Under the hood, a React single-page application talks to an Express REST API, which sto... |
| 15 | 1:37 to 1:47 | Technical explanation | Card: "How it is built" | Requests are validated with Zod schemas shared by the browser and the server, and sessi... |
| 16 | 1:47 to 1:57 | Conclusion | Card: "Summary" | The next videos show each module in detail: first the administrator, then the student,... |
| 17 | 1:57 to 1:59 | Conclusion | Card: "Thank you for watching" | Thank you for watching. |

## Visual design

- Frame: 1920 x 1080 at 30 fps; the browser viewport is 1280 x 720 CSS pixels at device scale 1.5, so text is large enough to read.
- Theme: the application in light mode.
- Opening and closing titles, and the purpose, functionality and technical chapters, are full-screen cards in the same font as the application.
- During application shots, a label at the top names the chapter, a pointer shows the mouse, and a ripple marks each click.
- Subtitles are burned in at the bottom; the same text is in subtitles.srt.
