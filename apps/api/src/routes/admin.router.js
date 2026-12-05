// Every /api/v1/admin route: authenticated admins only.
import express from 'express';
import { ROLES } from '@elearn/shared';
import { requireAuth, requireRole } from '../middleware/auth.js';
import { createAdminStatsRouter } from '../modules/dashboard/dashboard.routes.js';
import { createAdminCoursesRouter } from '../modules/courses/courses.admin.routes.js';
import { createAdminTestsRouter } from '../modules/tests/tests.admin.routes.js';

export function createAdminRouter({ env }) {
  const router = express.Router();
  router.use(requireAuth(env), requireRole(ROLES.ADMIN));
  router.use('/courses', createAdminCoursesRouter({ env }));
  router.use('/tests', createAdminTestsRouter());
  router.use(createAdminStatsRouter());
  return router;
}
