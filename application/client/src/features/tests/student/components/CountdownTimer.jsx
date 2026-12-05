// Normal, warning (last minute) and expired; announced at 5 minutes, 1 minute, 10 seconds (UX-08).
import { Text, VisuallyHidden } from '@mantine/core';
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
      <Text
        role="timer"
        aria-label={`Time remaining ${formatClock(seconds)}`}
        fw={700}
        size="xl"
        c={seconds <= 60 ? 'red' : undefined}
        style={{ fontVariantNumeric: 'tabular-nums' }}
      >
        {seconds === 0 ? 'Time is up' : formatClock(seconds)}
      </Text>
      <VisuallyHidden aria-live="assertive">{announcement(seconds)}</VisuallyHidden>
    </>
  );
}
