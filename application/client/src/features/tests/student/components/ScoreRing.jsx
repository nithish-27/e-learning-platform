// The score as a ring. Decorative: the numbers are written beside it.
import { motion } from 'motion/react';

export function ScoreRing({ score, total }) {
  const share = total ? score / total : 0;
  return (
    <svg viewBox="0 0 100 100" className="size-28 shrink-0 -rotate-90" aria-hidden>
      <circle cx="50" cy="50" r="43" fill="none" strokeWidth="10" className="stroke-base-300" />
      {share > 0 && (
        <motion.circle
          cx="50"
          cy="50"
          r="43"
          fill="none"
          strokeWidth="10"
          strokeLinecap="round"
          className={share === 1 ? 'stroke-success' : 'stroke-primary'}
          initial={{ pathLength: 0 }}
          animate={{ pathLength: share }}
          transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1], delay: 0.15 }}
        />
      )}
    </svg>
  );
}
