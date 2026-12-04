// The only module that reads process.env.
import path from 'node:path';
import { z } from 'zod';

const rootDir = path.resolve(import.meta.dirname, '../../../..');

const schema = z
  .object({
    NODE_ENV: z.enum(['development', 'test', 'production']),
    PORT: z.coerce.number().int().min(1).max(65535).default(4000),
    APP_ORIGIN: z.url(),
    MONGODB_URI: z.string().regex(/^mongodb(\+srv)?:\/\//),
    JWT_ACCESS_SECRET: z.string().min(32),
    ACCESS_TOKEN_TTL: z.string().default('15m'),
    REFRESH_TOKEN_TTL_DAYS: z.coerce.number().int().positive().default(7),
    UPLOAD_DIR: z.string().optional(),
    LOG_LEVEL: z
      .enum(['fatal', 'error', 'warn', 'info', 'debug', 'trace', 'silent'])
      .default('info'),
    ADMIN_EMAIL: z.email().optional(),
    ADMIN_PASSWORD: z.string().min(8).max(128).optional(),
  })
  .refine((env) => env.NODE_ENV !== 'production' || env.UPLOAD_DIR, { path: ['UPLOAD_DIR'] });

export function parseEnv(source) {
  // An empty line such as `PORT=` in .env means "not set".
  const set = Object.fromEntries(Object.entries(source).filter(([, value]) => value !== ''));
  const result = schema.safeParse(set);
  if (!result.success) {
    // Names only: values may be secrets.
    const names = [...new Set(result.error.issues.map((issue) => issue.path.join('.')))];
    throw new Error(`Invalid or missing environment variables: ${names.join(', ')}`);
  }
  return { ...result.data, UPLOAD_DIR: path.resolve(rootDir, result.data.UPLOAD_DIR ?? 'uploads') };
}

export const loadEnv = () => parseEnv(process.env);
