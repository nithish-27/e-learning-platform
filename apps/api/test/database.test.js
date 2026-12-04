// Needs the MongoDB replica set: docker compose up -d --wait
import mongoose from 'mongoose';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createApp } from '../src/app.js';
import { loadEnv } from '../src/config/env.js';
import { connectDatabase, disconnectDatabase } from '../src/db/connect.js';
import { createLogger } from '../src/lib/logger.js';

const env = loadEnv();

describe('database', () => {
  beforeAll(async () => {
    await connectDatabase(env.MONGODB_URI);
    if (!mongoose.connection.name.endsWith('_test')) throw new Error('Not a test database');
  });

  afterAll(async () => {
    await mongoose.connection.dropDatabase();
    await disconnectDatabase();
  });

  it('commits a transaction', async () => {
    const items = mongoose.connection.collection('probe');
    await items.insertOne({ seed: true });
    const session = await mongoose.startSession();
    try {
      await session.withTransaction(() => items.insertOne({ inTransaction: true }, { session }));
    } finally {
      await session.endSession();
    }
    expect(await items.countDocuments()).toBe(2);
  });

  it('reports healthy when connected', async () => {
    const response = await request(createApp({ env, logger: createLogger(env) })).get(
      '/api/health',
    );
    expect(response.status).toBe(200);
    expect(response.body).toEqual({ data: { status: 'ok' } });
  });
});
