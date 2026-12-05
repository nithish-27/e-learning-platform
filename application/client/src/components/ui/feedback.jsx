// Inline messages, status pills and loading marks.
import { IconAlertTriangle, IconCircleX, IconInfoCircle } from '@tabler/icons-react';
import { useId } from 'react';

const ALERTS = {
  error: ['border-error/25 bg-error/5', 'text-error', IconCircleX],
  warning: ['border-warning/25 bg-warning/8', 'text-warning', IconAlertTriangle],
  info: ['border-info/25 bg-info/5', 'text-info', IconInfoCircle],
};

export function Alert({ tone = 'error', title, role, children }) {
  const titleId = useId();
  const [box, ink, Icon] = ALERTS[tone];
  return (
    <div
      role={role}
      aria-labelledby={title ? titleId : undefined}
      className={`rounded-box flex gap-3 border p-4 text-sm ${box}`}
    >
      <Icon size={20} className={`mt-px shrink-0 ${ink}`} aria-hidden />
      <div className="min-w-0 flex-1">
        {title && (
          <p id={titleId} className={`mb-1 font-semibold ${ink}`}>
            {title}
          </p>
        )}
        {children}
      </div>
    </div>
  );
}

const TONES = {
  neutral: 'bg-base-200 text-muted',
  info: 'bg-info/10 text-info',
  success: 'bg-success/10 text-success',
  warning: 'bg-warning/10 text-warning',
  error: 'bg-error/10 text-error',
};

export function Badge({ tone = 'neutral', children }) {
  return (
    <span
      className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold whitespace-nowrap ${TONES[tone]}`}
    >
      <span className="size-1.5 rounded-full bg-current" aria-hidden />
      {children}
    </span>
  );
}

export function Spinner({ label, size = 'loading-sm' }) {
  return <span role="status" aria-label={label} className={`loading loading-spinner ${size}`} />;
}
