import { describe, expect, it } from 'vitest';
import { computeProgress } from './progress.js';

const test = (id, extra = {}) => ({ _id: id, status: 'active', deletedAt: null, ...extra });
const statuses = (entries) => new Map(Object.entries(entries));

describe('computeProgress', () => {
  it('reports no tests as total 0 with a null percent', () => {
    expect(computeProgress([], statuses({}), true)).toEqual({
      completed: 0,
      total: 0,
      percent: null,
    });
  });

  it('counts submitted and expired attempts as completed', () => {
    const tests = [test('a'), test('b'), test('c'), test('d')];
    const result = computeProgress(
      tests,
      statuses({ a: 'submitted', b: 'expired', c: 'in_progress' }),
      true,
    );
    expect(result).toEqual({ completed: 2, total: 4, percent: 50 });
  });

  it('leaves out inactive or deleted tests the student never attempted', () => {
    const tests = [
      test('a'),
      test('b', { status: 'inactive' }),
      test('c', { deletedAt: new Date() }),
    ];
    expect(computeProgress(tests, statuses({}), true)).toEqual({
      completed: 0,
      total: 1,
      percent: 0,
    });
  });

  it('keeps attempted tests after they are deactivated or deleted', () => {
    const tests = [test('a', { status: 'inactive' }), test('b', { deletedAt: new Date() })];
    const result = computeProgress(tests, statuses({ a: 'submitted', b: 'in_progress' }), true);
    expect(result).toEqual({ completed: 1, total: 2, percent: 50 });
  });

  it('counts only attempted tests in a disabled course', () => {
    const tests = [test('a'), test('b')];
    expect(computeProgress(tests, statuses({ a: 'submitted' }), false)).toEqual({
      completed: 1,
      total: 1,
      percent: 100,
    });
  });

  it('rounds the percentage', () => {
    const tests = [test('a'), test('b'), test('c')];
    expect(computeProgress(tests, statuses({ a: 'submitted' }), true).percent).toBe(33);
  });
});
