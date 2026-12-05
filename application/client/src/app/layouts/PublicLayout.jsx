import { IconChartBar, IconClock, IconListCheck } from '@tabler/icons-react';
import { Outlet, useLocation } from 'react-router';
import { Logo } from '../../components/Logo.jsx';
import { Reveal } from '../../components/ui/motion.jsx';

// What the product does, as built. Shown beside the forms on wide screens.
const FACTS = [
  [IconListCheck, 'Courses and tests', 'Enroll in a course, then take each of its tests once.'],
  [IconClock, 'Timed on the server', 'The countdown and the score come from the server.'],
  [IconChartBar, 'Progress you can follow', 'Review every result and track each course.'],
];

export function PublicLayout() {
  const { pathname } = useLocation();
  const auth = pathname === '/login' || pathname === '/register';
  return (
    <div
      className={`min-h-dvh ${auth ? 'grid lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]' : 'grid'}`}
    >
      {auth && (
        <aside className="bg-neutral text-neutral-content hidden flex-col justify-between gap-8 p-12 lg:flex">
          <Logo />
          <div className="max-w-sm">
            <p className="text-4xl leading-[1.1] font-bold tracking-[-0.025em]">
              Learn, take the test, see where you stand.
            </p>
            <ul className="mt-10 flex flex-col gap-6">
              {FACTS.map(([Icon, title, text], i) => (
                <Reveal as="li" key={title} order={i * 2} className="flex gap-4">
                  <Icon size={22} className="text-accent mt-0.5 shrink-0" aria-hidden />
                  <div>
                    <p className="font-semibold">{title}</p>
                    <p className="text-sm text-white/70">{text}</p>
                  </div>
                </Reveal>
              ))}
            </ul>
          </div>
          <p className="text-sm text-white/60">For students and course administrators.</p>
        </aside>
      )}
      <main className="flex flex-col items-center justify-center px-4 py-10">
        <div className="w-full max-w-sm">
          <p className={`mb-8 flex justify-center ${auth ? 'lg:hidden' : ''}`}>
            <Logo />
          </p>
          <Reveal key={pathname}>
            <Outlet />
          </Reveal>
        </div>
      </main>
    </div>
  );
}
