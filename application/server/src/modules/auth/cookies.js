// The refresh cookie reaches only the auth endpoints.
export const REFRESH_COOKIE = 'refreshToken';

const base = { httpOnly: true, secure: true, sameSite: 'strict', path: '/api/v1/auth' };

export const refreshCookieOptions = (env) => ({
  ...base,
  maxAge: env.REFRESH_TOKEN_TTL_DAYS * 24 * 60 * 60 * 1000,
});

export const clearCookieOptions = base;
