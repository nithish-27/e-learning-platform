import { ERROR_CODES } from '@elearn/shared';
import { AppError } from '../lib/AppError.js';

// Express 5 makes req.query read-only, so parsed input goes to req.valid.
export const validate = (schemas) => (req, res, next) => {
  const valid = {};
  const details = [];
  for (const [part, schema] of Object.entries(schemas)) {
    const result = schema.safeParse(req[part] ?? {});
    if (result.success) valid[part] = result.data;
    else
      details.push(
        ...result.error.issues.map(({ path, message }) => ({ path: path.join('.'), message })),
      );
  }
  if (details.length) {
    throw new AppError(400, ERROR_CODES.VALIDATION_ERROR, 'Check the highlighted fields.', details);
  }
  req.valid = valid;
  next();
};
