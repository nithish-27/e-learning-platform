import { describe, expect, it } from 'vitest';
import { formatClock, formatDate, formatDateTime, formatPercent, plural } from './format.js';

describe('format', () => {
  it('formats the clock with and without hours', () => {
    expect(formatClock(0)).toBe('00:00');
    expect(formatClock(59)).toBe('00:59');
    expect(formatClock(600)).toBe('10:00');
    expect(formatClock(3600)).toBe('1:00:00');
    expect(formatClock(18_000)).toBe('5:00:00');
  });

  it('rounds percentages and treats zero questions as 0%', () => {
    expect(formatPercent(1, 3)).toBe('33%');
    expect(formatPercent(2, 3)).toBe('67%');
    expect(formatPercent(3, 3)).toBe('100%');
    expect(formatPercent(0, 0)).toBe('0%');
  });

  it('pluralises', () => {
    expect(plural(0, 'test')).toBe('0 tests');
    expect(plural(1, 'test')).toBe('1 test');
    expect(plural(2, 'test')).toBe('2 tests');
  });

  it('returns an empty string for missing dates', () => {
    expect(formatDate(null)).toBe('');
    expect(formatDateTime(undefined)).toBe('');
    expect(formatDate('2026-03-05T10:00:00Z')).toMatch(/2026/);
    expect(formatDateTime('2026-03-05T10:00:00Z')).toMatch(/2026/);
  });
});
