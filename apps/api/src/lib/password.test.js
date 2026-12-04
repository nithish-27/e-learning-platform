import { describe, expect, it } from 'vitest';
import { hashPassword, verifyPassword } from './password.js';

describe('password hashing', () => {
  it('verifies the right password only', async () => {
    const hash = await hashPassword('right password');
    expect(await verifyPassword(hash, 'right password')).toBe(true);
    expect(await verifyPassword(hash, 'wrong password')).toBe(false);
    expect(await verifyPassword(undefined, 'right password')).toBe(false);
    expect(await verifyPassword('not-a-hash', 'right password')).toBe(false);
  });
});
