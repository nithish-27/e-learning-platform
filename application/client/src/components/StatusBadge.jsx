import { Badge } from './ui/feedback.jsx';

const STATUS = {
  not_started: ['Not started', 'neutral'],
  in_progress: ['In progress', 'info'],
  submitted: ['Submitted', 'success'],
  completed: ['Completed', 'success'],
  expired: ['Expired', 'error'],
  enrolled: ['Enrolled', 'success'],
  unavailable: ['Unavailable', 'neutral'],
};

export function StatusBadge({ status }) {
  const [label, tone] = STATUS[status];
  return <Badge tone={tone}>{label}</Badge>;
}
