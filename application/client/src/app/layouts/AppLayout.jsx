// Student and admin shell: header, sidebar (drawer under 768 px) and content.
import { AppShell, Burger, Button, Container, Group, NavLink, Text } from '@mantine/core';
import { useDisclosure } from '@mantine/hooks';
import {
  IconBook,
  IconCertificate,
  IconHistory,
  IconLayoutDashboard,
  IconListCheck,
  IconLogout,
} from '@tabler/icons-react';
import { useState } from 'react';
import { Link, Outlet, useLocation } from 'react-router';
import { confirmDialog } from '../../components/ConfirmDialog.jsx';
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

export function AppLayout() {
  const { user, logout } = useAuth();
  const [opened, { toggle, close }] = useDisclosure();
  const [leaving, setLeaving] = useState(false);
  const { pathname } = useLocation();
  const home = homeFor(user.role);
  const isActive = ({ to, also }) =>
    to === home
      ? pathname === home
      : pathname.startsWith(to) || (also && pathname.startsWith(also));

  const doLogout = async () => {
    setLeaving(true);
    try {
      await logout();
    } catch {
      notifyError('Could not log out. You are still logged in.');
      setLeaving(false);
    }
  };
  const onLogout = () =>
    hasUnsavedChanges()
      ? confirmDialog({
          title: 'Log out without saving?',
          message: 'Your changes on this page will be lost.',
          confirmLabel: 'Log out',
          danger: true,
          onConfirm: doLogout,
        })
      : doLogout();

  return (
    <AppShell
      header={{ height: 60 }}
      navbar={{ width: 232, breakpoint: 'sm', collapsed: { mobile: !opened } }}
      padding={{ base: 'md', sm: 'xl' }}
    >
      <AppShell.Header>
        <Group h="100%" px="md" justify="space-between" wrap="nowrap">
          <Group gap="sm" wrap="nowrap">
            <Burger
              opened={opened}
              onClick={toggle}
              hiddenFrom="sm"
              size="sm"
              aria-label="Toggle navigation"
            />
            <Text component={Link} to={home} fw={700} size="lg" c="inherit" td="none">
              E-Learning
            </Text>
          </Group>
          <Group gap="sm" wrap="nowrap" miw={0}>
            <Text size="sm" c="dimmed" truncate visibleFrom="xs">
              {user.name}
            </Text>
            <Button
              variant="default"
              size="xs"
              leftSection={<IconLogout size={16} aria-hidden />}
              loading={leaving}
              onClick={onLogout}
            >
              Logout
            </Button>
          </Group>
        </Group>
      </AppShell.Header>
      <AppShell.Navbar p="sm">
        <nav aria-label="Main">
          {LINKS[user.role].map((link) => (
            <NavLink
              key={link.to}
              component={Link}
              to={link.to}
              label={link.label}
              leftSection={<link.icon size={18} aria-hidden />}
              active={isActive(link)}
              aria-current={isActive(link) ? 'page' : undefined}
              onClick={close}
              style={{ borderRadius: 'var(--mantine-radius-md)' }}
            />
          ))}
        </nav>
      </AppShell.Navbar>
      <AppShell.Main>
        <Container size="lg" px={0}>
          <Outlet />
        </Container>
      </AppShell.Main>
    </AppShell>
  );
}
