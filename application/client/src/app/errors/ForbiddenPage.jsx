// SCR-G01.
import { PageHeader } from '../../components/PageHeader.jsx';
import { Button } from '../../components/ui/Button.jsx';

export function ForbiddenPage() {
  return (
    <div className="surface flex flex-col items-center p-8 text-center">
      <PageHeader title="You do not have access to this page." />
      <Button to="/">Go to home</Button>
    </div>
  );
}
