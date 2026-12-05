// SCR-G02.
import { PageHeader } from '../../components/PageHeader.jsx';
import { Button } from '../../components/ui/Button.jsx';

export function NotFoundPage() {
  return (
    <div className="surface flex flex-col items-center p-8 text-center">
      <PageHeader title="We could not find that page." />
      <Button to="/">Go to home</Button>
    </div>
  );
}
