import { Badge } from '@mantine/core';

const STATUS = {
  not_started: ['Not started', 'gray'],
  in_progress: ['In progress', 'blue'],
  submitted: ['Submitted', 'teal'],
  completed: ['Completed', 'teal'],
  expired: ['Expired', 'red'],
  enrolled: ['Enrolled', 'teal'],
  unavailable: ['Unavailable', 'gray'],
};

export function StatusBadge({ status }) {
  const [label, color] = STATUS[status];
  return (
    <Badge color={color} variant="light" tt="none" style={{ flexShrink: 0 }}>
      {label}
    </Badge>
  );
}
