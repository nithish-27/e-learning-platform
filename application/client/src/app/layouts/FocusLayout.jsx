// No navigation: used by the timed attempt screen.
import { Outlet } from 'react-router';

export function FocusLayout() {
  return (
    <main className="mx-auto w-full max-w-3xl px-4 py-4 sm:py-8">
      <Outlet />
    </main>
  );
}
