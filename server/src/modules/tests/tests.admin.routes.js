// E13 to E18 under /api/v1/admin/tests.
import express from 'express';
import {
  idParamsSchema,
  questionsSchema,
  testCreateSchema,
  testListQuerySchema,
  testUpdateSchema,
} from '@elearn/shared';
import { listBody } from '../../lib/pagination.js';
import { validate } from '../../middleware/validate.js';
import * as tests from './tests.service.js';

export function createAdminTestsRouter() {
  const router = express.Router();
  const byId = validate({ params: idParamsSchema });

  router.get('/', validate({ query: testListQuerySchema }), async (req, res) => {
    const { items, total } = await tests.listTests(req.valid.query);
    res.json(listBody(items, req.valid.query, total));
  });

  router.post('/', validate({ body: testCreateSchema }), async (req, res) => {
    res.status(201).json({ data: await tests.createTest(req.valid.body) });
  });

  router.get('/:id', byId, async (req, res) => {
    res.json({ data: await tests.getTest(req.valid.params.id) });
  });

  router.patch(
    '/:id',
    validate({ params: idParamsSchema, body: testUpdateSchema }),
    async (req, res) => {
      res.json({ data: await tests.updateTest(req.valid.params.id, req.valid.body) });
    },
  );

  router.delete('/:id', byId, async (req, res) => {
    await tests.deleteTest(req.valid.params.id);
    res.status(204).end();
  });

  router.put(
    '/:id/questions',
    validate({ params: idParamsSchema, body: questionsSchema }),
    async (req, res) => {
      res.json({ data: await tests.saveQuestions(req.valid.params.id, req.valid.body.questions) });
    },
  );

  return router;
}
