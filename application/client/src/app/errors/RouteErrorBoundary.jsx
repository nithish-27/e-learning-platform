import { Button } from '../../components/ui/Button.jsx';
import { Alert } from '../../components/ui/feedback.jsx';

export function RouteErrorBoundary() {
  return (
    <div className="mx-auto max-w-xl px-4 py-12">
      <Alert title="Something went wrong">
        <p className="mb-3">Reload the page to try again.</p>
        <Button variant="secondary" size="sm" onClick={() => window.location.reload()}>
          Reload
        </Button>
      </Alert>
    </div>
  );
}
