# Course management: explanation

| | |
|---|---|
| Persona | Administrator |
| Video | [video.mp4](video.mp4), 1 min 53 s, 1920 x 1080, narrated, subtitles burned in |
| Subtitles | [subtitles.srt](subtitles.srt) |

## Summary

The administrator creates the course "Python for Beginners" with a thumbnail, enables it from the course list, edits its description, views the enrolled students of a course, and opens the delete confirmation.

## Purpose

Courses organise the learning content and decide what students can see. This video shows every course operation an administrator has.

## Functionality shown

- Create a course with title, description, status and thumbnail
- Client-side validation before sending (required fields, character counter)
- Enable or disable a course from the list with one switch
- Edit a course
- Course detail with the list of enrolled students
- Delete with a confirmation that states the consequence

## Chapters

| Time | Chapter | Content |
|---|---|---|
| 0:00 | Introduction | Opening title and what the video covers |
| 0:08 | Purpose | Courses organise the learning content |
| 0:17 | Functionality | What the module does |
| 0:27 | Live demonstration | Create "Python for Beginners", enable it, edit it, view enrolled students, delete confirmation |
| 1:21 | Technical explanation | Course endpoints, validation, image processing, soft delete |
| 1:45 | Conclusion | Summary and closing title |

## Technical explanation

- The form and the API validate with the same Zod schema from `packages/shared`.
- Courses start disabled unless the administrator chooses Enabled; the student catalogue lists enabled courses only.
- The thumbnail upload accepts one JPEG, PNG or WebP of at most 2 MB. The server decodes it with sharp, rejects other formats by content, strips metadata, and stores an 800 x 450 WebP under a random name.
- Deleting a course is a soft delete: the record stays, and students keep their past results in their history.
- Every admin endpoint requires an administrator access token; a student token gets 403 Forbidden.

### API endpoints used

| Endpoint | Purpose |
|---|---|
| `GET /api/v1/admin/courses` | Lists courses, page by page, with enrolled counts |
| `POST /api/v1/admin/courses` | Creates a course |
| `PUT /api/v1/admin/courses/:id/thumbnail` | Uploads and converts the thumbnail |
| `PATCH /api/v1/admin/courses/:id` | Changes the status or the details |
| `GET /api/v1/admin/courses/:id` | Course detail |
| `GET /api/v1/admin/courses/:id/students` | Enrolled students of a course |
| `DELETE /api/v1/admin/courses/:id` | Soft delete |

## Demonstration data

- New course "Python for Beginners" created during the recording, with a generated gradient thumbnail.
- Seeded course JavaScript Basics with two demo students (Asha Rao, Daniel Kim) to show the enrolled students list.

## Related documents

- [API documentation](../../../docs/api-documentation.md)
- [Database schema](../../../docs/database-schema.md)
