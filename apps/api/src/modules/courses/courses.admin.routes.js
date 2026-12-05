// E06 to E11 under /api/v1/admin/courses.
import express from 'express';
import { courseSchema, courseUpdateSchema, idParamsSchema, paginationSchema } from '@elearn/shared';
import { listBody } from '../../lib/pagination.js';
import { thumbnailUpload } from '../../middleware/upload.js';
import { validate } from '../../middleware/validate.js';
import * as courses from './courses.service.js';
import { listRoster } from '../enrollments/enrollments.service.js';

export function createAdminCoursesRouter({ env }) {
  const router = express.Router();
  const byId = validate({ params: idParamsSchema });

  router.get('/', validate({ query: paginationSchema }), async (req, res) => {
    const { items, total } = await courses.listCourses(req.valid.query);
    res.json(listBody(items, req.valid.query, total));
  });

  router.post('/', validate({ body: courseSchema }), async (req, res) => {
    res.status(201).json({ data: await courses.createCourse(req.valid.body, req.user.id) });
  });

  router.get('/:id', byId, async (req, res) => {
    res.json({ data: await courses.getCourse(req.valid.params.id) });
  });

  router.patch(
    '/:id',
    validate({ params: idParamsSchema, body: courseUpdateSchema }),
    async (req, res) => {
      res.json({ data: await courses.updateCourse(req.valid.params.id, req.valid.body) });
    },
  );

  router.delete('/:id', byId, async (req, res) => {
    await courses.deleteCourse(req.valid.params.id);
    res.status(204).end();
  });

  router.put('/:id/thumbnail', byId, thumbnailUpload, async (req, res) => {
    const data = await courses.replaceThumbnail(req.valid.params.id, req.file, {
      uploadDir: env.UPLOAD_DIR,
      log: req.log,
    });
    res.json({ data });
  });

  router.get(
    '/:id/students',
    validate({ params: idParamsSchema, query: paginationSchema }),
    async (req, res) => {
      const course = await courses.findLiveCourse(req.valid.params.id);
      const { items, total } = await listRoster(course._id, req.valid.query);
      res.json(listBody(items, req.valid.query, total));
    },
  );

  return router;
}
