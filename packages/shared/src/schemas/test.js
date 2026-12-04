// Test forms and API (E14, E16, E18).
import { z } from 'zod';
import { LIMITS, TEST_STATUS } from '../constants.js';
import { idSchema, text } from './common.js';

const durationMessage = `Duration must be a whole number from 1 to ${LIMITS.MAX_DURATION_MINUTES}.`;
const duration = z
  .number({ error: durationMessage })
  .int(durationMessage)
  .min(1, durationMessage)
  .max(LIMITS.MAX_DURATION_MINUTES, durationMessage);

export const testCreateSchema = z.strictObject({
  courseId: z.string({ error: 'Choose a course.' }).min(1, 'Choose a course.').pipe(idSchema),
  title: text('Title', 3, 120),
  durationMinutes: duration,
});

export const testUpdateSchema = z
  .strictObject({
    title: text('Title', 3, 120).optional(),
    durationMinutes: duration.optional(),
    status: z.enum([TEST_STATUS.ACTIVE, TEST_STATUS.INACTIVE]).optional(),
  })
  .refine((value) => Object.keys(value).length > 0, { message: 'Send at least one field.' });

export const testListQuerySchema = z.strictObject({
  courseId: idSchema.optional(),
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(LIMITS.MAX_PAGE_SIZE).default(LIMITS.PAGE_SIZE),
});

const optionSchema = z.strictObject({
  id: idSchema.optional(),
  text: text('Option text', 1, 500),
  isCorrect: z.boolean(),
});

const questionSchema = z.strictObject({
  id: idSchema.optional(),
  text: text('Question text', 1, 1000),
  options: z
    .array(optionSchema)
    .min(LIMITS.MIN_OPTIONS, `Add at least ${LIMITS.MIN_OPTIONS} options.`)
    .max(LIMITS.MAX_OPTIONS, `Use at most ${LIMITS.MAX_OPTIONS} options.`)
    .refine((options) => options.filter((o) => o.isCorrect).length === 1, {
      message: 'Mark exactly one option as correct.',
      // Run even when an option text is still empty, so every problem shows at once.
      when: () => true,
    }),
});

export const questionsSchema = z.strictObject({
  questions: z
    .array(questionSchema)
    .max(LIMITS.MAX_QUESTIONS_PER_TEST, `Use at most ${LIMITS.MAX_QUESTIONS_PER_TEST} questions.`),
});
