# Administrator persona

The administrator runs the platform: they sign in to the admin area, create and publish courses, write and activate timed tests, and follow the activity on the dashboard. Administrators cannot register themselves; the first admin account is created with `npm run db:seed`.

Demo account: `admin@demo.example.test` (password from the environment, shown as dots).

4 videos, 7 min 33 s in total. Watch them in order: each one continues from the state the previous one left.

| # | Video | Duration | Description |
|---:|---|---|---|
| 1 | [Administrator authentication](01-admin-authentication/) | 2 min 02 s | The administrator signs in and out. The video shows route protection, the error for a wrong password, the return to the requested page after login, the session surviving a page reload, and logout. |
| 2 | [Course management](02-course-management/) | 1 min 53 s | The administrator creates the course "Python for Beginners" with a thumbnail, enables it from the course list, edits its description, views the enrolled students of a course, and opens the delete confirmation. |
| 3 | [Test management](03-test-management/) | 2 min 13 s | The administrator creates the timed test "Python basics" for the course "Python for Beginners", writes three multiple choice questions in the question builder, saves them, activates the test, and shows why a test without questions cannot be activated. |
| 4 | [Admin dashboard](04-admin-dashboard/) | 1 min 24 s | The administrator reads the dashboard after the student activity of the earlier videos: the four totals, the recent enrollments and the recent submissions. They then check the enrolled students of a course and filter the test list by course. |

Each folder holds the video, its subtitles, an explanation, the narration script, the storyboard and the recording checklist. See the [demo README](../README.md) for how the videos were produced.
