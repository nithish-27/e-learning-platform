import mongoose from 'mongoose';
import { ATTEMPT_STATUS, LIMITS } from '@elearn/shared';

const { ObjectId } = mongoose.Schema.Types;

const answerSchema = new mongoose.Schema(
  {
    questionId: { type: ObjectId, required: true },
    optionId: { type: ObjectId, required: true },
  },
  { _id: false },
);

const attemptSchema = new mongoose.Schema(
  {
    testId: { type: ObjectId, ref: 'Test', required: true, immutable: true, index: true },
    studentId: { type: ObjectId, ref: 'User', required: true, immutable: true },
    status: {
      type: String,
      required: true,
      enum: Object.values(ATTEMPT_STATUS),
      default: ATTEMPT_STATUS.IN_PROGRESS,
    },
    startedAt: { type: Date, required: true, immutable: true },
    deadlineAt: { type: Date, required: true, immutable: true },
    submittedAt: { type: Date, default: null, index: -1 },
    score: { type: Number, default: null, min: 0 },
    totalQuestions: { type: Number, required: true, min: 1, max: LIMITS.MAX_QUESTIONS_PER_TEST },
    answers: {
      type: [answerSchema],
      validate: {
        validator: (answers) => answers.length <= LIMITS.MAX_QUESTIONS_PER_TEST,
        message: `At most ${LIMITS.MAX_QUESTIONS_PER_TEST} answers.`,
      },
    },
  },
  { timestamps: true },
);
attemptSchema.index({ studentId: 1, testId: 1 }, { unique: true });
attemptSchema.index({ status: 1, deadlineAt: 1 });
attemptSchema.index({ status: 1, submittedAt: -1, _id: -1 });
attemptSchema.index({ status: 1, submittedAt: -1, _id: -1 });

export const Attempt = mongoose.model('Attempt', attemptSchema);
