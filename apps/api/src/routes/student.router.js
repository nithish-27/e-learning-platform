// Student routes use full paths; the guard covers their prefixes only, so other
// unknown paths still answer 404.
import express from 'express';
import { ROLES } from '@elearn/shared';
import { requireAuth, requireRole } from '../middleware/auth.js';
import { createAttemptsRouter } from '../modules/attempts/attempts.routes.js';
import { createStudentCoursesRouter } from '../modules/courses/courses.student.routes.js';
import { createStudentDashboardRouter } from '../modules/dashboard/dashboard.routes.js';

export const STUDENT_PREFIXES = ['/courses', '/me', '/tests', '/attempts'];

export function createStudentRouter({ env }) {
  const router = express.Router();
  router.use(STUDENT_PREFIXES, requireAuth(env), requireRole(ROLES.STUDENT));
  router.use(createStudentCoursesRouter());
  router.use(createAttemptsRouter());
  router.use(createStudentDashboardRouter());
  return router;
}
