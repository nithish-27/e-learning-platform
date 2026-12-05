import { ERROR_CODES } from '@elearn/shared';
import { AppError } from '../lib/AppError.js';

export function notFound() {
  throw new AppError(404, ERROR_CODES.NOT_FOUND, 'We could not find that item.');
}

function toAppError(error) {
  if (error instanceof AppError) return error;
  if (error.type === 'entity.parse.failed') {
    return new AppError(400, ERROR_CODES.INVALID_JSON, 'The request body is not valid JSON.');
  }
  if (error.type === 'entity.too.large') {
    return new AppError(413, ERROR_CODES.PAYLOAD_TOO_LARGE, 'The request is too large.');
  }
  if (error.name === 'MulterError') {
    return error.code === 'LIMIT_FILE_SIZE'
      ? new AppError(413, ERROR_CODES.PAYLOAD_TOO_LARGE, 'The image is larger than 2 MB.')
      : new AppError(400, ERROR_CODES.INVALID_FILE, 'Send one image in the "thumbnail" field.');
  }
  if (error.name === 'CastError') {
    return new AppError(400, ERROR_CODES.VALIDATION_ERROR, 'The request has an invalid value.');
  }
  if (error.code === 11000) {
    return new AppError(409, ERROR_CODES.CONFLICT, 'That record already exists.');
  }
  if (error.status >= 400 && error.status < 500) {
    return new AppError(error.status, ERROR_CODES.VALIDATION_ERROR, 'The request is not valid.');
  }
  return new AppError(500, ERROR_CODES.INTERNAL_ERROR, 'Something went wrong.');
}

export function errorHandler(error, req, res, next) {
  if (res.headersSent) return next(error);
  const { status, code, message, details } = toAppError(error);
  if (status >= 500) req.log.error({ err: error }, 'Request failed');
  res.status(status).json({ error: { code, message, details } });
}
