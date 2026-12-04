import pino from 'pino';

const redact = [
  'req.headers.authorization',
  'req.headers.cookie',
  'res.headers["set-cookie"]',
  'password',
  '*.password',
  'passwordHash',
  '*.passwordHash',
];

export function createLogger({ LOG_LEVEL, NODE_ENV }) {
  return pino({
    level: LOG_LEVEL,
    redact,
    transport: NODE_ENV === 'development' ? { target: 'pino-pretty' } : undefined,
  });
}
