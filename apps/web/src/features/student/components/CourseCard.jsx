// Catalogue and my-courses card. The whole card is one link.
import { Card, Group, Text, Title } from '@mantine/core';
import { Link } from 'react-router';
import { CourseThumbnail } from '../../../components/CourseThumbnail.jsx';
import { StatusBadge } from '../../../components/StatusBadge.jsx';

export function CourseCard({ course, badge, children }) {
  return (
    <Card component={Link} to={`/student/courses/${course.id}`} withBorder padding="md">
      <Card.Section mb="sm">
        <CourseThumbnail src={course.thumbnailUrl} title={course.title} radius={0} />
      </Card.Section>
      <Group justify="space-between" align="flex-start" wrap="nowrap" mb="xs">
        <Title order={2} size="h4" lineClamp={2} style={{ overflowWrap: 'anywhere', minWidth: 0 }}>
          {course.title}
        </Title>
        {badge && <StatusBadge status={badge} />}
      </Group>
      {course.description && (
        <Text size="sm" c="dimmed" lineClamp={2}>
          {course.description}
        </Text>
      )}
      {children}
    </Card>
  );
}
