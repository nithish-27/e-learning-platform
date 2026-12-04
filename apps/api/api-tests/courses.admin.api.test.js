// E06 to E12: course management for the admin.
import sharp from 'sharp';
import { beforeAll, describe, expect, it } from 'vitest';
import {
  baseUrl,
  createCourse,
  del,
  enroll,
  expectError,
  get,
  loginAdmin,
  MISSING_ID,
  newStudent,
  patch,
  post,
  put,
  useServer,
} from './harness.js';

useServer();

const COURSES = '/api/v1/admin/courses';
let admin;
let student;
beforeAll(async () => {
  admin = await loginAdmin();
  student = await newStudent('Roster Student');
});

const image = (format = 'png', width = 1200, height = 900) =>
  sharp({ create: { width, height, channels: 3, background: '#1c7ed6' } })
    [format]()
    .toBuffer();
const form = (buffer, type, field = 'thumbnail') => {
  const data = new FormData();
  data.append(field, new Blob([buffer], { type }), `thumb.${type.split('/')[1]}`);
  return data;
};

describe('E06 GET /admin/courses', () => {
  it('[success] lists courses, newest first, with enrolled counts and page meta', async () => {
    const older = await createCourse(admin, { title: 'Older course' });
    const newer = await createCourse(admin, { title: 'Newer course' });
    await enroll(student, newer.id);
    const res = await get(`${COURSES}?pageSize=2`, { token: admin.token, expect: 200 });
    expect(res.body.meta).toMatchObject({ page: 1, pageSize: 2, total: expect.any(Number) });
    expect(res.body.data.map((c) => c.id)).toEqual([newer.id, older.id]);
    expect(res.body.data[0]).toMatchObject({
      enrolledCount: 1,
      status: 'enabled',
      thumbnailUrl: null,
    });
  });

  it('[edge] a page past the end is empty, not an error', async () => {
    const res = await get(`${COURSES}?page=999`, { token: admin.token, expect: 200 });
    expect(res.body.data).toEqual([]);
  });
});

describe('E07 POST /admin/courses', () => {
  it('[success] creates a course, disabled by default, with trimmed text', async () => {
    const res = await post(COURSES, {
      token: admin.token,
      body: { title: '  Node.js APIs  ', description: ' REST with Express. ' },
      expect: 201,
    });
    expect(res.body.data).toMatchObject({
      id: expect.stringMatching(/^[a-f\d]{24}$/),
      title: 'Node.js APIs',
      description: 'REST with Express.',
      status: 'disabled',
      enrolledCount: 0,
      thumbnailUrl: null,
    });
  });

  it('[validation] reports missing title and description', async () => {
    const res = await post(COURSES, { token: admin.token, body: {} });
    expectError(res, 400, 'VALIDATION_ERROR');
    expect(res.body.error.details.map((d) => d.path).sort()).toEqual(['description', 'title']);
  });

  it('[validation] enforces lengths and the status values', async () => {
    const res = await post(COURSES, {
      token: admin.token,
      body: { title: 'ab', description: 'x'.repeat(5001), status: 'published' },
    });
    expectError(res, 400, 'VALIDATION_ERROR');
    expect(res.body.error.details.map((d) => d.path).sort()).toEqual([
      'description',
      'status',
      'title',
    ]);
  });

  it('[edge] accepts the boundary lengths 3 and 120', async () => {
    await createCourse(admin, { title: 'abc' });
    await createCourse(admin, { title: 'x'.repeat(120) });
  });

  it('[validation] rejects unknown fields such as createdBy', async () => {
    const res = await post(COURSES, {
      token: admin.token,
      body: { title: 'Valid', description: 'd', createdBy: MISSING_ID },
    });
    expectError(res, 400, 'VALIDATION_ERROR');
  });
});

