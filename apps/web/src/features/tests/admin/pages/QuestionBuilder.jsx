// SCR-A09.
// shortcut: controlled form re-renders every card per keystroke, switch to uncontrolled if
// 100-question tests feel slow.
import { ERROR_CODES, LIMITS, questionsSchema, TEST_STATUS } from '@elearn/shared';
import { Alert, Badge, Button, Group, Paper, Stack, Text } from '@mantine/core';
import { useForm } from '@mantine/form';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { useParams } from 'react-router';
import { FormErrorBanner } from '../../../../components/FormErrorBanner.jsx';
import { PageHeader } from '../../../../components/PageHeader.jsx';
import { StateBoundary } from '../../../../components/StateBoundary.jsx';
import { SubmitButton } from '../../../../components/SubmitButton.jsx';
import { useUnsavedChanges } from '../../../../hooks/useUnsavedChanges.js';
import {
  applyFormError,
  fieldErrors,
  focusFirstError,
  notifySuccess,
} from '../../../../lib/errors.js';
import { invalidate, keys } from '../../../../lib/queryKeys.js';
import * as api from '../api.js';
import { QuestionEditor } from '../components/QuestionEditor.jsx';
import { newQuestion, toFormValues, toPayload } from '../components/questionValues.js';
import { useTestActions } from '../useTestActions.js';

const invalidNumbers = (errors) =>
  [...new Set(Object.keys(errors).map((path) => Number(path.split('.')[1]) + 1))]
    .filter(Number.isFinite)
    .sort((a, b) => a - b);

function Builder({ test }) {
  const queryClient = useQueryClient();
  const actions = useTestActions();
  const locked = test.hasAttempts;
  const active = test.status === TEST_STATUS.ACTIVE;
  const [banner, setBanner] = useState(null);
  const form = useForm({
    initialValues: toFormValues(test.questions),
    validate: (values) => fieldErrors(questionsSchema, toPayload(values)),
    clearInputErrorOnChange: true,
  });
  const dirty = form.isDirty();
  useUnsavedChanges(dirty);
  const total = form.values.questions.length;
  const invalid = invalidNumbers(form.errors);

  const save = useMutation({
    mutationFn: (values) => api.saveQuestions(test.id, toPayload(values).questions),
    onSuccess: ({ data }) => {
      const saved = toFormValues(data.questions);
      form.setInitialValues(saved);
      form.setValues(saved);
      form.resetDirty(saved);
      notifySuccess('Questions saved.');
      return invalidate(queryClient, 'test');
    },
    onError: (error) => {
      setBanner(applyFormError(form, error));
      focusFirstError();
      if (error.code === ERROR_CODES.TEST_LOCKED) invalidate(queryClient, 'test');
    },
  });

  const move = (from, to) => {
    const { key } = form.values.questions[from];
    form.reorderListItem('questions', { from, to });
    // Focus follows the question (IX-28).
    requestAnimationFrame(() => document.getElementById(`question-${key}`)?.focus());
  };

  return (
    <form
      noValidate
      onSubmit={form.onSubmit((values) => {
        setBanner(null);
        save.mutate(values);
      }, focusFirstError)}
    >
      <Stack>
        <Group gap="sm">
          <Badge color={active ? 'teal' : 'gray'} variant="light" tt="none">
            {active ? 'Active' : 'Inactive'}
          </Badge>
          <Text size="sm" c="dimmed">
            {total} / {LIMITS.MAX_QUESTIONS_PER_TEST} questions
          </Text>
        </Group>
        {locked && (
          <Alert color="yellow">
            Students have already started this test, so its questions are read-only.
          </Alert>
        )}
        <FormErrorBanner message={banner} />
        {invalid.length > 0 && (
          <Alert color="red" role="alert">
            Fix {invalid.length === 1 ? 'question' : 'questions'} {invalid.join(', ')}.
          </Alert>
        )}
        {total === 0 && <Text c="dimmed">Add the first question.</Text>}
        {form.values.questions.map((question, index) => (
          <QuestionEditor
            key={question.key}
            form={form}
            index={index}
            total={total}
            locked={locked}
            onMove={move}
          />
        ))}
        {!locked && (
          <Group>
            <Button
              variant="default"
              disabled={total >= LIMITS.MAX_QUESTIONS_PER_TEST}
              onClick={() => form.insertListItem('questions', newQuestion())}
            >
              Add question
            </Button>
          </Group>
        )}
        <Paper withBorder p="sm" pos="sticky" bottom={12} style={{ zIndex: 2 }}>
          <Group justify="space-between">
            <Text size="sm" c="dimmed">
              {dirty ? 'Unsaved changes. Save before changing the status.' : 'All changes saved.'}
            </Text>
            <Group gap="sm">
              {!locked && (
                <SubmitButton pending={save.isPending} disabled={!dirty}>
                  Save
                </SubmitButton>
              )}
              <Button
                variant="light"
                loading={actions.pendingId === test.id}
                disabled={dirty || (!active && !test.isComplete)}
                onClick={() => actions.setStatus(test, !active)}
              >
                {active ? 'Deactivate' : 'Activate'}
              </Button>
            </Group>
          </Group>
        </Paper>
      </Stack>
    </form>
  );
}

export function Component() {
  const { testId } = useParams();
  const query = useQuery({
    queryKey: keys.adminTest(testId),
    queryFn: ({ signal }) => api.getTest(testId, signal),
  });
  const test = query.data?.data;

  return (
    <>
      <PageHeader
        title={test ? `Questions: ${test.title}` : 'Questions'}
        back={{ to: `/admin/tests/${testId}/edit`, label: 'Back to test' }}
      />
      <StateBoundary {...query} onRetry={query.refetch}>
        {/* Remounts when the lock appears, so local edits are replaced by the saved list. */}
        {test && <Builder key={`${test.id}-${test.hasAttempts}`} test={test} />}
      </StateBoundary>
    </>
  );
}
