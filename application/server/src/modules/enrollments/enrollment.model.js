import mongoose from 'mongoose';

const { ObjectId } = mongoose.Schema.Types;

const enrollmentSchema = new mongoose.Schema(
  {
    studentId: { type: ObjectId, ref: 'User', required: true, immutable: true },
    courseId: { type: ObjectId, ref: 'Course', required: true, immutable: true, index: true },
    enrolledAt: { type: Date, required: true, default: Date.now },
  },
  { timestamps: true },
);
enrollmentSchema.index({ studentId: 1, courseId: 1 }, { unique: true });
enrollmentSchema.index({ enrolledAt: -1, _id: -1 });

export const Enrollment = mongoose.model('Enrollment', enrollmentSchema);
