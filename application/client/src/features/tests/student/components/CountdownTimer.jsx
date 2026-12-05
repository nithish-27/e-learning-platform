// Normal, warning (last minute) and expired; announced at 5 minutes, 1 minute, 10 seconds (UX-08).
import { IconClock } from '@tabler/icons-react';
import { formatClock } from '../../../../lib/format.js';

const announcement = (seconds) => {
  if (seconds === 0) return 'Time is up';
  if (seconds <= 10) return '10 seconds left';
  if (seconds <= 60) return 'Less than 1 minute left';
  if (seconds <= 300) return 'Less than 5 minutes left';
  return '';
};

export function CountdownTimer({ seconds }) {
  return (
    <>
      <div
        className={`rounded-field flex items-center gap-2 px-3 py-1.5 transition-colors ${seconds <= 60 ? 'bg-error/10 text-error' : 'bg-base-200'}`}
      >
        <IconClock size={18} aria-hidden />
        <span
          role="timer"
          aria-label={`Time remaining ${formatClock(seconds)}`}
          className="text-xl font-bold tabular-nums"
        >
          {seconds === 0 ? 'Time is up' : formatClock(seconds)}
        </span>
      </div>
      <span className="sr-only" aria-live="assertive">
        {announcement(seconds)}
      </span>
    </>
  );
}
