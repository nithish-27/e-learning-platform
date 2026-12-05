// TC-CRS-01 to 06, 08, 09 and TC-PLT-07.
import { readdir } from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';
import request from 'supertest';
import { beforeEach, describe, expect, it } from 'vitest';
import { Course } from '../src/modules/courses/course.model.js';
import { bearer, env, makeApp, makeCourse, makeUser, useDatabase } from './helpers.js';

useDatabase();
const app = makeApp();
let admin;
let auth;
beforeEach(async () => {
  admin = await makeUser({ role: 'admin' });
  auth = await bearer(admin);
});

const api = () => ({
  get: (url) => request(app).get(`/api/v1/admin/courses${url}`).set(auth),
  post: (body) => request(app).post('/api/v1/admin/courses').set(auth).send(body),
  patch: (id, body) => request(app).patch(`/api/v1/admin/courses/${id}`).set(auth).send(body),
  delete: (id) => request(app).delete(`/api/v1/admin/courses/${id}`).set(auth),
  upload: (id, buffer, name) =>
    request(app)
      .put(`/api/v1/admin/courses/${id}/thumbnail`)
      .set(auth)
      .attach('thumbnail', buffer, name),
});
const unknownId = '6750a1000000000000000999';
const image = (format = 'jpeg') =>
  sharp({ create: { width: 1200, height: 900, channels: 3, background: '#3366cc' } })
    [format]()
    .toBuffer();

