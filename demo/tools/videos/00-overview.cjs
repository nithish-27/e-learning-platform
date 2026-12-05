const { accounts, chapters, relatedTop } = require('./common.cjs');

module.exports = {
  id: '00-overview',
  folder: '00-application-overview',
  title: 'Application overview',
  persona: 'Both (administrator and student)',
  summary:
    'A short tour of the E-Learning Platform: what it is for, its two roles, the main screens of each role, and how it is built. It introduces the videos that follow.',
  purpose:
    'Gives a first-time viewer the context for the module videos: who uses the platform, what each role can do, and where each feature lives in the application.',
  features: [
    'Administrator dashboard with totals and recent activity',
    'Course list and test list of the administrator',
    'Student dashboard with progress and latest results',
    'Course catalogue, available tests and attempt history of the student',
    'Role-based navigation: each role sees only its own menu',
  ],
  technical: [
    'React 19 single-page application (Vite, Tailwind CSS with daisyUI, TanStack Query, React Router) in `application/client`.',
    'Express 5 REST API under `/api/v1` in `application/server`, with Mongoose models on MongoDB.',
    'Zod schemas shared by the browser and the server in `packages/shared`.',
    'Authentication with a 15-minute JWT access token kept in memory and a rotating refresh token in an HttpOnly cookie.',
  ],
  endpoints: [
    ['POST /api/v1/auth/login', 'Signs in the administrator and the student'],
    ['GET /api/v1/admin/stats', 'Administrator dashboard'],
    ['GET /api/v1/admin/courses', 'Course list'],
    ['GET /api/v1/admin/tests', 'Test list'],
    ['GET /api/v1/me/dashboard', 'Student dashboard'],
    ['GET /api/v1/courses', 'Course catalogue'],
    ['GET /api/v1/me/tests', 'Available tests'],
    ['GET /api/v1/me/attempts', 'Attempt history'],
  ],
  data: [
    'Demo administrator `admin@demo.example.test` (password from the environment, shown as dots).',
    'Demo student Asha Rao (`asha.rao@example.test`), seeded with one enrollment and one submitted test.',
    'Seeded courses: JavaScript Basics, Web Accessibility, Node.js APIs.',
  ],
  requires: ['Demo data seeded; no other changes yet'],
  related: relatedTop(['readme', 'architecture', 'api']),
  setup: async (r) => r.goto('/login'),
  sections: chapters({
    kicker: 'Application overview',
    title: 'Welcome to the E-Learning Platform',
    intro: [
      'Welcome to the E-Learning Platform. This overview introduces the application, its two user roles, and the demo videos that follow.',
    ],
    purpose: {
      title: 'Courses, tests and progress in one place',
      bullets: [
        'Administrators publish courses and timed tests',
        'Students enroll, take tests and follow their results',
        'One web application with role-based access',
      ],
      say: [
        'The platform lets an organisation publish courses with short multiple choice tests, and lets students learn and check their progress.',
        'Everything runs in one web application, and each user sees only the screens for their role.',
      ],
    },
    functionality: {
      title: 'Seven modules, two roles',
      bullets: [
        'Authentication for both roles',
        'Administrator: course management, test management, dashboard',
        'Student: course browsing and enrollment, test taking, results and history',
      ],
      say: [
        'There are seven functional modules. Administrators manage courses, tests, and a dashboard.',
        'Students browse and enroll in courses, take timed tests, and review their results and history. Both roles share the same secure authentication.',
      ],
    },
    demo: {
      about: 'Tour of the administrator screens, then the student screens',
      steps: [
        {
          shows: 'Login page; the administrator signs in with the demo account',
          say: "Let's start as the administrator. The demo uses a dedicated demo account and safe sample data.",
          do: async (r) => {
            const a = accounts.admin();
            await r.login(a.email, a.password);
          },
        },
        {
          shows: 'Administrator dashboard: totals, recent enrollments and recent submissions',
          say: 'The administrator lands on the dashboard: totals for students, courses, tests and attempts, with the latest enrollments and submissions.',
          do: async (r) => {
            await r.hover(r.page.getByText('Students', { exact: true }).first());
            await r.hover(r.page.getByText('Attempts', { exact: true }).first());
            await r.hover(r.page.getByRole('heading', { name: 'Recent submissions' }));
          },
        },
        {
          shows: 'Courses page: thumbnail, title, status switch, enrolled count, actions',
          say: 'The Courses page lists every course with its image, its status, and the number of enrolled students.',
          do: async (r) => {
            await r.click(r.page.getByRole('link', { name: 'Courses', exact: true }));
            await r.page.waitForURL('**/admin/courses');
            await r.hover(r.page.getByText('Enrolled', { exact: true }));
          },
        },
        {
          shows: 'Tests page: course, questions, duration and status of each test',
          say: 'The Tests page lists the tests of every course, with their questions, duration and status.',
          do: async (r) => {
            await r.click(r.page.getByRole('link', { name: 'Tests', exact: true }));
            await r.page.waitForURL('**/admin/tests');
            await r.hover(r.page.getByText('Duration', { exact: true }));
          },
        },
        {
          shows: 'Logout, then the demo student Asha Rao signs in',
          say: 'Now the student view. After logging out, Asha Rao, a demo student, signs in.',
          do: async (r) => {
            await r.logout();
            const s = accounts.asha();
            await r.login(s.email, s.password);
          },
        },
        {
          shows:
            'Student dashboard: enrolled courses, completed tests, course progress, latest results',
          say: 'Her dashboard shows her enrolled courses, her completed tests, the progress in each course, and her latest results.',
          do: async (r) => {
            await r.hover(r.page.getByText('Course progress'));
            await r.hover(r.page.getByText('Latest results'));
          },
        },
        {
          shows: 'Course catalogue with the enabled courses',
          say: 'The catalogue shows every course that is open for enrollment.',
          do: async (r) => {
            await r.click(r.page.getByRole('link', { name: 'Courses', exact: true }));
            await r.page.waitForURL('**/student/courses');
          },
        },
        {
          shows: 'Tests page, then History page',
          say: 'Tests lists the tests she can take, and History keeps every test she has submitted.',
          do: async (r) => {
            await r.click(r.page.getByRole('link', { name: 'Tests', exact: true }));
            await r.page.waitForURL('**/student/tests');
            await r.sleep(1200);
            await r.click(r.page.getByRole('link', { name: 'History', exact: true }));
            await r.page.waitForURL('**/student/history');
          },
        },
      ],
    },
    technical: {
      about: 'Architecture of the web app, API and database',
      cards: [
        {
          card: {
            title: 'How it is built',
            rows: [
              [
                'React 19 + Tailwind',
                'Single-page web app, routes by role, server state with TanStack Query',
              ],
              ['Express 5 + Zod', 'REST API under /api/v1; every request validated'],
              ['MongoDB + Mongoose', 'Users, courses, tests, enrollments and attempts'],
              ['JWT + refresh cookie', '15-minute access token; rotating HttpOnly refresh token'],
              ['Vitest + Playwright', 'Unit, integration, API and end-to-end tests'],
            ],
          },
          say: [
            'Under the hood, a React single-page application talks to an Express REST API, which stores its data in MongoDB.',
            'Requests are validated with Zod schemas shared by the browser and the server, and sessions use a short-lived access token with a rotating refresh cookie.',
          ],
        },
      ],
    },
    conclusion: {
      bullets: [
        'Administrator videos: authentication, courses, tests, dashboard',
        'Student videos: authentication, enrollment, test taking, results',
        'End-to-end workflow and technical demonstration',
      ],
      say: [
        'The next videos show each module in detail: first the administrator, then the student, then a complete end-to-end workflow, and finally a technical demonstration.',
      ],
      next: 'Administrator authentication',
    },
  }),
};
