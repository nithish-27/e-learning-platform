const { accounts, chapters, related } = require('./common.cjs');

module.exports = {
  id: 'a4-admin-dashboard',
  folder: '01-admin-persona/04-admin-dashboard',
  title: 'Admin dashboard',
  persona: 'Administrator',
  summary:
    'The administrator reads the dashboard after the student activity of the earlier videos: the four totals, the recent enrollments and the recent submissions. They then check the enrolled students of a course and filter the test list by course.',
  purpose:
    'The dashboard tells the administrator at a glance how the platform is used, and where to look next.',
  features: [
    'Totals: students, courses, tests and attempts',
    'Recent enrollments: student, course and date',
    'Recent submissions: student, test, score and date',
    'Enrolled students of a course, from the course page',
    'Test list filtered by course',
  ],
  technical: [
    'The dashboard is one request, `GET /api/v1/admin/stats`, that returns the totals and both recent lists.',
    'The recent lists carry names and titles only: no email addresses, answers or internal data.',
    'Deleted courses and tests are not counted.',
    'Only administrators may call it; a student token gets 403 Forbidden.',
  ],
  endpoints: [
    ['GET /api/v1/admin/stats', 'Totals, recent enrollments and recent submissions'],
    ['GET /api/v1/admin/courses/:id/students', 'Enrolled students of a course'],
    ['GET /api/v1/admin/tests?courseId=', 'Tests of one course'],
  ],
  data: [
    'Activity created in the earlier videos: Priya Shah and Maya Patel enrolled and submitted tests, in addition to the seeded students Asha Rao and Daniel Kim.',
  ],
  requires: ['End-to-end video recorded, so the recent lists show the new students'],
  related: related(['api', 'schema']),
  setup: async (r) => {
    const a = accounts.admin();
    await r.login(a.email, a.password);
  },
  sections: chapters({
    kicker: 'Administrator persona · Module 4',
    title: 'Admin dashboard',
    intro: [
      'This video shows the administrator dashboard: how the platform is being used, at a glance.',
    ],
    purpose: {
      title: 'See how the platform is used',
      bullets: [
        'How many students, courses, tests and attempts',
        'Who joined which course',
        'Who submitted which test, with what score',
      ],
      say: [
        'Administrators need to know how the platform is used: how much content there is, who is joining courses, and how students are doing in their tests.',
      ],
    },
    functionality: {
      bullets: [
        'Four totals',
        'Recent enrollments',
        'Recent submissions with scores',
        'Enrolled students per course',
        'Tests filtered by course',
      ],
      say: [
        'The dashboard shows four totals, the most recent enrollments, and the most recent submissions with their scores. Course pages and the test list add the details.',
      ],
    },
    demo: {
      about: 'Dashboard after the student activity, then course roster and test filter',
      steps: [
        {
          shows: 'Dashboard totals: students, courses, tests, attempts',
          say: 'The dashboard opens with four totals: students, courses, tests and attempts. They include everything created in the earlier videos.',
          do: async (r) => {
            for (const label of ['Students', 'Courses', 'Tests', 'Attempts']) {
              await r.hover(r.page.getByText(label, { exact: true }).last());
              await r.sleep(300);
            }
          },
        },
        {
          shows: 'Recent enrollments: Maya Patel and Priya Shah at the top',
          say: 'Recent enrollments lists the latest students to join a course, with Maya Patel and Priya Shah at the top.',
          do: async (r) =>
            r.hover(
              r.page
                .getByRole('table', { name: 'Recent enrollments' })
                .getByText('Maya Patel')
                .first(),
            ),
        },
        {
          shows: 'Recent submissions: test, score and date for each student',
          say: 'Recent submissions shows the latest results: who took which test, and the score.',
          do: async (r) => {
            await r.scroll(400);
            await r.hover(
              r.page
                .getByRole('table', { name: 'Recent submissions' })
                .getByText('Charts quiz')
                .first(),
            );
          },
        },
        {
          shows: 'Python for Beginners course page: enrolled students',
          say: 'For the details of one course, its page lists the enrolled students and when they joined.',
          do: async (r) => {
            await r.click(r.page.getByRole('link', { name: 'Courses', exact: true }));
            await r.page.waitForURL('**/admin/courses');
            await r.click(r.page.getByRole('link', { name: 'Python for Beginners' }));
            await r.page.waitForLoadState('networkidle');
            await r.scroll(400);
            await r.hover(r.page.getByText(/Enrolled students/));
          },
        },
        {
          shows: 'Tests page filtered by JavaScript Basics',
          say: 'And the test list can be filtered by course, to check the tests of one course.',
          do: async (r) => {
            await r.click(r.page.getByRole('link', { name: 'Tests', exact: true }));
            await r.page.waitForURL('**/admin/tests**');
            await r.page.waitForLoadState('networkidle');
            await r.select(r.page.getByLabel('Course'), 'JavaScript Basics');
            await r.page.waitForLoadState('networkidle');
            await r.hover(r.page.getByText('Functions quiz'));
          },
        },
      ],
    },
    technical: {
      about: 'One request for the whole dashboard; privacy of the recent lists',
      cards: [
        {
          card: {
            title: 'Dashboard data',
            rows: [
              ['GET /admin/stats', 'Totals and both recent lists in one request'],
              ['GET /admin/courses/:id/students', 'Enrolled students of a course'],
              ['GET /admin/tests?courseId=', 'Tests of one course'],
            ],
            footer: 'All paths are under /api/v1 and need an administrator token',
          },
          say: [
            'The whole dashboard comes from one request. The totals are counted in MongoDB, and deleted courses and tests are left out.',
          ],
        },
        {
          card: {
            title: 'Only what is needed',
            bullets: [
              'Recent lists show names and titles only',
              'No email addresses or answers on the dashboard',
              'Administrators only',
            ],
          },
          say: [
            'The recent lists carry names and titles only, never email addresses or answers, and only administrators can read them.',
          ],
        },
      ],
    },
    conclusion: {
      bullets: [
        'Totals at a glance',
        'Recent enrollments and submissions',
        'Course rosters and test filters for details',
      ],
      say: [
        'That completes the administrator tools. The last video is a technical demonstration of the API and the tests behind the platform.',
      ],
      next: 'Technical demonstration',
    },
  }),
};
