// Student and admin shell: sidebar (drawer under 768 px) and content.
import * as Dialog from '@radix-ui/react-dialog';
import {
  IconBook,
  IconCertificate,
  IconHistory,
  IconLayoutDashboard,
  IconListCheck,
  IconLogout,
  IconMenu2,
  IconX,
} from '@tabler/icons-react';
import { motion } from 'motion/react';
import { useId, useState } from 'react';
import { Link, Outlet, useLocation } from 'react-router';
import { confirmDialog } from '../../components/dialogStore.js';
import { Logo } from '../../components/Logo.jsx';
import { Button } from '../../components/ui/Button.jsx';
import { Reveal } from '../../components/ui/motion.jsx';
import { homeFor, useAuth } from '../../hooks/useAuth.js';
import { hasUnsavedChanges } from '../../hooks/useUnsavedChanges.js';
import { notifyError } from '../../lib/errors.js';

const LINKS = {
  student: [
    { to: '/student', label: 'Dashboard', icon: IconLayoutDashboard },
    { to: '/student/courses', label: 'Courses', icon: IconBook },
    { to: '/student/my-courses', label: 'My courses', icon: IconCertificate },
    { to: '/student/tests', label: 'Tests', icon: IconListCheck },
    { to: '/student/history', label: 'History', icon: IconHistory, also: '/student/results' },
  ],
  admin: [
    { to: '/admin', label: 'Dashboard', icon: IconLayoutDashboard },
    { to: '/admin/courses', label: 'Courses', icon: IconBook },
    { to: '/admin/tests', label: 'Tests', icon: IconListCheck },
  ],
};

const isActive = ({ to, also }, home, pathname) =>
  to === home ? pathname === home : pathname.startsWith(to) || (also && pathname.startsWith(also));

function Sidebar({ user, leaving, onLogout, onNavigate }) {
  const { pathname } = useLocation();
  const pill = useId();
  const home = homeFor(user.role);
  return (
    <div className="flex h-full flex-col gap-6 p-4">
      <Link to={home} className="self-start px-2 pt-1 text-white" onClick={onNavigate}>
        <Logo />
      </Link>
      <div className="flex flex-col gap-2">
        <p className="px-2 text-xs font-semibold tracking-widest text-[#8fa3bf] uppercase">Menu</p>
        <nav aria-label="Main" className="flex flex-col gap-1">
          {LINKS[user.role].map((link) => {
            const active = isActive(link, home, pathname);
            return (
              <Link
                key={link.to}
                to={link.to}
                aria-current={active ? 'page' : undefined}
                onClick={onNavigate}
                className={`rounded-field relative flex items-center gap-3 p-2 text-sm font-semibold transition-colors ${active ? 'text-white' : 'hover:bg-white/5 hover:text-white'}`}
              >
                {/* The highlight slides between items. */}
                {active && (
                  <motion.span
                    layoutId={pill}
                    className="rounded-field absolute inset-0 bg-white/15"
                    transition={{ type: 'spring', bounce: 0, duration: 0.35 }}
                  />
                )}
                <span
                  className={`relative grid size-7 place-items-center rounded-lg ${active ? 'text-primary bg-white' : 'bg-white/10'}`}
                >
                  <link.icon size={16} aria-hidden />
                </span>
                <span className="relative">{link.label}</span>
              </Link>
            );
          })}
        </nav>
      </div>
      <Button
        variant="ghost"
        size="sm"
        className="mt-auto w-full border-white/20 text-white hover:bg-white/10"
        loading={leaving}
        onClick={onLogout}
      >
        <IconLogout size={16} aria-hidden />
        Logout
      </Button>
    </div>
  );
}

// Where you are, and who is signed in.
function TopBar({ user, children }) {
  const { pathname } = useLocation();
  const home = homeFor(user.role);
  const current = LINKS[user.role].find((link) => isActive(link, home, pathname));
  const role = user.role === 'admin' ? 'Admin' : 'Student';
  return (
    <header className="border-base-300 bg-base-100/90 sticky top-0 z-30 border-b backdrop-blur-lg">
      {/* Same width and gutters as <main>, so both edges line up with the page. */}
      <div className="mx-auto flex h-14 w-full max-w-6xl items-center gap-3 px-4 sm:px-6">
        {children}
        <p className="text-muted hidden text-sm md:block">
          {role} portal
          {current && (
            <>
              <span className="px-2" aria-hidden>
                /
              </span>
              <span className="text-base-content font-medium">{current.label}</span>
            </>
          )}
        </p>
        <div className="ml-auto flex min-w-0 items-center gap-3">
          <span className="bg-base-200 border-base-300 hidden rounded-md border px-2 py-0.5 text-xs font-semibold sm:block">
            {role}
          </span>
          <span
            className="bg-primary text-primary-content grid size-9 shrink-0 place-items-center rounded-full text-sm font-bold"
            aria-hidden
          >
            {user.name.charAt(0).toUpperCase()}
          </span>
          <div className="hidden min-w-0 leading-tight sm:block">
            <p className="truncate text-sm font-semibold">{user.name}</p>
            <p className="text-muted truncate text-xs">{user.email}</p>
          </div>
        </div>
      </div>
    </header>
  );
}

export function AppLayout() {
  const { user, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const { pathname } = useLocation();

  const doLogout = async () => {
    setLeaving(true);
    try {
      await logout();
    } catch {
      notifyError('Could not log out. You are still logged in.');
      setLeaving(false);
    }
  };
  const onLogout = () => {
    setOpen(false);
    return hasUnsavedChanges()
      ? confirmDialog({
          title: 'Log out without saving?',
          message: 'Your changes on this page will be lost.',
          confirmLabel: 'Log out',
          danger: true,
          onConfirm: doLogout,
        })
      : doLogout();
  };
  const sidebar = { user, leaving, onLogout };

  return (
    <div className="min-h-dvh md:pl-60">
      <aside className="nav-ground fixed inset-y-0 left-0 hidden w-60 overflow-y-auto md:block">
        <Sidebar {...sidebar} />
      </aside>

      <Dialog.Root open={open} onOpenChange={setOpen}>
        <TopBar user={user}>
          <Dialog.Trigger
            className="btn btn-ghost btn-square md:hidden"
            aria-label="Toggle navigation"
          >
            <IconMenu2 size={20} aria-hidden />
          </Dialog.Trigger>
          <Link to={homeFor(user.role)} className="md:hidden">
            <Logo />
          </Link>
        </TopBar>
        <Dialog.Portal>
          <Dialog.Overlay className="bg-neutral/40 fixed inset-0 z-40" />
          <Dialog.Content asChild aria-describedby={undefined}>
            <motion.div
              className="nav-ground shadow-raised fixed inset-y-0 left-0 z-50 w-72 max-w-[85vw] overflow-y-auto"
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              transition={{ type: 'spring', bounce: 0, duration: 0.35 }}
            >
              <Dialog.Title className="sr-only">Navigation</Dialog.Title>
              <Dialog.Close
                className="btn btn-ghost btn-square btn-sm absolute top-4 right-3 text-white"
                aria-label="Close navigation"
              >
                <IconX size={18} aria-hidden />
              </Dialog.Close>
              <Sidebar {...sidebar} onNavigate={() => setOpen(false)} />
            </motion.div>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>

      <main className="mx-auto w-full max-w-6xl px-4 py-5 sm:px-6 sm:py-6">
        {/* Remounting on the path gives each page its entrance. */}
        <Reveal key={pathname}>
          <Outlet />
        </Reveal>
      </main>
    </div>
  );
}
