import { z } from 'zod';

export const idSchema = z.string().regex(/^[a-f\d]{24}$/i, 'Invalid id.');

// Trimmed text with messages that name the field.
export const text = (label, min, max) =>
  z
    .string({ error: `${label} is required.` })
    .trim()
    .min(min, min > 1 ? `${label} must be at least ${min} characters.` : `${label} is required.`)
    .max(max, `${label} must be at most ${max} characters.`);
