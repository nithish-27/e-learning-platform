// Every /api/v1/admin route: authenticated admins only.
import express from 'express';
import { ROLES } from '@elearn/shared';
import { requireAuth, requireRole } from '../middleware/auth.js';

export function createAdminRouter({ env }) {
  const router = express.Router();
  router.use(requireAuth(env), requireRole(ROLES.ADMIN));
  return router;
}
