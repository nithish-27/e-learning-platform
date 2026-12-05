import { rateLimit } from 'express-rate-limit';
import { ERROR_CODES } from '@elearn/shared';
import { AppError } from '../lib/AppError.js';

export const createLimiter = ({ limit, windowMs = 15 * 60 * 1000 }) =>
  rateLimit({
    windowMs,
    limit,
    standardHeaders: 'draft-8',
    legacyHeaders: false,
    handler: (req, res, next) =>
      next(new AppError(429, ERROR_CODES.RATE_LIMITED, 'Too many requests. Try again later.')),
  });
