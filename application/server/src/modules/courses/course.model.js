import mongoose from 'mongoose';
import { COURSE_STATUS } from '@elearn/shared';

const courseSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, minlength: 3, maxlength: 120 },
    description: { type: String, required: true, trim: true, minlength: 1, maxlength: 5000 },
    thumbnailPath: { type: String, default: null },
    status: {
      type: String,
      required: true,
      enum: Object.values(COURSE_STATUS),
      default: COURSE_STATUS.DISABLED,
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      immutable: true,
    },
    deletedAt: { type: Date, default: null },
  },
  { timestamps: true },
);
courseSchema.index({ status: 1, deletedAt: 1 });
courseSchema.index({ deletedAt: 1, createdAt: -1, _id: -1 });

export const Course = mongoose.model('Course', courseSchema);
