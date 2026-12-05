// SCR-A08.
import { ERROR_CODES, TEST_STATUS } from '@elearn/shared';
import { Button, Group, Stack, Text } from '@mantine/core';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Link, useNavigate, useParams } from 'react-router';
import { PageHeader } from '../../../../components/PageHeader.jsx';
import { StateBoundary } from '../../../../components/StateBoundary.jsx';
import { StatusSwitch } from '../../../../components/StatusSwitch.jsx';
import { notifySuccess } from '../../../../lib/errors.js';
import { plural } from '../../../../lib/format.js';
import { invalidate, keys } from '../../../../lib/queryKeys.js';
import * as api from '../api.js';
import { TestForm } from '../components/TestForm.jsx';
import { useTestActions } from '../useTestActions.js';

export function Component() {
  const { testId } = useParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const query = useQuery({
    queryKey: keys.adminTest(testId),
    queryFn: ({ signal }) => api.getTest(testId, signal),
  });
  const test = query.data?.data;
  const actions = useTestActions({ onDeleted: () => navigate('/admin/tests') });

  const save = async (values) => {
    try {
      await api.updateTest(testId, values);
      notifySuccess('Test saved.');
      await invalidate(queryClient, 'test');
    } catch (error) {
      // Reload so the form shows the lock.
      if (error.code === ERROR_CODES.TEST_LOCKED) await invalidate(queryClient, 'test');
      throw error;
    }
  };

  return (
    <>
      <PageHeader title="Edit test" back={{ to: '/admin/tests', label: 'Back to tests' }} />
      <StateBoundary {...query} onRetry={query.refetch}>
        {test && (
          <Stack gap="xl">
            <Group justify="space-between" maw={560}>
              <div>
                <StatusSwitch
                  name={test.title}
                  checked={test.status === TEST_STATUS.ACTIVE}
                  onLabel="Active"
                  offLabel="Inactive"
                  pending={actions.pendingId === test.id}
                  disabled={!test.isComplete}
                  onChange={(active) => actions.setStatus(test, active)}
                />
                <Text size="sm" c="dimmed">
                  {test.isComplete
                    ? plural(test.questionCount, 'question')
                    : 'Add a question to activate.'}
                </Text>
              </div>
              <Button variant="default" component={Link} to={`/admin/tests/${test.id}/questions`}>
                Questions
              </Button>
            </Group>
            <TestForm
              key={`${test.id}-${test.hasAttempts}`}
              test={test}
              onSubmit={save}
              submitLabel="Save"
            >
              <Button
                variant="light"
                color="red"
                ml="auto"
                loading={actions.deletingId === test.id}
                onClick={() => actions.confirmDelete(test)}
              >
                Delete
              </Button>
            </TestForm>
          </Stack>
        )}
      </StateBoundary>
    </>
  );
}
