// E20 to E23 on the student router.
import express from 'express';
import { idParamsSchema, paginationSchema } from '@elearn/shared';
import { z } from 'zod';
import { listBody } from '../../lib/pagination.js';
import { validate } from '../../middleware/validate.js';
import * as courses from './courses.student.service.js';

export function createStudentCoursesRouter() {
  const router = express.Router();
  const page = validate({ query: paginationSchema });

  router.get('/courses', page, async (req, res) => {
    const { items, total } = await courses.listCatalogue(req.user.id, req.valid.query);
    res.json(listBody(items, req.valid.query, total));
  });

  router.get('/courses/:id', validate({ params: idParamsSchema }), async (req, res) => {
    res.json({ data: await courses.getCourseDetail(req.user.id, req.valid.params.id) });
  });

  router.post(
    '/courses/:id/enrollments',
    validate({ params: idParamsSchema, body: z.strictObject({}) }),
    async (req, res) => {
      res.status(201).json({ data: await courses.enroll(req.user.id, req.valid.params.id) });
    },
  );

  router.get('/me/courses', page, async (req, res) => {
    const { items, total } = await courses.listMyCourses(req.user.id, req.valid.query);
    res.json(listBody(items, req.valid.query, total));
  });

  return router;
}
