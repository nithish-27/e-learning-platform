// Course form and API (E07, E09).
import { z } from 'zod';
import { COURSE_STATUS } from '../constants.js';
import { text } from './common.js';

export const courseSchema = z.strictObject({
  title: text('Title', 3, 120),
  description: text('Description', 1, 5000),
  status: z.enum([COURSE_STATUS.ENABLED, COURSE_STATUS.DISABLED]).default(COURSE_STATUS.DISABLED),
});
