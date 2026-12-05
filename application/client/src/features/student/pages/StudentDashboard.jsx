// SCR-S01.
import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router';
import { DataTable } from '../../../components/DataTable.jsx';
import { PageHeader } from '../../../components/PageHeader.jsx';
import { ProgressBar } from '../../../components/ProgressBar.jsx';
import { StatCard } from '../../../components/StatCard.jsx';
import { StateBoundary } from '../../../components/StateBoundary.jsx';
import { StatusBadge } from '../../../components/StatusBadge.jsx';
import { SectionCard, SummaryPanel } from '../../../components/Summary.jsx';
import { Button } from '../../../components/ui/Button.jsx';
import { Reveal } from '../../../components/ui/motion.jsx';
import { useAuth } from '../../../hooks/useAuth.js';
import { formatDate, formatPercent } from '../../../lib/format.js';
import { keys } from '../../../lib/queryKeys.js';
import * as api from '../api.js';
import { progressSegments } from '../progressSegments.js';

function Overview({ data }) {
  const sum = (field) => data.courses.reduce((n, c) => n + (c.progress?.[field] ?? 0), 0);
  const total = sum('total');
  const done = sum('completed');
  return (
    <>
      {data.courses.length > 0 && (
        <SummaryPanel
          title="courses by progress"
          note="Based on the tests of each enrolled course."
          segments={progressSegments(data.courses)}
        />
      )}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Enrolled courses" value={data.enrolledCount} caption="Your courses" />
        <StatCard label="Completed tests" value={data.completedTests} caption="Results on record" />
        <StatCard
          label="Remaining tests"
          value={total - done}
          caption="In your courses"
          tone={total > done ? 'warning' : 'success'}
        />
        <StatCard
          label="Overall progress"
          value={formatPercent(done, total)}
          caption="Of all course tests"
        />
      </div>
    </>
  );
}

const resultColumns = [
  {
    key: 'testTitle',
    label: 'Test',
    render: (r) => (
      <Link to={`/student/results/${r.attemptId}`} className="link link-primary font-semibold">
        {r.testTitle}
      </Link>
    ),
  },
  { key: 'courseTitle', label: 'Course' },
  { key: 'score', label: 'Score', render: (r) => `${r.score} / ${r.totalQuestions}` },
  { key: 'date', label: 'Date', render: (r) => formatDate(r.finishedAt) },
];

export function Component() {
  const { user } = useAuth();
  const query = useQuery({
    queryKey: keys.studentDashboard,
    queryFn: ({ signal }) => api.getDashboard(signal),
  });
  const data = query.data?.data;

  return (
    <>
      <PageHeader
        title={`Hello, ${user.name}`}
        description="How your courses stand and what you scored lately."
      >
        <Button to="/student/courses">Browse courses</Button>
        <Button variant="secondary" to="/student/tests">
          View tests
        </Button>
      </PageHeader>
      <StateBoundary
        {...query}
        // A new student has nothing to summarise.
        isEmpty={data && !data.enrolledCount && !data.completedTests}
        onRetry={query.refetch}
        emptyMessage="Start by browsing courses."
        emptyAction={<Button to="/student/courses">Browse courses</Button>}
      >
        {data && (
          <div className="flex flex-col gap-4">
            <Overview data={data} />
            <SectionCard title="Course progress" className="grid gap-4 p-5 lg:grid-cols-2">
              {data.courses.map((course, i) => (
                <Reveal
                  key={course.id}
                  order={i}
                  className="border-base-300 rounded-box flex flex-col gap-2 border p-4"
                >
                  <div className="flex items-start justify-between gap-2">
                    <Link
                      to={`/student/courses/${course.id}`}
                      className="hover:text-primary min-w-0 font-semibold [overflow-wrap:anywhere]"
                    >
                      {course.title}
                    </Link>
                    {!course.available && <StatusBadge status="unavailable" />}
                  </div>
                  <ProgressBar progress={course.progress} label={course.title} />
                </Reveal>
              ))}
            </SectionCard>
            {data.latestResults.length === 0 ? (
              <SectionCard title="Latest results">
                <p className="text-muted p-6 text-sm">No results yet.</p>
              </SectionCard>
            ) : (
              <DataTable
                stack
                title="Latest results"
                label="Latest results"
                rowKey="attemptId"
                rows={data.latestResults}
                columns={resultColumns}
              />
            )}
          </div>
        )}
      </StateBoundary>
    </>
  );
}
