// Stat tile: small capital label, large number, one line saying what it counts.
import { Reveal } from './ui/motion.jsx';

const TONES = { success: 'text-success', warning: 'text-warning', error: 'text-error' };

export function StatCard({ label, value, caption, tone, order }) {
  return (
    <Reveal order={order} className="surface px-5 py-3">
      <p className="text-muted text-xs font-semibold tracking-wider uppercase">{label}</p>
      <p className={`mt-1 text-xl font-bold tracking-tight tabular-nums ${TONES[tone] ?? ''}`}>
        {value}
      </p>
      {caption && <p className="text-muted mt-0.5 text-sm">{caption}</p>}
    </Reveal>
  );
}
