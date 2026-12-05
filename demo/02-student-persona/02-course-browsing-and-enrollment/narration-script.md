# Course browsing and enrollment: narration script

| | |
|---|---|
| Persona | Student |
| Video | [video.mp4](video.mp4), 1 min 28 s, 1920 x 1080, narrated, subtitles burned in |
| Subtitles | [subtitles.srt](subtitles.srt) |

The narration as recorded. Times are from the start of the video. Text in brackets describes what is on screen; it is not spoken.

## Introduction (0:00 to 0:05)

**0:00** [Card: "Course browsing and enrollment"] This video shows how a student finds a course in the catalogue and enrolls in it.

## Purpose (0:05 to 0:13)

**0:05** [Card: "Students choose what to learn"] Students decide which courses to take. Enrolling in a course unlocks its tests, and the platform tracks progress in each course.

## Functionality (0:13 to 0:22)

**0:13** [Card: "What this module does"] The student browses the catalogue, opens a course to read about it, enrolls with one click, and follows the course in My courses and on the dashboard.

## Live demonstration (0:23 to 0:54)

**0:23** [Student dashboard, empty: "Start by browsing courses."] Priya is signed in. Her dashboard is still empty, and invites her to start by browsing courses.

**0:29** [Courses: the catalogue with the four enabled courses] She opens Courses, the catalogue of every enabled course, including the new Python for Beginners.

**0:35** [Course detail of "Python for Beginners": image, description, Enroll button] Each course opens a detail page with its image, the full description, and an Enroll button.

**0:41** [Enroll; confirmation "Enrolled."] Enroll adds the course to her list straight away.

**0:44** [My courses: the course with its progress, no tests completed yet] My courses shows her courses with their progress. She has not completed a test yet.

**0:49** [Dashboard: one enrolled course and its progress bar] Her dashboard now counts one enrolled course, with a progress bar for it.

## Technical explanation (0:54 to 1:19)

**0:54** [Card: "Enrollment endpoints"] The catalogue endpoint returns enabled courses only, page by page. Enrolling twice is refused with a conflict, and a unique index in MongoDB guarantees one enrollment per student and course.

**1:08** [Card: "Progress"] Progress is computed from her submitted attempts: completed tests out of the active tests in each course. After she enrolls, the app refreshes every page that shows her courses.

## Conclusion (1:19 to 1:27)

**1:19** [Card: "Summary"] Priya is enrolled and the course test is now open to her. In the next video she takes it.

**1:25** [Card: "Thank you for watching"] Thank you for watching.

---

231 words of narration in 1 min 28 s.
