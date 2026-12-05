// Register, login, refresh rotation with reuse detection, logout.
import { randomUUID } from 'node:crypto';
import mongoose from 'mongoose';
import { ERROR_CODES, ROLES } from '@elearn/shared';
import { AppError } from '../../lib/AppError.js';
import { signAccessToken } from '../../lib/jwt.js';
import { hashPassword, verifyPassword } from '../../lib/password.js';
import { hashToken, newRefreshToken } from '../../lib/tokens.js';
import { User } from '../users/user.model.js';
import { serializeUser } from '../users/user.serializer.js';
import { RefreshToken } from './refreshToken.model.js';

const unauthenticated = () =>
  new AppError(401, ERROR_CODES.UNAUTHENTICATED, 'Please log in again.');

export async function register({ name, email, password }) {
  try {
    const user = await User.create({
      name,
      email,
      passwordHash: await hashPassword(password),
      role: ROLES.STUDENT,
    });
    return serializeUser(user);
  } catch (error) {
    if (error.code !== 11000) throw error;
    const message = 'An account with this email exists.';
    throw new AppError(409, ERROR_CODES.EMAIL_TAKEN, message, [{ path: 'email', message }]);
  }
}

const expiry = (env) => new Date(Date.now() + env.REFRESH_TOKEN_TTL_DAYS * 24 * 60 * 60 * 1000);

async function issueSession(user, familyId, env, session) {
  const refreshToken = newRefreshToken();
  await RefreshToken.create(
    [{ userId: user._id, familyId, tokenHash: hashToken(refreshToken), expiresAt: expiry(env) }],
    { session },
  );
  return {
    refreshToken,
    body: {
      accessToken: await signAccessToken({ id: user._id, role: user.role }, env),
      user: serializeUser(user),
    },
  };
}

export async function login({ email, password }, env) {
  const user = await User.findOne({ email }).select('+passwordHash').lean();
  if (!(await verifyPassword(user?.passwordHash, password))) {
    throw new AppError(401, ERROR_CODES.INVALID_CREDENTIALS, 'Email or password is incorrect.');
  }
  return issueSession(user, randomUUID(), env);
}

const revokeFamily = (familyId) =>
  RefreshToken.updateMany({ familyId, revokedAt: null }, { revokedAt: new Date() });

// Returns { reused: true } when an already revoked token is presented.
export async function refresh(token, env, log) {
  if (!token) throw unauthenticated();
  const stored = await RefreshToken.findOne({ tokenHash: hashToken(token) }).lean();
  if (!stored || stored.expiresAt <= new Date()) throw unauthenticated();
  if (stored.revokedAt) {
    await revokeFamily(stored.familyId);
    log.warn({ userId: String(stored.userId) }, 'Refresh token reuse: family revoked');
    throw unauthenticated();
  }
  const user = await User.findById(stored.userId).lean();
  if (!user) throw unauthenticated();

  let result;
  let lostRace = false;
  const session = await mongoose.startSession();
  try {
    await session.withTransaction(async () => {
      const revoked = await RefreshToken.findOneAndUpdate(
        { _id: stored._id, revokedAt: null },
        { revokedAt: new Date() },
        { session },
      );
      lostRace = !revoked;
      if (!lostRace) result = await issueSession(user, stored.familyId, env, session);
    });
  } finally {
    await session.endSession();
  }
  // Another request rotated this token first: treat it as reuse.
  if (lostRace) {
    await revokeFamily(stored.familyId);
    throw unauthenticated();
  }
  return result;
}

export async function logout(token) {
  if (!token) return;
  const stored = await RefreshToken.findOne({ tokenHash: hashToken(token) }).lean();
  if (stored) await revokeFamily(stored.familyId);
}

export async function currentUser(id) {
  const user = await User.findById(id).lean();
  if (!user) throw unauthenticated();
  return serializeUser(user);
}