describe('admin courses', () => {
  it('creates a disabled course by default and lists it (TC-CRS-01)', async () => {
    const created = await api().post({ title: 'JavaScript Basics', description: 'Variables.' });
    expect(created.status).toBe(201);
    expect(created.body.data).toMatchObject({
      title: 'JavaScript Basics',
      status: 'disabled',
      thumbnailUrl: null,
      enrolledCount: 0,
    });
    const list = await api().get('');
    expect(list.body.data.map((c) => c.id)).toEqual([created.body.data.id]);
    expect(list.body.meta).toEqual({ page: 1, pageSize: 20, total: 1 });
    const stored = await Course.findById(created.body.data.id);
    expect(String(stored.createdBy)).toBe(String(admin._id));
  });

  it('enforces title length and status values (TC-CRS-02)', async () => {
    const statusFor = async (body) => (await api().post({ description: 'd', ...body })).status;
    expect(await statusFor({ title: 'ab' })).toBe(400);
    expect(await statusFor({ title: 'abc' })).toBe(201);
    expect(await statusFor({ title: 'a'.repeat(120) })).toBe(201);
    expect(await statusFor({ title: 'a'.repeat(121) })).toBe(400);
    expect(await statusFor({ title: 'Valid', status: 'archived' })).toBe(400);
    expect(await statusFor({ title: 'Valid', createdBy: unknownId })).toBe(400);
  });

  it('stores a WebP thumbnail and removes the old file on replace (TC-CRS-03)', async () => {
    const course = await makeCourse({ createdBy: admin._id });
    const first = await api().upload(course._id, await image('jpeg'), 'photo.jpg');
    expect(first.status).toBe(200);
    expect(first.body.data.thumbnailUrl).toMatch(/^\/uploads\/courses\/[a-f\d]{16}\.webp$/);
    const second = await api().upload(course._id, await image('png'), 'photo.png');
    expect(second.status).toBe(200);
    const files = await readdir(path.join(env.UPLOAD_DIR, 'courses'));
    const name = path.basename(second.body.data.thumbnailUrl);
    expect(files).toContain(name);
    expect(files).not.toContain(path.basename(first.body.data.thumbnailUrl));

    const served = await request(app).get(second.body.data.thumbnailUrl);
    expect(served.status).toBe(200);
    expect(served.headers['content-type']).toBe('image/webp');
    expect(served.headers['x-content-type-options']).toBe('nosniff');
    const meta = await sharp(served.body).metadata();
    expect([meta.format, meta.width, meta.height]).toEqual(['webp', 800, 450]);
    expect((await request(app).get('/uploads/courses/missing.webp')).status).toBe(404);
  });

  it('rejects text, SVG, oversized and missing files (TC-CRS-04)', async () => {
    const course = await makeCourse({ createdBy: admin._id });
    const text = await api().upload(course._id, Buffer.from('not an image'), 'fake.jpg');
    expect([text.status, text.body.error.code]).toEqual([400, 'INVALID_FILE']);
    const svg = Buffer.from(
      '<svg xmlns="http://www.w3.org/2000/svg" width="10" height="10"><rect width="10" height="10"/></svg>',
    );
    expect((await api().upload(course._id, svg, 'image.svg')).status).toBe(400);
    const big = await api().upload(course._id, Buffer.alloc(2 * 1024 * 1024 + 1), 'big.jpg');
    expect([big.status, big.body.error.code]).toEqual([413, 'PAYLOAD_TOO_LARGE']);
    const none = await request(app).put(`/api/v1/admin/courses/${course._id}/thumbnail`).set(auth);
    expect(none.status).toBe(400);
    const missing = await api().upload(unknownId, await image(), 'photo.jpg');
    expect(missing.status).toBe(404);
    expect((await Course.findById(course._id)).thumbnailPath).toBeNull();
  });

  it('pages lists, newest first (TC-CRS-05)', async () => {
    expect((await api().get('')).body).toEqual({
      data: [],
      meta: { page: 1, pageSize: 20, total: 0 },
    });
    for (let i = 0; i < 21; i += 1)
      await makeCourse({ createdBy: admin._id, title: `Course ${i}` });
    const first = await api().get('');
    expect(first.body.data).toHaveLength(20);
    expect(first.body.data[0].title).toBe('Course 20');
    const second = await api().get('?page=2');
    expect(second.body.data.map((c) => c.title)).toEqual(['Course 0']);
    expect(second.body.meta).toEqual({ page: 2, pageSize: 20, total: 21 });
    expect((await api().get('?pageSize=101')).status).toBe(400);
    expect((await api().get('?sort=title')).status).toBe(400);
  });

  it('edits and reports unknown ids (TC-CRS-06)', async () => {
    const course = await makeCourse({ createdBy: admin._id, status: 'disabled' });
    const edited = await api().patch(course._id, { title: 'Renamed', status: 'enabled' });
    expect(edited.status).toBe(200);
    expect(edited.body.data).toMatchObject({ title: 'Renamed', status: 'enabled' });
    // A partial update keeps the other fields.
    const partial = await api().patch(course._id, { description: 'New text' });
    expect(partial.body.data).toMatchObject({
      title: 'Renamed',
      status: 'enabled',
      description: 'New text',
    });
    expect((await api().patch(course._id, {})).status).toBe(400);
    expect((await api().patch(unknownId, { title: 'Renamed' })).status).toBe(404);
    expect((await api().get(`/${unknownId}`)).status).toBe(404);
    expect((await api().get('/not-an-id')).status).toBe(400);
  });

  it('soft deletes once (TC-CRS-08)', async () => {
    const course = await makeCourse({ createdBy: admin._id });
    expect((await api().delete(course._id)).status).toBe(204);
    expect((await api().delete(course._id)).status).toBe(404);
    expect((await api().get(`/${course._id}`)).status).toBe(404);
    expect((await api().get('')).body.meta.total).toBe(0);
    expect((await Course.findById(course._id)).deletedAt).toBeInstanceOf(Date);
  });

  it('refuses students (TC-CRS-09)', async () => {
    const course = await makeCourse({ createdBy: admin._id });
    const student = await bearer(await makeUser());
    const base = '/api/v1/admin/courses';
    const calls = [
      request(app).post(base).set(student).send({ title: 'Hack', description: 'x' }),
      request(app).patch(`${base}/${course._id}`).set(student).send({ title: 'Hack' }),
      request(app).delete(`${base}/${course._id}`).set(student),
      request(app).get(base).set(student),
    ];
    for (const response of await Promise.all(calls)) expect(response.status).toBe(403);
    expect((await Course.findById(course._id)).title).toBe(course.title);
  });

  it('keeps script tags as plain text and caps the body size (TC-PLT-07)', async () => {
    const title = '<script>alert(1)</script>';
    const created = await api().post({ title, description: 'x' });
    expect(created.body.data.title).toBe(title);
    const big = await api().post({ title: 'Big', description: 'a'.repeat(101 * 1024) });
    expect(big.status).toBe(413);
  });
});
