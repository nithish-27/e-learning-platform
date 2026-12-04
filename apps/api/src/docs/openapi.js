// API reference, outside production only. Add each endpoint's shared Zod schema here.
import { Scalar } from '@scalar/express-api-reference';
import express from 'express';
import helmet from 'helmet';
import { z } from 'zod';
import { createDocument } from 'zod-openapi';

const health = z.object({ data: z.object({ status: z.enum(['ok', 'unavailable']) }) });
const json = (description, schema) => ({
  description,
  content: { 'application/json': { schema } },
});

export const buildDocument = () =>
  createDocument({
    openapi: '3.1.0',
    info: { title: 'E-Learning API', version: '1.0.0' },
    paths: {
      '/api/health': {
        get: {
          summary: 'Liveness',
          responses: {
            200: json('Database connected', health),
            503: json('Database unavailable', health),
          },
        },
      },
    },
  });

export function createDocsRouter() {
  const router = express.Router();
  const document = buildDocument();
  router.get('/openapi.json', (req, res) => res.json(document));
  router.use(
    '/docs',
    // Scalar loads its script from a CDN, so this route alone has a looser policy.
    helmet.contentSecurityPolicy({
      directives: {
        scriptSrc: ["'self'", "'unsafe-inline'", 'https://cdn.jsdelivr.net'],
        styleSrc: ["'self'", "'unsafe-inline'", 'https:'],
        imgSrc: ["'self'", 'data:', 'https:'],
        fontSrc: ["'self'", 'data:', 'https:'],
        connectSrc: ["'self'"],
      },
    }),
    // Switch off the vendor's hosted extras: a local reference needs none of them.
    Scalar({
      url: '/api/openapi.json',
      telemetry: false,
      showDeveloperTools: 'never',
      withDefaultFonts: false,
      mcp: { disabled: true },
      agent: { disabled: true },
    }),
  );
  return router;
}
