// Token, pagination and error-mapping helpers.
import { ERROR_CODES } from '@elearn/shared';
import { SignJWT } from 'jose';
import { describe, expect, it, vi } from 'vitest';
import { AppError } from '../src/lib/AppError.js';
import { signAccessToken, verifyAccessToken } from '../src/lib/jwt.js';
import { listBody, pageWindow } from '../src/lib/pagination.js';
import { hashToken, newRefreshToken } from '../src/lib/tokens.js';
import { errorHandler } from '../src/middleware/error.js';
import { env } from './helpers.js';

describe('access tokens', () => {
  it('round-trips the user id and role', async () => {
    const token = await signAccessToken({ id: 'abc', role: 'admin' }, env);
    await expect(verifyAccessToken(token, env)).resolves.toEqual({ id: 'abc', role: 'admin' });
  });

  it('rejects another secret, issuer, audience or algorithm', async () => {
    const token = await signAccessToken({ id: 'abc', role: 'admin' }, env);
    await expect(
      verifyAccessToken(token, {
        ...env,
        JWT_ACCESS_SECRET: 'another-secret-of-enough-length-1234',
      }),
    ).rejects.toThrow();
    const key = new TextEncoder().encode(env.JWT_ACCESS_SECRET);
    const forged = (issuer, audience, alg = 'HS256') =>
      new SignJWT({ role: 'admin' })
        .setProtectedHeader({ alg })
        .setSubject('abc')
        .setIssuer(issuer)
        .setAudience(audience)
        .setExpirationTime('5m')
        .sign(key);
    await expect(verifyAccessToken(await forged('other', 'elearn-web'), env)).rejects.toThrow();
    await expect(verifyAccessToken(await forged('elearn-api', 'other'), env)).rejects.toThrow();
    await expect(
      verifyAccessToken(await forged('elearn-api', 'elearn-web', 'HS512'), env),
    ).rejects.toThrow();
  });

  it('rejects an expired token', async () => {
    const token = await signAccessToken(
      { id: 'abc', role: 'student' },
      {
        ...env,
        ACCESS_TOKEN_TTL: '-1s',
      },
    );
    await expect(verifyAccessToken(token, env)).rejects.toThrow(/exp/);
  });
});

describe('refresh tokens', () => {
  it('are random, URL safe and stored only as a SHA-256 hash', () => {
    const a = newRefreshToken();
    const b = newRefreshToken();
    expect(a).not.toBe(b);
    expect(a).toMatch(/^[\w-]{43}$/);
    expect(hashToken(a)).toMatch(/^[0-9a-f]{64}$/);
    expect(hashToken(a)).toBe(hashToken(a));
    expect(hashToken(a)).not.toBe(a);
  });
});

describe('pagination', () => {
  it('computes skip and limit', () => {
    expect(pageWindow({ page: 1, pageSize: 20 })).toEqual({ skip: 0, limit: 20 });
    expect(pageWindow({ page: 3, pageSize: 10 })).toEqual({ skip: 20, limit: 10 });
  });

  it('builds the list envelope', () => {
    expect(listBody([1], { page: 2, pageSize: 1 }, 5)).toEqual({
      data: [1],
      meta: { page: 2, pageSize: 1, total: 5 },
    });
  });
});

describe('error handler', () => {
  const run = (error) => {
    const res = { headersSent: false, status: vi.fn(() => res), json: vi.fn() };
    const req = { log: { error: vi.fn() } };
    errorHandler(error, req, res, vi.fn());
    return { status: res.status.mock.calls[0][0], body: res.json.mock.calls[0][0], req };
  };

  it.each([
    [{ type: 'entity.parse.failed' }, 400, ERROR_CODES.INVALID_JSON],
    [{ type: 'entity.too.large' }, 413, ERROR_CODES.PAYLOAD_TOO_LARGE],
    [{ name: 'MulterError', code: 'LIMIT_FILE_SIZE' }, 413, ERROR_CODES.PAYLOAD_TOO_LARGE],
    [{ name: 'MulterError', code: 'LIMIT_UNEXPECTED_FILE' }, 400, ERROR_CODES.INVALID_FILE],
    [{ name: 'CastError' }, 400, ERROR_CODES.VALIDATION_ERROR],
    [{ code: 11000 }, 409, ERROR_CODES.CONFLICT],
    [{ status: 405 }, 405, ERROR_CODES.VALIDATION_ERROR],
    [new AppError(403, ERROR_CODES.FORBIDDEN, 'No.'), 403, ERROR_CODES.FORBIDDEN],
  ])('maps %o to %i %s', (error, status, code) => {
    const result = run(error);
    expect(result.status).toBe(status);
    expect(result.body.error.code).toBe(code);
    expect(result.req.log.error).not.toHaveBeenCalled();
  });

  it('hides unexpected errors and logs them', () => {
    const result = run(new Error('database password is hunter2'));
    expect(result.status).toBe(500);
    expect(result.body).toEqual({
      error: { code: ERROR_CODES.INTERNAL_ERROR, message: 'Something went wrong.', details: [] },
    });
    expect(JSON.stringify(result.body)).not.toContain('hunter2');
    expect(result.req.log.error).toHaveBeenCalledTimes(1);
  });

  it('hands over to Express when headers were already sent', () => {
    const next = vi.fn();
    const error = new Error('late');
    errorHandler(error, {}, { headersSent: true }, next);
    expect(next).toHaveBeenCalledWith(error);
  });
});
