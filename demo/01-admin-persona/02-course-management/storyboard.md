# Course management: storyboard

| | |
|---|---|
| Persona | Administrator |
| Video | [video.mp4](video.mp4), 1 min 53 s, 1920 x 1080, narrated, subtitles burned in |
| Subtitles | [subtitles.srt](subtitles.srt) |

One row per shot. Every application shot is the real application running against the demo database.

| # | Time | Chapter | Screen and action | Narration (start) |
|---:|---|---|---|---|
| 1 | 0:00 to 0:08 | Introduction | Card: "Course management" | This video shows how the administrator creates and manages courses: from a new draft to... |
| 2 | 0:08 to 0:17 | Purpose | Card: "Courses organise the learning content" | Courses organise the learning content. The administrator decides what each course is ca... |
| 3 | 0:17 to 0:27 | Functionality | Card: "What this module does" | An administrator can create a course with a thumbnail, enable or disable it, edit it, s... |
| 4 | 0:27 to 0:35 | Live demonstration | Courses page with the seeded courses | The Courses page lists the existing demo courses, with their image, their status, and h... |
| 5 | 0:35 to 0:38 | Live demonstration | New course form | To add a course, the administrator selects New course. |
| 6 | 0:38 to 0:45 | Live demonstration | Title "Python for Beginners" and a description typed; the character counter updates | The title and description are required. The form counts the characters and checks them... |
| 7 | 0:45 to 0:53 | Live demonstration | Status left at Disabled; thumbnail image chosen and previewed | The status starts as Disabled, so students will not see the course until it is ready. A... |
| 8 | 0:53 to 0:58 | Live demonstration | Save; the new course detail page opens | Save creates the course, uploads the image, and opens the course page. |
| 9 | 0:58 to 1:04 | Live demonstration | Course list; the switch of "Python for Beginners" turned on; toast "Course enabled." | In the course list, the new course is disabled. One click on its switch enables it, and... |
| 10 | 1:04 to 1:09 | Live demonstration | Edit form; one sentence added to the description; Save | Edit changes the details. Here the description gets one more sentence. |
| 11 | 1:09 to 1:14 | Live demonstration | JavaScript Basics detail page, scrolled to the enrolled students | The page of JavaScript Basics shows its enrolled students: who joined, and when. |
| 12 | 1:14 to 1:21 | Live demonstration | Delete opens a confirmation dialog; Cancel | Delete asks for confirmation first and explains what happens to the course. Here the ad... |
| 13 | 1:21 to 1:31 | Technical explanation | Card: "Course endpoints" | Each form calls the admin course endpoints. The server validates every field with the s... |
| 14 | 1:31 to 1:39 | Technical explanation | Card: "Images and deletion" | Thumbnails are checked by their content, not by their file name, and converted on the s... |
| 15 | 1:39 to 1:45 | Technical explanation | Card: "Images and deletion" | Deleting a course is a soft delete, so the students' past results stay in their history. |
| 16 | 1:45 to 1:51 | Conclusion | Card: "Summary" | The new course is ready and visible to students. Next, the administrator adds a test to... |
| 17 | 1:51 to 1:53 | Conclusion | Card: "Thank you for watching" | Thank you for watching. |

## Visual design

- Frame: 1920 x 1080 at 30 fps; the browser viewport is 1280 x 720 CSS pixels at device scale 1.5, so text is large enough to read.
- Theme: the application in light mode.
- Opening and closing titles, and the purpose, functionality and technical chapters, are full-screen cards in the same font as the application.
- During application shots, a label at the top names the chapter, a pointer shows the mouse, and a ripple marks each click.
- Subtitles are burned in at the bottom; the same text is in subtitles.srt.
