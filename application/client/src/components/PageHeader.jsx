import { IconArrowLeft } from '@tabler/icons-react';
import { Link } from 'react-router';

export function PageHeader({ title, description, back, children }) {
  return (
    <header className="mb-4">
      {back && (
        <Link
          to={back.to}
          className="text-muted hover:text-primary mb-3 inline-flex items-center gap-1.5 text-sm font-medium transition-colors"
        >
          <IconArrowLeft size={16} aria-hidden />
          {back.label}
        </Link>
      )}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="min-w-0">
          <h1 className="text-xl font-bold tracking-[-0.02em] [overflow-wrap:anywhere] sm:text-2xl">
            {title}
          </h1>
          {description && <p className="text-muted mt-1 text-sm">{description}</p>}
        </div>
        {children && <div className="flex flex-wrap items-center gap-2">{children}</div>}
      </div>
    </header>
  );
}
