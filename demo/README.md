# E-Learning Platform: demo videos

Narrated demo videos of the E-Learning Platform, recorded from the real running application in light mode at 1920 x 1080. 11 videos, 20 min 11 s in total (32.7 MB).

Every video follows the same sequence: introduction (opening title), purpose, functionality, live demonstration, technical explanation, and conclusion (closing title). A label at the top of each application shot names the current chapter.

## Videos

| Video | Duration | Description |
|---|---|---|
| [Application overview](00-application-overview/) | 2 min 00 s | A short tour of the E-Learning Platform: what it is for, its two roles, the main screens of each role, and how it is built. It introduces the videos that follow. |

### Administrator persona

See [01-admin-persona/](01-admin-persona/).

| Video | Duration | Description |
|---|---|---|
| [Administrator authentication](01-admin-persona/01-admin-authentication/) | 2 min 02 s | The administrator signs in and out. The video shows route protection, the error for a wrong password, the return to the requested page after login, the session surviving a page reload, and logout. |
| [Course management](01-admin-persona/02-course-management/) | 1 min 53 s | The administrator creates the course "Python for Beginners" with a thumbnail, enables it from the course list, edits its description, views the enrolled students of a course, and opens the delete confirmation. |
| [Test management](01-admin-persona/03-test-management/) | 2 min 13 s | The administrator creates the timed test "Python basics" for the course "Python for Beginners", writes three multiple choice questions in the question builder, saves them, activates the test, and shows why a test without questions cannot be activated. |
| [Admin dashboard](01-admin-persona/04-admin-dashboard/) | 1 min 24 s | The administrator reads the dashboard after the student activity of the earlier videos: the four totals, the recent enrollments and the recent submissions. They then check the enrolled students of a course and filter the test list by course. |

### Student persona

See [02-student-persona/](02-student-persona/).

| Video | Duration | Description |
|---|---|---|
| [Student authentication](02-student-persona/01-student-authentication/) | 1 min 39 s | A new student, Priya Shah, registers, sees the form validation, logs in, lands on the student dashboard, is refused an admin page, and logs out. |
| [Course browsing and enrollment](02-student-persona/02-course-browsing-and-enrollment/) | 1 min 28 s | Priya Shah browses the course catalogue, opens "Python for Beginners", enrolls, and sees the course in My courses and on her dashboard. |
| [Test taking](02-student-persona/03-test-taking/) | 1 min 29 s | Priya Shah starts the timed test "Python basics", answers its three questions while the timer runs, submits, and sees her score straight away. |
| [Results and history](02-student-persona/04-results-and-history/) | 1 min 24 s | Priya Shah reviews her result for "Python basics": the score, the percentage and every question with her answer and the correct answer. She then checks her history, her course progress and her dashboard. |

### Workflow and technical

| Video | Duration | Description |
|---|---|---|
| [End-to-end workflow](03-end-to-end-workflow/) | 2 min 04 s | One continuous run through the whole platform: the administrator creates the course "Data Visualization", creates and activates the test "Charts quiz"; a new student, Maya Patel, registers, enrolls, takes and submits the test, and views her result. |
| [Technical demonstration](04-technical-demonstration/) | 2 min 35 s | A look behind the user interface: the interactive API reference generated from the validation schemas, the health check and the error envelope of the running API, the automated test summary, and the Postman run, followed by the architecture and security design. |

## Suggested viewing order

1. Application overview
2. Administrator: authentication, course management, test management, dashboard
3. Student: authentication, course browsing and enrollment, test taking, results and history
4. End-to-end workflow
5. Technical demonstration

The videos were recorded as one story on one demo database: the course and test the administrator creates are the ones the student enrolls in and takes, and the dashboard video shows the resulting activity. The admin dashboard video was recorded after the student videos for that reason.

## Files in each video folder

| File | Contents |
|---|---|
| `video.mp4` | The recorded video: 1920 x 1080, H.264, 30 fps, narrated, subtitles burned in |
| `subtitles.srt` | The narration as timed subtitles, generated from the same timings as the audio |
| `explanation.md` | What the video shows, why, the chapters, the technical explanation and the API endpoints used |
| `narration-script.md` | The narration with its time codes and what is on screen |
| `storyboard.md` | Every shot with its time range, screen and action |
| `recording-checklist.md` | What to prepare and check before and after recording, and the production record |

## How the videos were produced

- **Application:** the API and web app from this repository, running locally against a dedicated demo database (`elearn_demo`) seeded by [tools/seed-demo-data.cjs](tools/seed-demo-data.cjs). Nothing is mocked, and no screen is a static mockup.
- **Recording:** Playwright drives Chromium (viewport 1280 x 720 at device scale 1.5) and the screen is captured through the Chrome DevTools screencast. The recorder stops on any page error or server error, so each video shows steps that worked.
- **Narration:** synthesised offline with the Kokoro-82M text-to-speech model (Apache-2.0), voice af_heart. It is a synthetic voice, not a human narrator.
- **Subtitles:** generated from the narration text and timed from the length of each spoken line; burned into the video and also provided as `subtitles.srt`.
- **Overlays:** the opening and closing titles, the purpose, functionality, technical and conclusion cards, the pointer, the click ripple and the chapter label are added for viewers. All application screens are real.
- **Reproducing:** see [tools/README.md](tools/README.md).

## Demo accounts and data

| Account | Role | Notes |
|---|---|---|
| admin@demo.example.test | Administrator | Created by `npm run db:seed` on the demo database |
| asha.rao@example.test, daniel.kim@example.test | Student | Seeded with enrollments and results |
| priya.shah@example.test | Student | Registers in the student authentication video |
| maya.patel@example.test | Student | Registers in the end-to-end video |

All addresses use the reserved `example.test` domain. Passwords were generated for the recording, kept in environment variables, and typed only into password fields (shown as dots); they are not in this repository. Course names, questions and student names are invented demonstration data.

## Limitations

- The narration is synthetic speech. Re-record with a human narrator by reading `narration-script.md` over the video, keeping the time codes.
- In the recording environment the network blocks cdn.jsdelivr.net, where the API reference page loads its Scalar script. For the technical demonstration the recorder served the identical script from the `@scalar/api-reference` npm package. The page, the API and the OpenAPI document are otherwise unchanged.
- The videos show the application as of the recording date in each `recording-checklist.md`. Re-record after interface changes.
