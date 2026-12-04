// Submit body (E28). Anything else, such as a score, is rejected.
import { z } from 'zod';
import { LIMITS } from '../constants.js';
import { idSchema } from './common.js';

export const submitSchema = z.strictObject({
  answers: z
    .array(z.strictObject({ questionId: idSchema, optionId: idSchema }))
    .max(LIMITS.MAX_QUESTIONS_PER_TEST)
    .refine((answers) => new Set(answers.map((a) => a.questionId)).size === answers.length, {
      message: 'Answer each question once.',
    }),
});
