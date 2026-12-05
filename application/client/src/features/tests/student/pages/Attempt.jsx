// SCR-S06. Selections live in page state only; correct answers are never present here.
import { ERROR_CODES, LIMITS } from '@elearn/shared';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useEffect, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router';
import { closeAllDialogs, confirmDialog } from '../../../../components/dialogStore.js';
import { PageHeader } from '../../../../components/PageHeader.jsx';
import { QuestionCard } from '../../../../components/QuestionCard.jsx';
import { StateBoundary } from '../../../../components/StateBoundary.jsx';
import { Button } from '../../../../components/ui/Button.jsx';
import { Alert } from '../../../../components/ui/feedback.jsx';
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
    closeAllDialogs();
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
    closeAllDialogs();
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
    <div className="flex flex-col gap-4">
      <header className="surface shadow-raised sticky top-2 z-30 overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-3 p-3 sm:px-5">
          <div className="min-w-0 flex-1">
            <h1 className="line-clamp-2 text-base font-bold tracking-tight [overflow-wrap:anywhere]">
              {attempt.title}
            </h1>
            <p className="text-muted text-sm tabular-nums">
              Answered {answered} of {questions.length}
            </p>
          </div>
          <div className="flex items-center gap-3">
            <CountdownTimer seconds={seconds} />
            {submitButton}
          </div>
        </div>
        <div className="bg-base-300 h-1" aria-hidden>
          <div
            className="bg-primary h-full transition-[width] duration-300 ease-out"
            style={{ width: `${(answered / questions.length) * 100}%` }}
          />
        </div>
      </header>
      {unsent && (
        <Alert title="Not submitted yet" role="alert">
          <p className="mb-3">{errorMessage(submit.error)} Your answers are kept.</p>
          <Button variant="secondary" size="sm" onClick={send}>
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
      <div className="flex justify-end">{submitButton}</div>
    </div>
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
        <Button to="/student/courses">Browse courses</Button>
      </>
    );
  }
  return (
    <StateBoundary {...query} onRetry={query.refetch}>
      {test && (
        <div className="surface flex max-w-xl flex-col items-start gap-3 p-6">
          <PageHeader title={test.title} back={back} />
          <p className="-mt-3 font-semibold">{test.courseTitle}</p>
          <p className="text-muted">
            {plural(test.durationMinutes, 'minute')}, {plural(test.questionCount, 'question')}. This
            test can be taken once.
          </p>
          {finished ? (
            <>
              <p>You have already completed this test.</p>
              <Button to={`/student/results/${test.attemptId}`}>View result</Button>
            </>
          ) : (
            <Button onClick={() => start.mutate(testId)} loading={start.isPending}>
              {test.myStatus === 'in_progress' ? 'Resume' : 'Start test'}
            </Button>
          )}
        </div>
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
