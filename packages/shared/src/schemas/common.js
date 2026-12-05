import { z } from 'zod';
import { LIMITS } from '../constants.js';

export const idSchema = z.string().regex(/^[a-f\d]{24}$/i, 'Invalid id.');

// Trimmed text with messages that name the field.
export const text = (label, min, max) =>
  z
    .string({ error: `${label} is required.` })
    .trim()
    .min(min, min > 1 ? `${label} must be at least ${min} characters.` : `${label} is required.`)
    .max(max, `${label} must be at most ${max} characters.`);

export const idParamsSchema = z.strictObject({ id: idSchema });

// Query strings arrive as text. A page past the end returns an empty list.
export const paginationSchema = z.strictObject({
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(LIMITS.MAX_PAGE_SIZE).default(LIMITS.PAGE_SIZE),
});