describe('E08 GET /admin/courses/:id', () => {
  it('[success] returns one course, disabled ones included', async () => {
    const course = await createCourse(admin, { status: 'disabled' });
    const res = await get(`${COURSES}/${course.id}`, { token: admin.token, expect: 200 });
    expect(res.body.data).toEqual(course);
  });

  it('[not-found] answers 404 for an unknown id and 400 for a malformed one', async () => {
    expectError(await get(`${COURSES}/${MISSING_ID}`, { token: admin.token }), 404, 'NOT_FOUND');
    expectError(await get(`${COURSES}/not-an-id`, { token: admin.token }), 400, 'VALIDATION_ERROR');
  });
});

describe('E09 PATCH /admin/courses/:id', () => {
  it('[success] edits fields and enables or disables the course', async () => {
    const course = await createCourse(admin, { status: 'disabled' });
    const edited = await patch(`${COURSES}/${course.id}`, {
      token: admin.token,
      body: { title: 'Renamed course', status: 'enabled' },
      expect: 200,
    });
    expect(edited.body.data).toMatchObject({
      title: 'Renamed course',
      status: 'enabled',
      description: course.description,
    });
    const disabled = await patch(`${COURSES}/${course.id}`, {
      token: admin.token,
      body: { status: 'disabled' },
      expect: 200,
    });
    expect(disabled.body.data.status).toBe('disabled');
  });

  it('[validation] needs at least one field and valid values', async () => {
    const course = await createCourse(admin);
    expectError(
      await patch(`${COURSES}/${course.id}`, { token: admin.token, body: {} }),
      400,
      'VALIDATION_ERROR',
    );
    expectError(
      await patch(`${COURSES}/${course.id}`, { token: admin.token, body: { title: '' } }),
      400,
      'VALIDATION_ERROR',
    );
  });

  it('[not-found] answers 404 for an unknown or deleted course', async () => {
    expectError(
      await patch(`${COURSES}/${MISSING_ID}`, { token: admin.token, body: { title: 'Nope' } }),
      404,
      'NOT_FOUND',
    );
    const course = await createCourse(admin);
    await del(`${COURSES}/${course.id}`, { token: admin.token, expect: 204 });
    expectError(
      await patch(`${COURSES}/${course.id}`, { token: admin.token, body: { title: 'Back' } }),
      404,
      'NOT_FOUND',
    );
  });
});

describe('E10 DELETE /admin/courses/:id', () => {
  it('[success] soft deletes: the course leaves the admin list and the catalogue', async () => {
    const course = await createCourse(admin);
    await enroll(student, course.id);
    const res = await del(`${COURSES}/${course.id}`, { token: admin.token, expect: 204 });
    expect(res.text).toBe('');
    expectError(await get(`${COURSES}/${course.id}`, { token: admin.token }), 404, 'NOT_FOUND');
    const list = await get(`${COURSES}?pageSize=100`, { token: admin.token, expect: 200 });
    expect(list.body.data.map((c) => c.id)).not.toContain(course.id);
    expectError(
      await get(`/api/v1/courses/${course.id}`, { token: student.token }),
      404,
      'NOT_FOUND',
    );
  });

  it('[not-found] a second delete answers 404', async () => {
    const course = await createCourse(admin);
    await del(`${COURSES}/${course.id}`, { token: admin.token, expect: 204 });
    expectError(await del(`${COURSES}/${course.id}`, { token: admin.token }), 404, 'NOT_FOUND');
    expectError(await del(`${COURSES}/bad-id`, { token: admin.token }), 400, 'VALIDATION_ERROR');
  });
});

