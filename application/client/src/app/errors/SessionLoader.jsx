// SCR-G03. Shown until the session is known; nothing protected renders before that.
import { Button } from '../../components/ui/Button.jsx';
import { Spinner } from '../../components/ui/feedback.jsx';
import { useAuth } from '../../hooks/useAuth.js';

export function SessionLoader() {
  const { status, limited, retry } = useAuth();
  return (
    <div className="grid min-h-[60vh] place-items-center p-4">
      {status === 'offline' ? (
        <div className="flex flex-col items-center gap-4 text-center">
          <p>
            {limited
              ? 'Too many requests. Wait a moment, then retry.'
              : 'Could not reach the server. Check your connection.'}
          </p>
          <Button onClick={retry}>Retry</Button>
        </div>
      ) : (
        <Spinner label="Loading your session" size="loading-lg" />
      )}
    </div>
  );
}
