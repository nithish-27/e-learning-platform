// Argon2id with the parameters of system-architecture.md section 8.1.
import argon2 from 'argon2';

const options = { type: argon2.argon2id, memoryCost: 19456, timeCost: 2, parallelism: 1 };

export const hashPassword = (password) => argon2.hash(password, options);

// Verified against when the email is unknown, so timing does not reveal accounts.
let dummyHash;
export async function verifyPassword(hash, password) {
  dummyHash ??= await hashPassword('timing-equaliser-password');
  const ok = await argon2.verify(hash ?? dummyHash, password).catch(() => false);
  return Boolean(hash) && ok;
}
