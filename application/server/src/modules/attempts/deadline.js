// Server-side time rules. `now` is injected so tests need no real timers.
import { LIMITS } from '@elearn/shared';

const GRACE_MS = LIMITS.SUBMIT_GRACE_SECONDS * 1000;

export const deadlineFor = (startedAt, durationMinutes) =>
  new Date(startedAt.getTime() + durationMinutes * 60 * 1000);

// Submissions are accepted up to the deadline plus the grace period.
export const isWithinGrace = (deadlineAt, now) => now.getTime() <= deadlineAt.getTime() + GRACE_MS;

// Attempts with a deadline before this moment are overdue.
export const overdueCutoff = (now) => new Date(now.getTime() - GRACE_MS);
