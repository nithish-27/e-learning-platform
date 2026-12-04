import mongoose from 'mongoose';

mongoose.set('strictQuery', true);
// Wrap intentional query operators in mongoose.trusted().
mongoose.set('sanitizeFilter', true);
mongoose.set('runValidators', true);

export function connectDatabase(uri, { production = false } = {}) {
  mongoose.set('autoIndex', !production);
  return mongoose.connect(uri, { serverSelectionTimeoutMS: 5000 });
}

export const disconnectDatabase = () => mongoose.disconnect();
