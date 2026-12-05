# Course browsing and enrollment: storyboard

| | |
|---|---|
| Persona | Student |
| Video | [video.mp4](video.mp4), 1 min 28 s, 1920 x 1080, narrated, subtitles burned in |
| Subtitles | [subtitles.srt](subtitles.srt) |

One row per shot. Every application shot is the real application running against the demo database.

| # | Time | Chapter | Screen and action | Narration (start) |
|---:|---|---|---|---|
| 1 | 0:00 to 0:05 | Introduction | Card: "Course browsing and enrollment" | This video shows how a student finds a course in the catalogue and enrolls in it. |
| 2 | 0:05 to 0:13 | Purpose | Card: "Students choose what to learn" | Students decide which courses to take. Enrolling in a course unlocks its tests, and the... |
| 3 | 0:13 to 0:22 | Functionality | Card: "What this module does" | The student browses the catalogue, opens a course to read about it, enrolls with one cl... |
| 4 | 0:23 to 0:29 | Live demonstration | Student dashboard, empty: "Start by browsing courses." | Priya is signed in. Her dashboard is still empty, and invites her to start by browsing... |
| 5 | 0:29 to 0:35 | Live demonstration | Courses: the catalogue with the four enabled courses | She opens Courses, the catalogue of every enabled course, including the new Python for... |
| 6 | 0:35 to 0:41 | Live demonstration | Course detail of "Python for Beginners": image, description, Enroll button | Each course opens a detail page with its image, the full description, and an Enroll but... |
| 7 | 0:41 to 0:44 | Live demonstration | Enroll; confirmation "Enrolled." | Enroll adds the course to her list straight away. |
| 8 | 0:44 to 0:49 | Live demonstration | My courses: the course with its progress, no tests completed yet | My courses shows her courses with their progress. She has not completed a test yet. |
| 9 | 0:49 to 0:54 | Live demonstration | Dashboard: one enrolled course and its progress bar | Her dashboard now counts one enrolled course, with a progress bar for it. |
| 10 | 0:54 to 1:08 | Technical explanation | Card: "Enrollment endpoints" | The catalogue endpoint returns enabled courses only, page by page. Enrolling twice is r... |
| 11 | 1:08 to 1:19 | Technical explanation | Card: "Progress" | Progress is computed from her submitted attempts: completed tests out of the active tes... |
| 12 | 1:19 to 1:25 | Conclusion | Card: "Summary" | Priya is enrolled and the course test is now open to her. In the next video she takes it. |
| 13 | 1:25 to 1:27 | Conclusion | Card: "Thank you for watching" | Thank you for watching. |

## Visual design

- Frame: 1920 x 1080 at 30 fps; the browser viewport is 1280 x 720 CSS pixels at device scale 1.5, so text is large enough to read.
- Theme: the application in light mode.
- Opening and closing titles, and the purpose, functionality and technical chapters, are full-screen cards in the same font as the application.
- During application shots, a label at the top names the chapter, a pointer shows the mouse, and a ripple marks each click.
- Subtitles are burned in at the bottom; the same text is in subtitles.srt.
