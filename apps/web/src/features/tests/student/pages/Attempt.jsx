// SCR-S06. Selections live in page state only; correct answers are never present here.
import { ERROR_CODES, LIMITS } from '@elearn/shared';
import { Alert, Button, Group, Paper, Stack, Text, Title } from '@mantine/core';
import { modals } from '@mantine/modals';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router';
import { confirmDialog } from '../../../../components/ConfirmDialog.jsx';
import { PageHeader } from '../../../../components/PageHeader.jsx';
import { QuestionCard } from '../../../../components/QuestionCard.jsx';
import { StateBoundary } from '../../../../components/StateBoundary.jsx';
import { useUnsavedChanges } from '../../../../hooks/useUnsavedChanges.js';
import { errorMessage, notifyError, notifyWarning } from '../../../../lib/errors.js';
import { plural } from '../../../../lib/format.js';
import { invalidate, keys } from '../../../../lib/queryKeys.js';
import * as api from '../api.js';
import { CountdownTimer } from '../components/CountdownTimer.jsx';
import { useCountdown } from '../useCountdown.js';
import { useStartAttempt } from '../useStartAttempt.js';

const RETRY_MS = 5000;

function Running({ attempt }) {
  const { attemptId, deadlineAt, offset, questions } = attempt;
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [selected, setSelected] = useState({});
  const [done, setDone] = useState(false);
  const seconds = useCountdown(deadlineAt, offset);
  const autoSent = useRef(false);
  const answered = Object.keys(selected).length;

  const { allowLeave } = useUnsavedChanges(!done, {
    title: 'Leave the test?',
    message: 'Your selected answers will be lost and the timer keeps running.',
    confirmLabel: 'Leave test',
  });

  const finish = (to) => {
    setDone(true);
    allowLeave();
    modals.closeAll();
    invalidate(queryClient, 'submit');
    // Back must not return to a finished attempt (E-08).
    navigate(to, { replace: true });
  };

  const submit = useMutation({
    mutationFn: (answers) => api.submitAttempt(attemptId, answers),
    onSuccess: () => finish(`/student/results/${attemptId}`),
    onError: (error) => {
      if (error.status === 409) {
        if (error.code === ERROR_CODES.ATTEMPT_EXPIRED) notifyWarning('Time expired. Score 0.');
        finish(`/student/results/${attemptId}`);
      } else if (error.status === 404) {
        notifyError('This attempt no longer exists.');
        finish('/student/tests');
      } else if (error.status === 400) {
        notifyError(error);
      }
    },
  });

  const send = () => {
    if (submit.isPending) return;
    submit.mutate(
      Object.entries(selected).map(([questionId, optionId]) => ({ questionId, optionId })),
    );
  };
  const sendRef = useRef(send);
  useEffect(() => {
    sendRef.current = send;
  });

  // Network or server failure: the selections are still here.
  const unsent = submit.isError && (!submit.error.status || submit.error.status >= 500);

  // Time is up: close dialogs and submit once (IX-13).
  useEffect(() => {
    if (seconds > 0 || autoSent.current || done) return;
    autoSent.current = true;
    modals.closeAll();
    sendRef.current();
  }, [seconds, done]);

  // Retry by itself while the server can still accept it (UX-06).
  useEffect(() => {
    if (!unsent) return undefined;
    const closes = Date.parse(deadlineAt) + LIMITS.SUBMIT_GRACE_SECONDS * 1000;
    if (Date.now() + offset >= closes) return undefined;
    const timer = setTimeout(() => sendRef.current(), RETRY_MS);
    return () => clearTimeout(timer);
  }, [unsent, submit.failureCount, submit.submittedAt, deadlineAt, offset]);

  const locked = submit.isPending || seconds === 0 || done;

  const confirm = () => {
    const open = questions.length - answered;
    confirmDialog({
      title: 'Submit your answers?',
      message: open
        ? `${plural(open, 'question')} not answered. You cannot change answers after submitting.`
        : 'You cannot change answers after submitting.',
      confirmLabel: 'Submit test',
      onConfirm: () => sendRef.current(),
    });
  };

  const submitButton = (
    <Button onClick={confirm} loading={submit.isPending} disabled={locked}>
      Submit
    </Button>
  );

  return (
    <Stack>
      <Paper withBorder p="sm" pos="sticky" top={8} style={{ zIndex: 3 }} component="header">
        <Group justify="space-between" gap="sm">
          <div style={{ minWidth: 0, flex: 1 }}>
            <Title order={1} size="h4" lineClamp={2} style={{ overflowWrap: 'anywhere' }}>
              {attempt.title}
            </Title>
            <Text size="sm" c="dimmed">
              Answered {answered} of {questions.length}
            </Text>
          </div>
          <Group gap="md" wrap="nowrap">
            <CountdownTimer seconds={seconds} />
            {submitButton}
          </Group>
        </Group>
      </Paper>
      {unsent && (
        <Alert color="red" title="Not submitted yet" role="alert">
          <Text size="sm" mb="sm">
            {errorMessage(submit.error)} Your answers are kept.
          </Text>
          <Button color="red" variant="light" onClick={send}>
            Retry
          </Button>
        </Alert>
      )}
      {questions.map((question, index) => (
        <QuestionCard
          key={question.id}
          mode="answer"
          number={index + 1}
          question={question}
          selectedId={selected[question.id]}
          disabled={locked}
          onSelect={(optionId) => {
            if (!locked) setSelected((current) => ({ ...current, [question.id]: optionId }));
          }}
        />
      ))}
      <Group justify="flex-end">{submitButton}</Group>
    </Stack>
  );
}

