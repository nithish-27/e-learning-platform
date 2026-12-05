import mongoose from 'mongoose';
import { LIMITS, TEST_STATUS } from '@elearn/shared';

const optionSchema = new mongoose.Schema({
  text: { type: String, required: true, trim: true, minlength: 1, maxlength: 500 },
  isCorrect: { type: Boolean, required: true, default: false },
});

const questionSchema = new mongoose.Schema({
  text: { type: String, required: true, trim: true, minlength: 1, maxlength: 1000 },
  options: {
    type: [optionSchema],
    validate: [
      {
        validator: (options) =>
          options.length >= LIMITS.MIN_OPTIONS && options.length <= LIMITS.MAX_OPTIONS,
        message: `A question needs ${LIMITS.MIN_OPTIONS} to ${LIMITS.MAX_OPTIONS} options.`,
      },
      {
        validator: (options) => options.filter((option) => option.isCorrect).length === 1,
        message: 'A question needs exactly one correct option.',
      },
    ],
  },
});

const testSchema = new mongoose.Schema(
  {
    courseId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Course',
      required: true,
      immutable: true,
    },
    title: { type: String, required: true, trim: true, minlength: 3, maxlength: 120 },
    durationMinutes: {
      type: Number,
      required: true,
      min: 1,
      max: LIMITS.MAX_DURATION_MINUTES,
      validate: { validator: Number.isInteger, message: 'Duration must be a whole number.' },
    },
    status: {
      type: String,
      required: true,
      enum: Object.values(TEST_STATUS),
      default: TEST_STATUS.INACTIVE,
    },
    // Set only by attempt start; never reset.
    hasAttempts: { type: Boolean, required: true, default: false },
    deletedAt: { type: Date, default: null },
    questions: {
      type: [questionSchema],
      validate: {
        validator: (questions) => questions.length <= LIMITS.MAX_QUESTIONS_PER_TEST,
        message: `A test has at most ${LIMITS.MAX_QUESTIONS_PER_TEST} questions.`,
      },
    },
  },
  { timestamps: true },
);
testSchema.index({ courseId: 1, status: 1 });
testSchema.index({ deletedAt: 1, createdAt: -1, _id: -1 });

export const Test = mongoose.model('Test', testSchema);
