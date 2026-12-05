// API test harness: real replica-set database (name must end in _test), factories, tokens.
import mongoose from 'mongoose';
import { afterAll, beforeAll, beforeEach } from 'vitest';
import { createApp } from '../src/app.js';
import { loadEnv } from '../src/config/env.js';
import { connectDatabase, disconnectDatabase } from '../src/db/connect.js';
import '../src/db/models.js';
import { signAccessToken } from '../src/lib/jwt.js';
import { createLogger } from '../src/lib/logger.js';
import { hashPassword } from '../src/lib/password.js';
import { User } from '../src/modules/users/user.model.js';

export const env = loadEnv();
const HIGH = 10_000;

export const makeApp = (
  rateLimits = { general: HIGH, auth: HIGH, register: HIGH, refresh: HIGH },
) => createApp({ env, logger: createLogger(env), rateLimits });

// Connects once per file, creates indexes, and empties every collection before each test.
export function useDatabase() {
  beforeAll(async () => {
    await connectDatabase(env.MONGODB_URI);
    if (!mongoose.connection.name.endsWith('_test'))
      throw new Error('Refusing a non-test database');
    for (const name of mongoose.modelNames()) await mongoose.model(name).createIndexes();
  });
  beforeEach(async () => {
    const collections = await mongoose.connection.db.collections();
    await Promise.all(collections.map((collection) => collection.deleteMany({})));
  });
  afterAll(disconnectDatabase);
}

export const PASSWORD = 'correct-horse-battery';
let hashed;
let counter = 0;

export async function makeUser(overrides = {}) {
  hashed ??= await hashPassword(PASSWORD);
  counter += 1;
  return User.create({
    name: `User ${counter}`,
    email: `user${counter}@example.test`,
    passwordHash: hashed,
    role: 'student',
    ...overrides,
  });
}

export const tokenFor = (user) => signAccessToken({ id: user._id, role: user.role }, env);
export const bearer = async (user) => ({ Authorization: `Bearer ${await tokenFor(user)}` });

let courseCounter = 0;
export async function makeCourse(overrides = {}) {
  const { Course } = await import('../src/modules/courses/course.model.js');
  courseCounter += 1;
  const createdBy = overrides.createdBy ?? (await makeUser({ role: 'admin' }))._id;
  return Course.create({
    title: `Course ${courseCounter}`,
    description: 'A course for tests.',
    status: 'enabled',
    ...overrides,
    createdBy,
  });
}

export const question = (n = 1, correct = 0) => ({
  text: `Question ${n}`,
  options: [0, 1, 2].map((i) => ({ text: `Option ${n}.${i}`, isCorrect: i === correct })),
});

export async function makeTest(overrides = {}) {
  const { Test } = await import('../src/modules/tests/test.model.js');
  const courseId = overrides.courseId ?? (await makeCourse())._id;
  return Test.create({
    title: 'Functions quiz',
    durationMinutes: 15,
    status: 'active',
    questions: [question(1, 0), question(2, 1)],
    ...overrides,
    courseId,
  });
}
