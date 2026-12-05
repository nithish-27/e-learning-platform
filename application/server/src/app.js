import { randomUUID } from 'node:crypto';
import path from 'node:path';
import express from 'express';
import cookieParser from 'cookie-parser';
import helmet from 'helmet';
import mongoose from 'mongoose';
import { pinoHttp } from 'pino-http';
import { errorHandler, notFound } from './middleware/error.js';
import { createLimiter } from './middleware/rateLimit.js';
import { createAuthRouter } from './modules/auth/auth.routes.js';
import { createAdminRouter } from './routes/admin.router.js';
import { createStudentRouter } from './routes/student.router.js';

const webDist = path.resolve(import.meta.dirname, '../../client/dist');

// Requests per 15 minutes per IP. Tests raise these.
export const DEFAULT_RATE_LIMITS = { general: 300, auth: 10, register: 10, refresh: 60 };

export function createApp({ env, logger, docsRouter, rateLimits: overrides }) {
  const rateLimits = { ...DEFAULT_RATE_LIMITS, ...overrides };
  const isProduction = env.NODE_ENV === 'production';
  const app = express();
  if (isProduction) app.set('trust proxy', 1);

  app.use(
    pinoHttp({
      logger,
      genReqId: (req, res) => {
        const id = randomUUID();
        res.setHeader('X-Request-Id', id);
        return id;
      },
    }),
  );
  app.use(
    helmet({
      contentSecurityPolicy: {
        directives: {
          imgSrc: ["'self'", 'blob:', 'data:'],
          styleSrc: ["'self'", "'unsafe-inline'"],
        },
      },
    }),
  );

  // File names are random and never reused, so they can be cached for a long time.
  app.use(
    '/uploads',
    express.static(env.UPLOAD_DIR, { index: false, maxAge: '365d', immutable: true }),
  );
  if (isProduction) app.use(express.static(webDist));

  app.use('/api', createLimiter({ limit: rateLimits.general }));
  // A full test of 100 questions needs more than 100 kB; the global parser then skips it.
  app.put('/api/v1/admin/tests/:id/questions', express.json({ limit: '1mb' }));
  app.use('/api', express.json({ limit: '100kb' }), cookieParser());

  app.get('/api/health', (req, res) => {
    const up = mongoose.connection.readyState === 1;
    res.status(up ? 200 : 503).json({ data: { status: up ? 'ok' : 'unavailable' } });
  });
  if (docsRouter) app.use('/api', docsRouter);

  const v1 = express.Router();
  v1.use('/auth', createAuthRouter({ env, rateLimits }));
  v1.use('/admin', createAdminRouter({ env }));
  v1.use(createStudentRouter({ env }));
  app.use('/api/v1', v1);

  app.use(['/api', '/uploads'], notFound);
  if (isProduction) {
    app.get('/{*splat}', (req, res) => res.sendFile(path.join(webDist, 'index.html')));
  }
  app.use(notFound);
  app.use(errorHandler);
  return app;
}
