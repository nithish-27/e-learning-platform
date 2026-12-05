// "x of y tests" with a bar. progress: { completed, total, percent }
import { motion } from 'motion/react';

export function ProgressBar({ progress, label = 'Progress' }) {
  if (!progress?.total) return <p className="text-muted text-sm">No tests yet</p>;
  const summary = `${progress.completed} of ${progress.total} tests`;
  return (
    <div className="flex flex-col gap-1.5">
      <div
        role="progressbar"
        aria-label={`${label}: ${summary}`}
        aria-valuenow={progress.percent}
        aria-valuemin={0}
        aria-valuemax={100}
        className="bg-base-300 h-2 overflow-hidden rounded-full"
      >
        <motion.div
          className={`h-full origin-left rounded-full ${progress.percent >= 100 ? 'bg-success' : 'bg-primary'}`}
          style={{ width: `${progress.percent}%` }}
          initial={{ scaleX: 0 }}
          animate={{ scaleX: 1 }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
        />
      </div>
      <p className="text-muted text-[0.8125rem]">{summary}</p>
    </div>
  );
}
