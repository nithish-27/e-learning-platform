// Creates the admin account from ADMIN_EMAIL and ADMIN_PASSWORD. A second run changes nothing.
import { ROLES } from '@elearn/shared';
import { hashPassword } from '../lib/password.js';
import { User } from '../modules/users/user.model.js';

export async function seedAdmin({ email, password }) {
  const normalised = email.trim().toLowerCase();
  const result = await User.updateOne(
    { email: normalised },
    {
      $setOnInsert: {
        name: 'Administrator',
        email: normalised,
        passwordHash: await hashPassword(password),
        role: ROLES.ADMIN,
      },
    },
    { upsert: true },
  );
  return { created: result.upsertedCount === 1 };
}

if (import.meta.main) {
  const { loadEnv } = await import('../config/env.js');
  const { connectDatabase, disconnectDatabase } = await import('./connect.js');
  const env = loadEnv();
  if (!env.ADMIN_EMAIL || !env.ADMIN_PASSWORD) {
    console.error('Set ADMIN_EMAIL and ADMIN_PASSWORD to seed the admin account.');
    process.exit(1);
  }
  await connectDatabase(env.MONGODB_URI);
  try {
    await User.init();
    const { created } = await seedAdmin({ email: env.ADMIN_EMAIL, password: env.ADMIN_PASSWORD });
    console.log(created ? 'Admin account created.' : 'Admin account already exists; unchanged.');
  } finally {
    await disconnectDatabase();
  }
}
