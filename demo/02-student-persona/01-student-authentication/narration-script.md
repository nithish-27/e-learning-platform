# Student authentication: narration script

| | |
|---|---|
| Persona | Student |
| Video | [video.mp4](video.mp4), 1 min 40 s, 1920 x 1080, narrated, subtitles burned in |
| Subtitles | [subtitles.srt](subtitles.srt) |

The narration as recorded. Times are from the start of the video. Text in brackets describes what is on screen; it is not spoken.

## Introduction (0:00 to 0:07)

**0:00** [Card: "Student authentication"] This video shows how a new student creates an account, signs in, and what the student role can and cannot open.

## Purpose (0:07 to 0:18)

**0:07** [Card: "Students create their own accounts"] Students sign up on their own. Registration gives them a personal account with the student role, so they see their own courses and results, and nothing from the admin area.

## Functionality (0:18 to 0:26)

**0:18** [Card: "What this module does"] The module covers registration with validation, login, the student navigation, the refusal of admin pages, and logout.

## Live demonstration (0:27 to 1:11)

**0:27** [Login page; "Create an account" link] A new student, Priya Shah, opens the login page and chooses Create an account.

**0:32** [Empty form submitted; each field shows its error] If she submits the empty form, every field explains what is missing, before anything is sent.

**0:38** [Name, email and password typed (password as dots)] She enters her name, her email, and a password of at least eight characters.

**0:43** [Create account; login page with the confirmation and the email filled in] The account is created with the student role. The application confirms it, and fills in her email on the login page.

**0:51** [Password typed; Log in; the student dashboard opens] She types her password and logs in.

**0:53** [Student dashboard; sidebar with Dashboard, Courses, My courses, Tests, History] Students land on their own dashboard. The menu has student pages only: courses, my courses, tests and history.

**1:01** [Address /admin opened; page "You do not have access to this page."] If she opens an admin address, the application refuses. The API rejects admin requests from students as well.

**1:09** [Logout; back on the login page] Logout ends her session.

## Technical explanation (1:11 to 1:31)

**1:11** [Card: "Registration"] Registration always creates a student: a role sent by the client is rejected. Passwords are hashed with argon2, and each email can be used only once.

**1:21** [Card: "Two layers of role checks"] Each page checks the role in the browser, and every API route checks it again on the server, answering 403 Forbidden to the wrong role.

## Conclusion (1:31 to 1:39)

**1:31** [Card: "Summary"] Priya has an account. In the next video she browses the catalogue and enrolls in a course.

**1:37** [Card: "Thank you for watching"] Thank you for watching.

---

252 words of narration in 1 min 40 s.
