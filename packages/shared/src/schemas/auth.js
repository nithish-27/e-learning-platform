// Used by the login and register forms and by the API (E01, E02).
import { z } from 'zod';
import { text } from './common.js';

const email = z
  .string()
  .trim()
  .toLowerCase()
  .max(254, 'Email must be at most 254 characters.')
  .pipe(z.email('Enter a valid email address.'));

// Passwords are never trimmed.
export const registerSchema = z.strictObject({
  name: text('Name', 2, 80),
  email,
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters.')
    .max(128, 'Password must be at most 128 characters.'),
});

export const loginSchema = z.strictObject({
  email,
  password: z.string().min(1, 'Password is required.').max(128, 'Password is too long.'),
});
