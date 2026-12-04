import { randomUUID } from 'node:crypto';
import path from 'node:path';
import express from 'express';
import cookieParser from 'cookie-parser';
import helmet from 'helmet';
import mongoose from 'mongoose';
import { pinoHttp } from 'pino-http';
import { errorHandler, notFound } from './middleware/error.js';
import { createLimiter } from './middleware/rateLimit.js';

const webDist = path.resolve(import.meta.dirname, '../../web/dist');

export function createApp({ env, logger, docsRouter, rateLimits = { general: 300 } }) {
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

  app.use('/uploads', express.static(env.UPLOAD_DIR, { index: false }));
  if (isProduction) app.use(express.static(webDist));

  app.use('/api', createLimiter({ limit: rateLimits.general }));
  app.use('/api', express.json({ limit: '100kb' }), cookieParser());

  app.get('/api/health', (req, res) => {
    const up = mongoose.connection.readyState === 1;
    res.status(up ? 200 : 503).json({ data: { status: up ? 'ok' : 'unavailable' } });
  });
  if (docsRouter) app.use('/api', docsRouter);

  // Feature routers mount here as each module is built.
  const v1 = express.Router();
  app.use('/api/v1', v1);

  app.use(['/api', '/uploads'], notFound);
  if (isProduction) {
    app.get('/{*splat}', (req, res) => res.sendFile(path.join(webDist, 'index.html')));
  }
  app.use(notFound);
  app.use(errorHandler);
  return app;
}
