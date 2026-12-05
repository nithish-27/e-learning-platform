# Administrator authentication: storyboard

| | |
|---|---|
| Persona | Administrator |
| Video | [video.mp4](video.mp4), 2 min 02 s, 1920 x 1080, narrated, subtitles burned in |
| Subtitles | [subtitles.srt](subtitles.srt) |

One row per shot. Every application shot is the real application running against the demo database.

| # | Time | Chapter | Screen and action | Narration (start) |
|---:|---|---|---|---|
| 1 | 0:00 to 0:09 | Introduction | Card: "Administrator authentication" | This video shows how the administrator signs in and out of the E-Learning Platform, and... |
| 2 | 0:09 to 0:13 | Purpose | Card: "Only administrators manage content" | Course and test management must be limited to administrators. |
| 3 | 0:13 to 0:20 | Purpose | Card: "Only administrators manage content" | Authentication proves who the user is, keeps them signed in while they work, and ends t... |
| 4 | 0:20 to 0:32 | Functionality | Card: "What this module does" | The module covers login with validation, a general error for wrong credentials, a redir... |
| 5 | 0:32 to 0:41 | Live demonstration | Visitor opens /admin directly and is sent to the login page | First, a visitor opens the admin dashboard address directly. Without a session, the app... |
| 6 | 0:41 to 0:45 | Live demonstration | Demo email typed; a wrong password typed; Log in | The administrator enters the demo email, but mistypes the password. |
| 7 | 0:45 to 0:54 | Live demonstration | Error banner: "Email or password is incorrect." | The API answers with one general message, Email or password is incorrect, so it never r... |
| 8 | 0:54 to 0:59 | Live demonstration | Correct password typed (dots only); Log in; the dashboard opens | Now with the correct password. The password field shows dots only. |
| 9 | 0:59 to 1:04 | Live demonstration | Admin dashboard, the page that was requested | After login, the application returns to the page that was requested: the admin dashboard. |
| 10 | 1:04 to 1:12 | Live demonstration | Browser reload; the dashboard comes back without a new login | Reloading the page does not log the administrator out. The application restores the ses... |
| 11 | 1:12 to 1:21 | Live demonstration | Logout; opening /admin/courses afterwards lands on the login page | Finally, Logout ends the session. The refresh token is revoked on the server, and the a... |
| 12 | 1:21 to 1:34 | Technical explanation | Card: "Authentication endpoints" | The login endpoint verifies the password hash with argon2 and returns a JWT access toke... |
| 13 | 1:34 to 1:46 | Technical explanation | Card: "Session security" | The refresh token travels in an HttpOnly, Secure, SameSite Strict cookie. Every refresh... |
| 14 | 1:46 to 1:53 | Technical explanation | Card: "Session security" | Refresh and logout also check the request origin, and login attempts are limited to ten... |
| 15 | 1:53 to 2:00 | Conclusion | Card: "Summary" | The administrator can now sign in safely, and only administrators can reach the admin p... |
| 16 | 2:00 to 2:01 | Conclusion | Card: "Thank you for watching" | Thank you for watching. |

## Visual design

- Frame: 1920 x 1080 at 30 fps; the browser viewport is 1280 x 720 CSS pixels at device scale 1.5, so text is large enough to read.
- Theme: the application in light mode.
- Opening and closing titles, and the purpose, functionality and technical chapters, are full-screen cards in the same font as the application.
- During application shots, a label at the top names the chapter, a pointer shows the mouse, and a ripple marks each click.
- Subtitles are burned in at the bottom; the same text is in subtitles.srt.