describe('E11 PUT /admin/courses/:id/thumbnail', () => {
  it('[success] stores the image as an 800 x 450 WebP served under /uploads', async () => {
    const course = await createCourse(admin);
    const res = await put(`${COURSES}/${course.id}/thumbnail`, {
      token: admin.token,
      form: form(await image('png'), 'image/png'),
      expect: 200,
    });
    expect(res.body.data.thumbnailUrl).toMatch(/^\/uploads\/.+\.webp$/);
    const file = await fetch(baseUrl() + res.body.data.thumbnailUrl);
    expect(file.status).toBe(200);
    const meta = await sharp(Buffer.from(await file.arrayBuffer())).metadata();
    expect(meta).toMatchObject({ format: 'webp', width: 800, height: 450 });
  });

  it('[success] replacing the image removes the previous file', async () => {
    const course = await createCourse(admin);
    const first = await put(`${COURSES}/${course.id}/thumbnail`, {
      token: admin.token,
      form: form(await image('jpeg'), 'image/jpeg'),
      expect: 200,
    });
    await put(`${COURSES}/${course.id}/thumbnail`, {
      token: admin.token,
      form: form(await image('webp'), 'image/webp'),
      expect: 200,
    });
    expect((await fetch(baseUrl() + first.body.data.thumbnailUrl)).status).toBe(404);
  });

  it('[validation] rejects a file that is not an image, whatever its declared type', async () => {
    const course = await createCourse(admin);
    const res = await put(`${COURSES}/${course.id}/thumbnail`, {
      token: admin.token,
      form: form(Buffer.from('<svg xmlns="http://www.w3.org/2000/svg"/>'), 'image/png'),
    });
    expectError(res, 400, 'INVALID_FILE');
  });

  it('[validation] rejects a missing file and the wrong field name', async () => {
    const course = await createCourse(admin);
    expectError(
      await put(`${COURSES}/${course.id}/thumbnail`, { token: admin.token, form: new FormData() }),
      400,
      'INVALID_FILE',
    );
    expectError(
      await put(`${COURSES}/${course.id}/thumbnail`, {
        token: admin.token,
        form: form(await image(), 'image/png', 'image'),
      }),
      400,
      'INVALID_FILE',
    );
  });

  it('[edge] rejects a file over 2 MB with 413', async () => {
    const course = await createCourse(admin);
    const big = Buffer.alloc(2 * 1024 * 1024 + 1, 1);
    expectError(
      await put(`${COURSES}/${course.id}/thumbnail`, {
        token: admin.token,
        form: form(big, 'image/png'),
      }),
      413,
      'PAYLOAD_TOO_LARGE',
    );
  });

  it('[not-found] answers 404 for an unknown course', async () => {
    expectError(
      await put(`${COURSES}/${MISSING_ID}/thumbnail`, {
        token: admin.token,
        form: form(await image(), 'image/png'),
      }),
      404,
      'NOT_FOUND',
    );
  });
});

describe('E12 GET /admin/courses/:id/students', () => {
  it('[success] lists enrolled students with their enrollment date', async () => {
    const course = await createCourse(admin);
    await enroll(student, course.id);
    const res = await get(`${COURSES}/${course.id}/students`, { token: admin.token, expect: 200 });
    expect(res.body.meta).toMatchObject({ page: 1, total: 1 });
    expect(res.body.data).toEqual([
      expect.objectContaining({
        name: 'Roster Student',
        email: student.email,
        enrolledAt: expect.any(String),
      }),
    ]);
    expect(res.text).not.toMatch(/password/i);
  });

  it('[edge] an empty roster is an empty list', async () => {
    const course = await createCourse(admin);
    const res = await get(`${COURSES}/${course.id}/students`, { token: admin.token, expect: 200 });
    expect(res.body).toEqual({ data: [], meta: { page: 1, pageSize: 20, total: 0 } });
  });

  it('[not-found] answers 404 for an unknown course', async () => {
    expectError(
      await get(`${COURSES}/${MISSING_ID}/students`, { token: admin.token }),
      404,
      'NOT_FOUND',
    );
  });

  it('[validation] rejects a malformed id and bad paging', async () => {
    const course = await createCourse(admin);
    expectError(
      await get(`${COURSES}/not-an-id/students`, { token: admin.token }),
      400,
      'VALIDATION_ERROR',
    );
    expectError(
      await get(`${COURSES}/${course.id}/students?pageSize=500`, { token: admin.token }),
      400,
      'VALIDATION_ERROR',
    );
  });
});
