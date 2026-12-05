# End-to-end workflow: narration script

| | |
|---|---|
| Persona | Administrator, then student |
| Video | [video.mp4](video.mp4), 2 min 05 s, 1920 x 1080, narrated, subtitles burned in |
| Subtitles | [subtitles.srt](subtitles.srt) |

The narration as recorded. Times are from the start of the video. Text in brackets describes what is on screen; it is not spoken.

## Introduction (0:00 to 0:10)

**0:00** [Card: "From a new course to a student result"] This video runs the whole platform in one go: the administrator publishes a new course and test, and a brand new student takes it and sees her result.

## Purpose (0:10 to 0:17)

**0:10** [Card: "All modules working together"] The module videos show each feature on its own. This one shows them working together, without any preparation in between.

## Functionality (0:17 to 0:28)

**0:17** [Card: "The workflow"] The administrator creates a course, then creates and activates a test. A new student registers, enrolls, takes and submits the test, and views her result.

## Live demonstration (0:28 to 1:38)

**0:28** [Administrator logs in] The administrator signs in.

**0:33** [New course "Data Visualization": title, description, status Enabled, thumbnail] Step one: a new course, Data Visualization. This time it is enabled straight away, with a thumbnail.

**0:42** [Save; the course page opens] Save creates the course.

**0:44** [New test "Charts quiz" for "Data Visualization", 5 minutes; Create and add questions] Step two: a five-minute test called Charts quiz for the new course.

**0:51** [Two questions added, each with its correct option marked] Two questions, each with one correct option.

**1:03** [Save, then Activate] Save, then Activate. The test is now live for students of the course.

**1:07** [Logout] The administrator logs out.

**1:10** [Register: Maya Patel; Create account] Step three: a new student, Maya Patel, creates an account.

**1:16** [Login with the pre-filled email; the student dashboard opens] She logs in and lands on her dashboard.

**1:19** [Catalogue; "Data Visualization"; Enroll; "Enrolled."] Step four: she finds Data Visualization in the catalogue and enrolls.

**1:24** [Tests; Start "Charts quiz"; Start test] Step five: the new test is waiting in her Tests page. She starts it.

**1:28** [Both questions answered correctly; Submit; Submit test] She answers both questions and submits.

**1:33** [Result page: 2 / 2, 100%] Step six: her result, two out of two.

**1:35** [History with the submitted attempt] And the attempt is saved in her history.

## Technical explanation (1:38 to 1:55)

**1:38** [Card: "Behind the scenes"] Behind the scenes, every step was a request to the REST API, validated, checked against the user role, and stored in MongoDB. Nothing was mocked.

**1:48** [Card: "Behind the scenes"] The same journey also runs as an automated Playwright end-to-end test, so it is checked on every test run.

## Conclusion (1:55 to 2:05)

**1:55** [Card: "Summary"] From an empty course to a student result in a few minutes: the administrator and student modules work together as one platform.

**2:03** [Card: "Thank you for watching"] Thank you for watching.

---

269 words of narration in 2 min 05 s.
