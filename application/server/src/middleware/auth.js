import { ERROR_CODES } from '@elearn/shared';
import { AppError } from '../lib/AppError.js';
import { verifyAccessToken } from '../lib/jwt.js';

// Sets req.user = { id, role } from a valid Bearer token.
export const requireAuth = (env) => async (req, res, next) => {
  const [scheme, token] = (req.get('Authorization') ?? '').split(' ');
  try {
    if (scheme !== 'Bearer' || !token) throw new Error('missing token');
    req.user = await verifyAccessToken(token, env);
  } catch {
    throw new AppError(401, ERROR_CODES.UNAUTHENTICATED, 'Please log in again.');
  }
  next();
};

export const requireRole = (role) => (req, res, next) => {
  if (req.user?.role !== role) {
    req.log.info({ userId: req.user?.id, role: req.user?.role }, 'Role denied');
    throw new AppError(403, ERROR_CODES.FORBIDDEN, 'You do not have access to this action.');
  }
  next();
};

// CSRF guard for the cookie endpoints.
export const originCheck = (env) => (req, res, next) => {
  if (req.get('Origin') !== env.APP_ORIGIN) {
    throw new AppError(403, ERROR_CODES.ORIGIN_NOT_ALLOWED, 'This request origin is not allowed.');
  }
  next();
};
