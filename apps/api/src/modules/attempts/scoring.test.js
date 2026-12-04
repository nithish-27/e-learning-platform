import { describe, expect, it } from 'vitest';
import { deadlineFor, isWithinGrace, overdueCutoff } from './deadline.js';
import { percentOf, scoreAnswers } from './scoring.js';

const questions = [
  {
    _id: 'q1',
    options: [
      { _id: 'a', isCorrect: true },
      { _id: 'b', isCorrect: false },
    ],
  },
  {
    _id: 'q2',
    options: [
      { _id: 'c', isCorrect: false },
      { _id: 'd', isCorrect: true },
    ],
  },
];

describe('scoreAnswers', () => {
  it('scores all right, all wrong, partial and none', () => {
    const answer = (questionId, optionId) => ({ questionId, optionId });
    expect(scoreAnswers(questions, [answer('q1', 'a'), answer('q2', 'd')])).toBe(2);
    expect(scoreAnswers(questions, [answer('q1', 'b'), answer('q2', 'c')])).toBe(0);
    expect(scoreAnswers(questions, [answer('q2', 'd')])).toBe(1);
    expect(scoreAnswers(questions, [])).toBe(0);
  });

  it('rejects options of another question and unknown ids', () => {
    expect(scoreAnswers(questions, [{ questionId: 'q1', optionId: 'd' }])).toBeNull();
    expect(scoreAnswers(questions, [{ questionId: 'q9', optionId: 'a' }])).toBeNull();
  });

  it('computes a rounded percentage', () => {
    expect([percentOf(1, 3), percentOf(2, 3), percentOf(0, 0)]).toEqual([33, 67, 0]);
  });
});

describe('deadline rules', () => {
  const start = new Date('2026-12-04T09:20:00Z');
  const deadline = deadlineFor(start, 15);
  const at = (seconds) => new Date(deadline.getTime() + seconds * 1000);

  it('adds the duration to the start', () => {
    expect(deadline.toISOString()).toBe('2026-12-04T09:35:00.000Z');
  });

  it('accepts until 30 s after the deadline', () => {
    expect(isWithinGrace(deadline, at(-60))).toBe(true);
    expect(isWithinGrace(deadline, at(29))).toBe(true);
    expect(isWithinGrace(deadline, at(30))).toBe(true);
    expect(isWithinGrace(deadline, at(31))).toBe(false);
  });

  it('marks attempts overdue only after the grace period', () => {
    expect(overdueCutoff(at(31)) > deadline).toBe(true);
    expect(overdueCutoff(at(29)) > deadline).toBe(false);
  });
});
