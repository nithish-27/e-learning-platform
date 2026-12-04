// Creates the indexes declared in the schemas. Never drops an index.
import mongoose from 'mongoose';
import { loadEnv } from '../config/env.js';
import { connectDatabase, disconnectDatabase } from './connect.js';

// Import each model file here as its module is built, so it is registered.

const env = loadEnv();
await connectDatabase(env.MONGODB_URI, { production: true });
try {
  const names = mongoose.modelNames();
  for (const name of names) await mongoose.model(name).createIndexes();
  console.log(`Indexes created for ${names.length} model(s).`);
} finally {
  await disconnectDatabase();
}
