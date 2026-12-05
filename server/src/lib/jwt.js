// Access tokens: HS256 with pinned algorithm, issuer and audience.
import { jwtVerify, SignJWT } from 'jose';

const ISSUER = 'elearn-api';
const AUDIENCE = 'elearn-web';
const keyOf = (secret) => new TextEncoder().encode(secret);

export const signAccessToken = ({ id, role }, env) =>
  new SignJWT({ role })
    .setProtectedHeader({ alg: 'HS256' })
    .setSubject(String(id))
    .setIssuedAt()
    .setIssuer(ISSUER)
    .setAudience(AUDIENCE)
    .setExpirationTime(env.ACCESS_TOKEN_TTL)
    .sign(keyOf(env.JWT_ACCESS_SECRET));

// Throws on a bad signature, algorithm, claim or expiry.
export async function verifyAccessToken(token, env) {
  const { payload } = await jwtVerify(token, keyOf(env.JWT_ACCESS_SECRET), {
    algorithms: ['HS256'],
    issuer: ISSUER,
    audience: AUDIENCE,
  });
  return { id: payload.sub, role: payload.role };
}
