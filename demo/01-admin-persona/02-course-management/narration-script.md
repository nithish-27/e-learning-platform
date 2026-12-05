# Course management: narration script

| | |
|---|---|
| Persona | Administrator |
| Video | [video.mp4](video.mp4), 1 min 53 s, 1920 x 1080, narrated, subtitles burned in |
| Subtitles | [subtitles.srt](subtitles.srt) |

The narration as recorded. Times are from the start of the video. Text in brackets describes what is on screen; it is not spoken.

## Introduction (0:00 to 0:08)

**0:00** [Card: "Course management"] This video shows how the administrator creates and manages courses: from a new draft to a course that students can see.

## Purpose (0:08 to 0:17)

**0:08** [Card: "Courses organise the learning content"] Courses organise the learning content. The administrator decides what each course is called, how it looks in the catalogue, and when students can see it.

## Functionality (0:17 to 0:27)

**0:17** [Card: "What this module does"] An administrator can create a course with a thumbnail, enable or disable it, edit it, see its enrolled students, and delete it after a confirmation.

## Live demonstration (0:27 to 1:21)

**0:27** [Courses page with the seeded courses] The Courses page lists the existing demo courses, with their image, their status, and how many students are enrolled.

**0:35** [New course form] To add a course, the administrator selects New course.

**0:38** [Title "Python for Beginners" and a description typed; the character counter updates] The title and description are required. The form counts the characters and checks them before anything is sent.

**0:45** [Status left at Disabled; thumbnail image chosen and previewed] The status starts as Disabled, so students will not see the course until it is ready. A thumbnail image is added for the catalogue.

**0:53** [Save; the new course detail page opens] Save creates the course, uploads the image, and opens the course page.

**0:58** [Course list; the switch of "Python for Beginners" turned on; toast "Course enabled."] In the course list, the new course is disabled. One click on its switch enables it, and a confirmation appears.

**1:04** [Edit form; one sentence added to the description; Save] Edit changes the details. Here the description gets one more sentence.

**1:09** [JavaScript Basics detail page, scrolled to the enrolled students] The page of JavaScript Basics shows its enrolled students: who joined, and when.

**1:14** [Delete opens a confirmation dialog; Cancel] Delete asks for confirmation first and explains what happens to the course. Here the administrator cancels.

## Technical explanation (1:21 to 1:45)

**1:21** [Card: "Course endpoints"] Each form calls the admin course endpoints. The server validates every field with the same Zod schema as the form, and only administrators may call them.

**1:31** [Card: "Images and deletion"] Thumbnails are checked by their content, not by their file name, and converted on the server to a standard size without metadata.

**1:39** [Card: "Images and deletion"] Deleting a course is a soft delete, so the students' past results stay in their history.

## Conclusion (1:45 to 1:53)

**1:45** [Card: "Summary"] The new course is ready and visible to students. Next, the administrator adds a test to it.

**1:51** [Card: "Thank you for watching"] Thank you for watching.

---

298 words of narration in 1 min 53 s.
