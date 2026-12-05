# Application overview: narration script

| | |
|---|---|
| Persona | Both (administrator and student) |
| Video | [video.mp4](video.mp4), 2 min 01 s, 1920 x 1080, narrated, subtitles burned in |
| Subtitles | [subtitles.srt](subtitles.srt) |

The narration as recorded. Times are from the start of the video. Text in brackets describes what is on screen; it is not spoken.

## Introduction (0:00 to 0:09)

**0:00** [Card: "Welcome to the E-Learning Platform"] Welcome to the E-Learning Platform. This overview introduces the application, its two user roles, and the demo videos that follow.

## Purpose (0:09 to 0:23)

**0:09** [Card: "Courses, tests and progress in one place"] The platform lets an organisation publish courses with short multiple choice tests, and lets students learn and check their progress.

**0:17** [Card: "Courses, tests and progress in one place"] Everything runs in one web application, and each user sees only the screens for their role.

## Functionality (0:23 to 0:39)

**0:23** [Card: "Seven modules, two roles"] There are seven functional modules. Administrators manage courses, tests, and a dashboard.

**0:29** [Card: "Seven modules, two roles"] Students browse and enroll in courses, take timed tests, and review their results and history. Both roles share the same secure authentication.

## Live demonstration (0:39 to 1:30)

**0:39** [Login page; the administrator signs in with the demo account] Let's start as the administrator. The demo uses a dedicated demo account and safe sample data.

**0:46** [Administrator dashboard: totals, recent enrollments and recent submissions] The administrator lands on the dashboard: totals for students, courses, tests and attempts, with the latest enrollments and submissions.

**0:54** [Courses page: thumbnail, title, status switch, enrolled count, actions] The Courses page lists every course with its image, its status, and the number of enrolled students.

**1:01** [Tests page: course, questions, duration and status of each test] The Tests page lists the tests of every course, with their questions, duration and status.

**1:06** [Logout, then the demo student Asha Rao signs in] Now the student view. After logging out, Asha Rao, a demo student, signs in.

**1:14** [Student dashboard: enrolled courses, completed tests, course progress, latest results] Her dashboard shows her enrolled courses, her completed tests, the progress in each course, and her latest results.

**1:21** [Course catalogue with the enabled courses] The catalogue shows every course that is open for enrollment.

**1:25** [Tests page, then History page] Tests lists the tests she can take, and History keeps every test she has submitted.

## Technical explanation (1:30 to 1:48)

**1:30** [Card: "How it is built"] Under the hood, a React single-page application talks to an Express REST API, which stores its data in MongoDB.

**1:38** [Card: "How it is built"] Requests are validated with Zod schemas shared by the browser and the server, and sessions use a short-lived access token with a rotating refresh cookie.

## Conclusion (1:48 to 2:00)

**1:48** [Card: "Summary"] The next videos show each module in detail: first the administrator, then the student, then a complete end-to-end workflow, and finally a technical demonstration.

**1:59** [Card: "Thank you for watching"] Thank you for watching.

---

286 words of narration in 2 min 01 s.
