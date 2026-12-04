# Test management: narration script

| | |
|---|---|
| Persona | Administrator |
| Video | [video.mp4](video.mp4), 2 min 13 s, 1920 x 1080, narrated, subtitles burned in |
| Subtitles | [subtitles.srt](subtitles.srt) |

The narration as recorded. Times are from the start of the video. Text in brackets describes what is on screen; it is not spoken.

## Introduction (0:00 to 0:07)

**0:00** [Card: "Test management"] This video shows how the administrator writes a timed multiple choice test and publishes it to the students of a course.

## Purpose (0:07 to 0:18)

**0:07** [Card: "Tests measure what students learned"] Tests let students check what they learned. Each test belongs to one course, has a time limit, and becomes visible to enrolled students only when the administrator activates it.

## Functionality (0:18 to 0:29)

**0:18** [Card: "What this module does"] The administrator creates a test, writes its questions in the question builder, saves them, and activates or deactivates the test. The list can be filtered by course.

## Live demonstration (0:30 to 1:37)

**0:30** [Tests page with the seeded tests] The Tests page shows every test with its course, the number of questions, the duration and the status.

**0:36** [New test form: course "Python for Beginners", title "Python basics", duration 10 minutes] New test starts with the basics: the course, a title, and the duration in minutes.

**0:41** [Create and add questions; the question builder opens] Create and add questions saves the test as a draft and opens the question builder.

**0:47** [Question 1 typed with three options; option 1 marked correct] Each question has a text, two or more options, and exactly one correct answer.

**0:55** [Question 2 typed; option 2 marked correct] The second question checks Boolean values.

**1:03** [Question 3 typed; option 3 marked correct] And a third question about loops.

**1:12** [Save; message "All changes saved."] Save stores all the questions at once. The test is still inactive, so students cannot see it yet.

**1:18** [Activate; the button changes to Deactivate] Activate publishes the test to the students of the course. The button now offers Deactivate instead.

**1:25** [Tests page filtered by "Python for Beginners": "Python basics", 3 questions, 10 min, Active] Back in the list, filtering by course shows the new test: three questions, ten minutes, and active.

**1:31** [Filter back to all courses; the draft "Error handling" shows "Add a question to activate."] The draft test Error handling has no questions yet, so its switch is disabled and explains why.

## Technical explanation (1:37 to 2:03)

**1:37** [Card: "Test endpoints"] Questions are saved together in one request, and the server checks that each question has a text, at least two options, and exactly one correct option.

**1:47** [Card: "Rules enforced by the server"] A test cannot be activated without questions, and students only see active tests of the courses they joined.

**1:53** [Card: "Rules enforced by the server"] Correct answers never leave the server while a student is taking a test, and once someone has started, the duration is locked so every attempt is timed the same way.

## Conclusion (2:03 to 2:12)

**2:03** [Card: "Summary"] The test is live for the students of Python for Beginners. The last administrator video covers the dashboard.

**2:10** [Card: "Thank you for watching"] Thank you for watching.

---

315 words of narration in 2 min 13 s.
