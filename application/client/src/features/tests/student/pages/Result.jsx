// SCR-S07. Correct answers arrive only for finished attempts.
import { Button } from '../../../../components/ui/Button.jsx';
import { Alert } from '../../../../components/ui/feedback.jsx';
import { ScoreRing } from '../components/ScoreRing.jsx';
import { useQuery } from '@tanstack/react-query';
import { Navigate, useParams } from 'react-router';
import { PageHeader } from '../../../../components/PageHeader.jsx';
import { QuestionCard } from '../../../../components/QuestionCard.jsx';
import { StateBoundary } from '../../../../components/StateBoundary.jsx';
import { StatusBadge } from '../../../../components/StatusBadge.jsx';
import { formatDateTime, formatPercent } from '../../../../lib/format.js';
import { keys } from '../../../../lib/queryKeys.js';
import * as api from '../api.js';

export function Component() {
  const { attemptId } = useParams();
  const query = useQuery({
    queryKey: keys.attempt(attemptId),
    queryFn: ({ signal }) => api.getResult(attemptId, signal),
  });
  const result = query.data?.data;

  // Still running: no review, go to the attempt screen (E-11).
  if (result?.status === 'in_progress') {
    return <Navigate to={`/student/tests/${result.testId}/attempt`} replace />;
  }

  return (
    <StateBoundary {...query} onRetry={query.refetch}>
      {result && (
        <div className="flex max-w-3xl flex-col gap-4">
          <PageHeader title={result.testTitle} />
          {result.status === 'expired' && (
            <Alert tone="warning">Time expired before the answers were submitted. Score 0.</Alert>
          )}
          <div className="surface flex flex-wrap items-center gap-6 p-6">
            <ScoreRing score={result.score} total={result.totalQuestions} />
            <div className="min-w-0 flex-1">
              <h2 className="text-4xl font-bold tracking-[-0.03em] tabular-nums">
                {result.score} / {result.totalQuestions}
              </h2>
              <p className="text-xl">{formatPercent(result.score, result.totalQuestions)}</p>
              <p className="text-muted mt-2 text-sm">
                {result.courseTitle}. Finished {formatDateTime(result.finishedAt)}.
              </p>
            </div>
            <div className="self-start">
              <StatusBadge status={result.status} />
            </div>
          </div>
          {result.questions.map((question, index) => (
            <QuestionCard key={question.id} mode="review" number={index + 1} question={question} />
          ))}
          <div className="flex gap-2">
            <Button to="/student/tests">Back to tests</Button>
            <Button variant="secondary" to="/student/history">
              History
            </Button>
          </div>
        </div>
      )}
    </StateBoundary>
  );
}