// Direct open or reload: opening the URL alone never starts the timer (UX-10).
function StartPanel({ testId, onStarted }) {
  const query = useQuery({
    queryKey: keys.testSummary(testId),
    queryFn: ({ signal }) => api.getTestSummary(testId, signal),
  });
  const start = useStartAttempt({ onStarted });
  const test = query.data?.data;
  const finished = test?.myStatus === 'submitted' || test?.myStatus === 'expired';
  const back = { to: '/student/tests', label: 'Back to tests' };

  if (query.error?.code === ERROR_CODES.NOT_ENROLLED) {
    return (
      <>
        <PageHeader title="You must enroll first" back={back} />
        <Button component={Link} to="/student/courses">
          Browse courses
        </Button>
      </>
    );
  }
  return (
    <StateBoundary {...query} onRetry={query.refetch}>
      {test && (
        <Stack align="flex-start">
          <PageHeader title={test.title} back={back} />
          <Text>{test.courseTitle}</Text>
          <Text c="dimmed">
            {plural(test.durationMinutes, 'minute')}, {plural(test.questionCount, 'question')}. This
            test can be taken once.
          </Text>
          {finished ? (
            <>
              <Text>You have already completed this test.</Text>
              <Button component={Link} to={`/student/results/${test.attemptId}`}>
                View result
              </Button>
            </>
          ) : (
            <Button onClick={() => start.mutate(testId)} loading={start.isPending}>
              {test.myStatus === 'in_progress' ? 'Resume' : 'Start test'}
            </Button>
          )}
        </Stack>
      )}
    </StateBoundary>
  );
}

function AttemptPage({ testId }) {
  const queryClient = useQueryClient();
  const [attempt, setAttempt] = useState(
    () => queryClient.getQueryData(keys.activeAttempt(testId)) ?? null,
  );
  // Used once: coming back later shows the start panel again.
  useEffect(() => {
    queryClient.removeQueries({ queryKey: keys.activeAttempt(testId) });
  }, [queryClient, testId, attempt]);

  return attempt ? (
    <Running attempt={attempt} />
  ) : (
    <StartPanel testId={testId} onStarted={setAttempt} />
  );
}

export function Component() {
  const { testId } = useParams();
  return <AttemptPage key={testId} testId={testId} />;
}
