import { Anchor, Group, Title } from '@mantine/core';
import { Link } from 'react-router';

export function PageHeader({ title, back, children }) {
  return (
    <header>
      {back && (
        <Anchor component={Link} to={back.to} size="sm" display="inline-block" mb="xs">
          {back.label}
        </Anchor>
      )}
      <Group justify="space-between" mb="lg" gap="sm">
        <Title order={1} size="h2" style={{ overflowWrap: 'anywhere', minWidth: 0 }}>
          {title}
        </Title>
        {children && <Group gap="sm">{children}</Group>}
      </Group>
    </header>
  );
}
