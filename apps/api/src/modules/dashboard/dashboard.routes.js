// E19 on the admin router and E24 on the student router.
import express from 'express';
import { getAdminStats } from './adminStats.service.js';
import { getStudentDashboard } from './studentDashboard.service.js';

export function createAdminStatsRouter() {
  const router = express.Router();
  router.get('/stats', async (req, res) => {
    res.json({ data: await getAdminStats() });
  });
  return router;
}

export function createStudentDashboardRouter() {
  const router = express.Router();
  router.get('/me/dashboard', async (req, res) => {
    res.json({ data: await getStudentDashboard(req.user.id) });
  });
  return router;
}
