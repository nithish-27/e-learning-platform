// E01 to E05.
import express from 'express';
import { loginSchema, registerSchema } from '@elearn/shared';
import { originCheck, requireAuth } from '../../middleware/auth.js';
import { createLimiter } from '../../middleware/rateLimit.js';
import { validate } from '../../middleware/validate.js';
import * as auth from './auth.service.js';
import { clearCookieOptions, REFRESH_COOKIE, refreshCookieOptions } from './cookies.js';

export function createAuthRouter({ env, rateLimits }) {
  const router = express.Router();
  const sendSession = (res, { refreshToken, body }) =>
    res.cookie(REFRESH_COOKIE, refreshToken, refreshCookieOptions(env)).json({ data: body });

  router.post(
    '/register',
    createLimiter({ limit: rateLimits.register }),
    validate({ body: registerSchema }),
    async (req, res) => {
      res.status(201).json({ data: await auth.register(req.valid.body) });
    },
  );

  router.post(
    '/login',
    createLimiter({ limit: rateLimits.auth }),
    validate({ body: loginSchema }),
    async (req, res) => {
      try {
        sendSession(res, await auth.login(req.valid.body, env));
      } catch (error) {
        req.log.info({ code: error.code }, 'Login failed');
        throw error;
      }
    },
  );

  router.post(
    '/refresh',
    originCheck(env),
    createLimiter({ limit: rateLimits.refresh }),
    async (req, res) => {
      sendSession(res, await auth.refresh(req.cookies?.[REFRESH_COOKIE], env, req.log));
    },
  );

  router.post('/logout', originCheck(env), async (req, res) => {
    await auth.logout(req.cookies?.[REFRESH_COOKIE]);
    res.clearCookie(REFRESH_COOKIE, clearCookieOptions).status(204).end();
  });

  router.get('/me', requireAuth(env), async (req, res) => {
    res.json({ data: await auth.currentUser(req.user.id) });
  });

  return router;
}
