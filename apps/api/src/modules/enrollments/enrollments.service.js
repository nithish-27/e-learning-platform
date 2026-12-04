import mongoose from 'mongoose';
import { Enrollment } from './enrollment.model.js';

// { courseId: count } for the given courses, in one aggregation.
export async function countByCourse(courseIds) {
  if (!courseIds.length) return {};
  const rows = await Enrollment.aggregate([
    {
      $match: { courseId: { $in: courseIds.map((id) => new mongoose.Types.ObjectId(String(id))) } },
    },
    { $group: { _id: '$courseId', count: { $sum: 1 } } },
  ]);
  return Object.fromEntries(rows.map(({ _id, count }) => [String(_id), count]));
}
