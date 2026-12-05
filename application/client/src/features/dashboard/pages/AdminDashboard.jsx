// SCR-A01. Recent rows are not links: the admin has no student or attempt page (IX-34).
import { COURSE_STATUS } from '@elearn/shared';
import { useQuery } from '@tanstack/react-query';
import { DataTable } from '../../../components/DataTable.jsx';
import { PageHeader } from '../../../components/PageHeader.jsx';
import { StatCard } from '../../../components/StatCard.jsx';
import { StateBoundary } from '../../../components/StateBoundary.jsx';
import { SectionCard, SummaryPanel } from '../../../components/Summary.jsx';
import { Button } from '../../../components/ui/Button.jsx';
import { useAllRows } from '../../../hooks/useAllRows.js';
import { formatDate } from '../../../lib/format.js';
import { keys } from '../../../lib/queryKeys.js';
import { listCourses } from '../../courses/api.js';
import * as api from '../api.js';

const newCourse = (
  <Button to="/admin/courses/new" className="w-fit">
    New course
  </Button>
);

const seeAll = (to, label) => (
  <Button size="sm" variant="secondary" to={to}>
    {label}
  </Button>
);

function Recent({ title, action, columns, rows, rowKey }) {
  if (rows.length === 0) {
    return (
      <SectionCard title={title} action={action}>
        <p className="text-muted p-6 text-sm">No activity yet.</p>
      </SectionCard>
    );
  }
  return (
    <DataTable
      title={title}
      action={action}
      label={title}
      columns={columns}
      rows={rows}
      rowKey={rowKey}
    />
  );
}

export function Component() {
  const query = useQuery({
    queryKey: keys.adminStats,
    queryFn: ({ signal }) => api.getStats(signal),
  });
  const stats = query.data?.data;
  const courses = useAllRows(keys.adminCourses, listCourses);
  const enabled = courses?.filter((c) => c.status === COURSE_STATUS.ENABLED).length;

  return (
    <>
      <PageHeader title="Dashboard" description="Where courses, tests and students stand today." />
      <StateBoundary {...query} onRetry={query.refetch}>
        {stats && (
          <div className="flex flex-col gap-4">
            {courses && (
              <SummaryPanel
                title="active courses"
                note="Enabled and disabled. Deleted courses are not counted."
                segments={[
                  { label: 'Enabled', value: enabled, tone: 'success' },
                  { label: 'Disabled', value: courses.length - enabled, tone: 'neutral' },
                ]}
              />
            )}
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              <StatCard
                label="Students"
                value={stats.totals.students}
                caption="Registered accounts"
              />
              <StatCard label="Courses" value={stats.totals.courses} caption="Not deleted" />
              <StatCard label="Tests" value={stats.totals.tests} caption="Not deleted" />
              <StatCard label="Attempts" value={stats.totals.attempts} caption="All time" />
            </div>
            {!stats.recentEnrollments.length && !stats.recentSubmissions.length && newCourse}
            <Recent
              title="Recent enrollments"
              action={seeAll('/admin/courses', 'See courses')}
              rows={stats.recentEnrollments}
              rowKey={(r) => `${r.studentName}-${r.courseTitle}-${r.enrolledAt}`}
              columns={[
                { key: 'studentName', label: 'Student' },
                { key: 'courseTitle', label: 'Course' },
                { key: 'enrolledAt', label: 'Date', render: (r) => formatDate(r.enrolledAt) },
              ]}
            />
            <Recent
              title="Recent submissions"
              action={seeAll('/admin/tests', 'See tests')}
              rows={stats.recentSubmissions}
              rowKey={(r) => `${r.studentName}-${r.testTitle}-${r.submittedAt}`}
              columns={[
                { key: 'studentName', label: 'Student' },
                { key: 'testTitle', label: 'Test' },
                { key: 'score', label: 'Score', render: (r) => `${r.score} / ${r.totalQuestions}` },
                { key: 'submittedAt', label: 'Date', render: (r) => formatDate(r.submittedAt) },
              ]}
            />
          </div>
        )}
      </StateBoundary>
    </>
  );
}
