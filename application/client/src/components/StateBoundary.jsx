// One implementation of the loading, error, not-found, empty and success states.
import { IconInbox } from '@tabler/icons-react';
import { Link, Navigate } from 'react-router';
import { errorMessage } from '../lib/errors.js';
import { Button } from './ui/Button.jsx';
import { Alert } from './ui/feedback.jsx';
import { Reveal } from './ui/motion.jsx';

export function StateBoundary({
  isPending,
  isError,
  error,
  isEmpty,
  onRetry,
  emptyMessage = 'Nothing here yet.',
  emptyAction,
  children,
}) {
  if (isPending) {
    return (
      <div role="status" aria-label="Loading" className="flex flex-col gap-4">
        <div className="skeleton h-7 w-2/5" />
        <div className="skeleton h-20 w-full" />
        <div className="skeleton h-20 w-full" />
      </div>
    );
  }
  if (isError) {
    if (error?.status === 403) return <Navigate to="/403" replace />;
    if (error?.status === 404) {
      return (
        <div className="surface flex flex-col items-start gap-3 p-6">
          <h2 className="text-xl font-bold tracking-tight">We could not find that page.</h2>
          <Link to="/" className="link link-primary">
            Go to home
          </Link>
        </div>
      );
    }
    return (
      <Alert title="Could not load this page">
        <p className="mb-3">{errorMessage(error)}</p>
        <Button variant="secondary" size="sm" onClick={() => onRetry()}>
          Retry
        </Button>
      </Alert>
    );
  }
  if (isEmpty) {
    return (
      <Reveal className="rounded-box border-base-300 bg-base-100 flex flex-col items-center gap-4 border border-dashed px-6 py-14 text-center">
        <span className="bg-base-200 text-muted grid size-12 place-items-center rounded-full">
          <IconInbox size={24} aria-hidden />
        </span>
        <p className="text-muted">{emptyMessage}</p>
        {emptyAction}
      </Reveal>
    );
  }
  return children;
}
