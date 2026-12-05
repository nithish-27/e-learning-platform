// Authentication and role checks for every endpoint in the contract (E01 to E31).
import { beforeAll, describe, expect, it } from 'vitest';
import { readContract } from './contract.js';
import {
  call,
  expectError,
  loginAdmin,
  MISSING_ID,
  newStudent,
  signedToken,
  useServer,
} from './harness.js';

useServer();

const contract = readContract();
const concrete = (endpoint) => endpoint.path.replace(/:\w+/g, MISSING_ID);
const bodyFor = (endpoint) => (['POST', 'PUT', 'PATCH'].includes(endpoint.method) ? {} : undefined);
const byAccess = (access) => contract.filter((e) => e.access === access);

let admin;
let student;
beforeAll(async () => {
  admin = await loginAdmin();
  student = await newStudent('Matrix Student');
});

describe('Access matrix', () => {
  it('[security] the contract lists 31 endpoints: 3 public, 1 shared, 14 admin, 11 student, plus 2 cookie endpoints', () => {
    expect(contract).toHaveLength(31);
    expect(byAccess('Admin')).toHaveLength(14);
    expect(byAccess('Student')).toHaveLength(11);
    expect(byAccess('Any logged-in user')).toHaveLength(1);
    expect(byAccess('Public')).toHaveLength(5);
  });

  it.each(contract.filter((e) => e.auth === 'Bearer').map((e) => [e.id, e]))(
    '[auth] %s answers 401 without a token',
    async (id, endpoint) => {
      expectError(
        await call(endpoint.method, concrete(endpoint), { body: bodyFor(endpoint) }),
        401,
        'UNAUTHENTICATED',
      );
    },
  );

  it.each(contract.filter((e) => e.auth === 'Bearer').map((e) => [e.id, e]))(
    '[auth] %s answers 401 for a token signed with another secret',
    async (id, endpoint) => {
      const token = await signedToken({
        sub: MISSING_ID,
        role: 'admin',
        secret: 'attacker-chosen-secret-long-enough-123',
      });
      expectError(
        await call(endpoint.method, concrete(endpoint), { token, body: bodyFor(endpoint) }),
        401,
        'UNAUTHENTICATED',
      );
    },
  );

  it.each(byAccess('Admin').map((e) => [e.id, e]))(
    '[role] %s refuses a student with 403',
    async (id, endpoint) => {
      expectError(
        await call(endpoint.method, concrete(endpoint), {
          token: student.token,
          body: bodyFor(endpoint),
        }),
        403,
        'FORBIDDEN',
      );
    },
  );

  it.each(byAccess('Student').map((e) => [e.id, e]))(
    '[role] %s refuses an admin with 403',
    async (id, endpoint) => {
      expectError(
        await call(endpoint.method, concrete(endpoint), {
          token: admin.token,
          body: bodyFor(endpoint),
        }),
        403,
        'FORBIDDEN',
      );
    },
  );

  it('[role] a student token with a forged admin role claim is refused', async () => {
    // The role lives in the signed token, so changing it breaks the signature.
    const [header, payload, signature] = student.token.split('.');
    const claims = JSON.parse(Buffer.from(payload, 'base64url').toString());
    const forged = Buffer.from(JSON.stringify({ ...claims, role: 'admin' })).toString('base64url');
    const res = await call('GET', '/api/v1/admin/stats', {
      token: `${header}.${forged}.${signature}`,
    });
    expectError(res, 401, 'UNAUTHENTICATED');
  });

  it('[role] E05 serves both roles', async () => {
    const a = await call('GET', '/api/v1/auth/me', { token: admin.token, expect: 200 });
    const s = await call('GET', '/api/v1/auth/me', { token: student.token, expect: 200 });
    expect([a.body.data.role, s.body.data.role]).toEqual(['admin', 'student']);
  });
});
