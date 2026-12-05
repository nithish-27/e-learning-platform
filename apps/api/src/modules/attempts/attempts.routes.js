// E25 to E30 on the student router.
import express from 'express';
import { idParamsSchema, paginationSchema, submitSchema } from '@elearn/shared';
import { z } from 'zod';
import { listBody } from '../../lib/pagination.js';
import { validate } from '../../middleware/validate.js';
import * as attempts from './attempts.service.js';

export function createAttemptsRouter() {
  const router = express.Router();
  const page = validate({ query: paginationSchema });
  const byId = validate({ params: idParamsSchema });

  router.get('/me/tests', page, async (req, res) => {
    const { items, total } = await attempts.listMyTests(req.user.id, req.valid.query);
    res.json(listBody(items, req.valid.query, total));
  });

  router.get('/tests/:id', byId, async (req, res) => {
    res.json({ data: await attempts.getTestSummary(req.user.id, req.valid.params.id) });
  });

  router.post(
    '/tests/:id/attempts',
    validate({ params: idParamsSchema, body: z.strictObject({}) }),
    async (req, res) => {
      const { created, data } = await attempts.startAttempt(req.user.id, req.valid.params.id);
      res.status(created ? 201 : 200).json({ data });
    },
  );

  router.post(
    '/attempts/:id/submit',
    validate({ params: idParamsSchema, body: submitSchema }),
    async (req, res) => {
      const { id } = req.valid.params;
      res.json({ data: await attempts.submitAttempt(req.user.id, id, req.valid.body.answers) });
    },
  );

  router.get('/me/attempts', page, async (req, res) => {
    const { items, total } = await attempts.listHistory(req.user.id, req.valid.query);
    res.json(listBody(items, req.valid.query, total));
  });

  router.get('/me/attempts/:id', byId, async (req, res) => {
    res.json({ data: await attempts.getResult(req.user.id, req.valid.params.id) });
  });

  return router;
}
