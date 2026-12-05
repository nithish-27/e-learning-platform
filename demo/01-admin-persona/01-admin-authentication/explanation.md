# Administrator authentication: explanation

| | |
|---|---|
| Persona | Administrator |
| Video | [video.mp4](video.mp4), 2 min 03 s, 1920 x 1080, narrated, subtitles burned in |
| Subtitles | [subtitles.srt](subtitles.srt) |

## Summary

The administrator signs in and out. The video shows route protection, the error for a wrong password, the return to the requested page after login, the session surviving a page reload, and logout.

## Purpose

Course and test management must be limited to administrators. This video shows how the platform proves who the user is, keeps them signed in while they work, and ends the session safely.

## Functionality shown

- Admin pages redirect visitors without a session to the login page
- Wrong credentials give one general message that does not reveal which accounts exist
- After login the user returns to the page they asked for
- A page reload restores the session from the refresh cookie
- Logout revokes the session; admin pages are no longer reachable

## Chapters

| Time | Chapter | Content |
|---|---|---|
| 0:00 | Introduction | Opening title and what the video covers |
| 0:09 | Purpose | Only administrators manage content |
| 0:20 | Functionality | What the module does |
| 0:32 | Live demonstration | Protected route, wrong password, login, reload, logout |
| 1:21 | Technical explanation | Tokens, cookies, hashing and rate limits |
| 1:54 | Conclusion | Summary and closing title |

## Technical explanation

- Passwords are stored as argon2 hashes (`application/server/src/lib/password.js`).
- Login returns a JWT access token (HS256, 15 minutes) in the response body; the web app keeps it in memory only.
- The refresh token is set as an `HttpOnly; Secure; SameSite=Strict` cookie limited to `/api/v1/auth`. Each refresh rotates it; reusing an old token revokes the whole token family.
- Refresh and logout also require the `Origin` header to match the web app origin.
- Login and registration are rate limited to 10 requests per 15 minutes per IP address.
- The route guard `RequireRole` in the web app sends visitors without a session to `/login` and remembers the requested page.

### API endpoints used

| Endpoint | Purpose |
|---|---|
| `POST /api/v1/auth/login` | Verifies the credentials, returns the access token and sets the refresh cookie |
| `POST /api/v1/auth/refresh` | Rotates the refresh token and returns a new access token (used on reload) |
| `GET /api/v1/auth/me` | Returns the signed-in user |
| `POST /api/v1/auth/logout` | Revokes the refresh token and clears the cookie |

## Demonstration data

- Demo administrator `admin@demo.example.test`. The correct password comes from the environment and appears only as dots.
- The wrong password typed in the demo is a deliberate example, not a real credential.

## Related documents

- [API documentation](../../../docs/api-documentation.md)
- [System architecture](../../../docs/system-architecture.md)
