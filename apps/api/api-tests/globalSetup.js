// Runs once before all API test files: checks the database and starts a fresh call log.
import { mkdirSync, writeFileSync } from 'node:fs';
import mongoose from 'mongoose';
import { CALL_LOG, DB_URI, OUT_DIR } from './config.js';

export default async function setup() {
  mkdirSync(OUT_DIR, { recursive: true });
  writeFileSync(CALL_LOG, '');
  const connection = await mongoose
    .createConnection(DB_URI, { serverSelectionTimeoutMS: 5000 })
    .asPromise()
    .catch((error) => {
      throw new Error(
        `MongoDB is not reachable for the API tests (${error.name}). Run: docker compose up -d --wait`,
      );
    });
  await connection.close();
}
