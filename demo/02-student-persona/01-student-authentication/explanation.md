# Student authentication: explanation

| | |
|---|---|
| Persona | Student |
| Video | [video.mp4](video.mp4), 1 min 40 s, 1920 x 1080, narrated, subtitles burned in |
| Subtitles | [subtitles.srt](subtitles.srt) |

## Summary

A new student, Priya Shah, registers, sees the form validation, logs in, lands on the student dashboard, is refused an admin page, and logs out.

## Purpose

Students create their own accounts. This video shows registration, login and the limits of the student role.

## Functionality shown

- Self-registration with name, email and password
- Field validation before anything is sent
- Accounts are always created with the student role
- After registration the login page is pre-filled with the new email
- Student-only navigation; admin pages are refused
- Logout

## Chapters

| Time | Chapter | Content |
|---|---|---|
| 0:00 | Introduction | Opening title and what the video covers |
| 0:07 | Purpose | Students create their own accounts |
| 0:18 | Functionality | What the module does |
| 0:27 | Live demonstration | Register Priya Shah, log in, try an admin page, log out |
| 1:11 | Technical explanation | Registration rules and role checks |
| 1:31 | Conclusion | Summary and closing title |

## Technical explanation

- The register form and the API use the same Zod schema: name required, valid email, password of at least 8 characters.
- The API creates every self-registered account with the student role; a `role` field sent by the client is rejected as an unknown field.
- Emails are unique (unique index on `users.email`); a duplicate answers 409 `EMAIL_TAKEN`.
- Passwords are hashed with argon2; the API never returns them.
- The web app checks the role on every page (`RequireRole`), and every API route checks it again; the wrong role gets 403 `FORBIDDEN`.

### API endpoints used

| Endpoint | Purpose |
|---|---|
| `POST /api/v1/auth/register` | Creates a student account |
| `POST /api/v1/auth/login` | Signs the student in |
| `GET /api/v1/me/dashboard` | Student dashboard |
| `POST /api/v1/auth/logout` | Ends the session |

## Demonstration data

- New demo student Priya Shah, `priya.shah@example.test`, registered during the recording. The password comes from the environment and appears only as dots.

## Related documents

- [API documentation](../../../docs/api-documentation.md)
- [Database schema](../../../docs/database-schema.md)
