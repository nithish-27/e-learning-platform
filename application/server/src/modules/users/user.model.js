import mongoose from 'mongoose';
import { ROLES } from '@elearn/shared';

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, minlength: 2, maxlength: 80 },
    email: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
      maxlength: 254,
      match: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
      unique: true,
    },
    passwordHash: { type: String, required: true, select: false },
    role: {
      type: String,
      required: true,
      enum: Object.values(ROLES),
      default: ROLES.STUDENT,
      immutable: true,
      index: true,
    },
  },
  { timestamps: true },
);

export const User = mongoose.model('User', userSchema);
