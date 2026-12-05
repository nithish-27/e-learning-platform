// The two blocks list pages and dashboards are built from: a segmented total and a headed card.
import { Reveal } from './ui/motion.jsx';

const TONES = {
  neutral: 'bg-[#c0c6d0]',
  slate: 'bg-[#6f849b]',
  primary: 'bg-primary',
  success: 'bg-[#16a34a]',
  error: 'bg-error',
};

// segments: [{ label, value, tone }]. They must add up to the total.
export function SummaryPanel({ title, note, segments }) {
  const total = segments.reduce((sum, s) => sum + s.value, 0);
  return (
    <Reveal as="section" aria-label={title} className="surface overflow-hidden">
      <div className="border-base-300 flex flex-wrap items-baseline gap-x-3 gap-y-1 border-b px-5 py-3">
        <p className="text-2xl font-bold tracking-tight tabular-nums">{total}</p>
        <h2 className="text-muted font-semibold">{title}</h2>
        {note && <p className="text-muted text-sm">{note}</p>}
      </div>
      <dl className="bg-base-300 grid grid-cols-2 gap-px lg:flex">
        {segments.map((segment) => (
          <div key={segment.label} className="bg-base-100 px-5 py-3 odd:last:col-span-2 lg:flex-1">
            <dt className="text-muted flex items-center gap-2 text-sm">
              <span className={`size-2 rounded-full ${TONES[segment.tone]}`} aria-hidden />
              {segment.label}
            </dt>
            <dd className="mt-1">
              <span className="block text-xl font-bold tabular-nums">{segment.value}</span>
              <span className="text-muted text-sm">
                {total ? Math.round((segment.value / total) * 100) : 0}% of total
              </span>
            </dd>
          </div>
        ))}
      </dl>
      <div className="flex gap-1 px-5 py-3" aria-hidden>
        {total === 0 && <div className="bg-base-300 h-1.5 flex-1 rounded-full" />}
        {segments
          .filter((segment) => segment.value > 0)
          .map((segment) => (
            <div
              key={segment.label}
              className={`h-1.5 rounded-full ${TONES[segment.tone]}`}
              style={{ flexGrow: segment.value, flexBasis: 0 }}
            />
          ))}
      </div>
    </Reveal>
  );
}

export function SectionCard({ title, action, className = '', children }) {
  return (
    <section className="surface min-w-0 overflow-hidden">
      <div className="border-base-300 flex min-h-12 flex-wrap items-center justify-between gap-3 border-b px-5 py-2">
        <h2 className="font-bold tracking-tight">{title}</h2>
        {action}
      </div>
      <div className={className}>{children}</div>
    </section>
  );
}
