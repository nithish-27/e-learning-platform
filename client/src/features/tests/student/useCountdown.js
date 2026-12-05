// Seconds left, recomputed from the server deadline on every tick and when the tab returns.
import { useEffect, useState } from 'react';

export const secondsLeft = (deadlineAt, offset, now = Date.now()) =>
  Math.max(0, Math.ceil((Date.parse(deadlineAt) - (now + offset)) / 1000));

export function useCountdown(deadlineAt, offset) {
  const [seconds, setSeconds] = useState(() => secondsLeft(deadlineAt, offset));
  useEffect(() => {
    const tick = () => setSeconds(secondsLeft(deadlineAt, offset));
    tick();
    const timer = setInterval(tick, 250);
    document.addEventListener('visibilitychange', tick);
    return () => {
      clearInterval(timer);
      document.removeEventListener('visibilitychange', tick);
    };
  }, [deadlineAt, offset]);
  return seconds;
}
