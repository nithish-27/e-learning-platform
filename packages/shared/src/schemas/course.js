// Course form and API (E07, E09).
import { z } from 'zod';
import { COURSE_STATUS } from '../constants.js';
import { text } from './common.js';

export const courseSchema = z.strictObject({
  title: text('Title', 3, 120),
  description: text('Description', 1, 5000),
  status: z.enum([COURSE_STATUS.ENABLED, COURSE_STATUS.DISABLED]).default(COURSE_STATUS.DISABLED),
});

// E09: at least one field; no default status on a partial update.
export const courseUpdateSchema = z
  .strictObject({
    title: courseSchema.shape.title.optional(),
    description: courseSchema.shape.description.optional(),
    status: z.enum([COURSE_STATUS.ENABLED, COURSE_STATUS.DISABLED]).optional(),
  })
  .refine((value) => Object.keys(value).length > 0, { message: 'Send at least one field.' });
