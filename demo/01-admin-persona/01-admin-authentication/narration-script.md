# Administrator authentication: narration script

| | |
|---|---|
| Persona | Administrator |
| Video | [video.mp4](video.mp4), 2 min 03 s, 1920 x 1080, narrated, subtitles burned in |
| Subtitles | [subtitles.srt](subtitles.srt) |

The narration as recorded. Times are from the start of the video. Text in brackets describes what is on screen; it is not spoken.

## Introduction (0:00 to 0:09)

**0:00** [Card: "Administrator authentication"] This video shows how the administrator signs in and out of the E-Learning Platform, and how the application protects the admin pages.

## Purpose (0:09 to 0:20)

**0:09** [Card: "Only administrators manage content"] Course and test management must be limited to administrators.

**0:13** [Card: "Only administrators manage content"] Authentication proves who the user is, keeps them signed in while they work, and ends the session safely when they leave.

## Functionality (0:20 to 0:32)

**0:20** [Card: "What this module does"] The module covers login with validation, a general error for wrong credentials, a redirect back to the requested page, a session that is restored after a reload, and logout.

## Live demonstration (0:32 to 1:21)

**0:32** [Visitor opens /admin directly and is sent to the login page] First, a visitor opens the admin dashboard address directly. Without a session, the application sends them to the login page.

**0:41** [Demo email typed; a wrong password typed; Log in] The administrator enters the demo email, but mistypes the password.

**0:46** [Error banner: "Email or password is incorrect."] The API answers with one general message, Email or password is incorrect, so it never reveals which accounts exist.

**0:54** [Correct password typed (dots only); Log in; the dashboard opens] Now with the correct password. The password field shows dots only.

**0:59** [Admin dashboard, the page that was requested] After login, the application returns to the page that was requested: the admin dashboard.

**1:05** [Browser reload; the dashboard comes back without a new login] Reloading the page does not log the administrator out. The application restores the session from a secure refresh cookie.

**1:13** [Logout; opening /admin/courses afterwards lands on the login page] Finally, Logout ends the session. The refresh token is revoked on the server, and the admin pages can no longer be opened.

## Technical explanation (1:21 to 1:54)

**1:21** [Card: "Authentication endpoints"] The login endpoint verifies the password hash with argon2 and returns a JWT access token that lasts fifteen minutes. The web app keeps it in memory only, never in local storage.

**1:34** [Card: "Session security"] The refresh token travels in an HttpOnly, Secure, SameSite Strict cookie. Every refresh replaces it, and reusing an old token revokes the whole session.

**1:47** [Card: "Session security"] Refresh and logout also check the request origin, and login attempts are limited to ten per fifteen minutes.

## Conclusion (1:54 to 2:02)

**1:54** [Card: "Summary"] The administrator can now sign in safely, and only administrators can reach the admin pages.

**2:00** [Card: "Thank you for watching"] Thank you for watching.

---

288 words of narration in 2 min 03 s.
