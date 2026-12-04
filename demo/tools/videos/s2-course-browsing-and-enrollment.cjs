const { accounts, chapters, related } = require('./common.cjs');

const COURSE = 'Python for Beginners';

module.exports = {
  id: 's2-course-browsing-and-enrollment',
  folder: '02-student-persona/02-course-browsing-and-enrollment',
  title: 'Course browsing and enrollment',
  persona: 'Student',
  summary: `Priya Shah browses the course catalogue, opens "${COURSE}", enrolls, and sees the course in My courses and on her dashboard.`,
  purpose:
    'Students choose what to learn. This video shows how a student finds a course and joins it.',
  features: [
    'Catalogue of every enabled course, with image and description',
    'Course detail page with an Enroll button',
    'One-click enrollment with confirmation',
    'My courses with progress per course',
    'Dashboard counters updated after enrolling',
  ],
  technical: [
    'The catalogue endpoint returns enabled courses only, page by page; disabled and deleted courses are hidden.',
    'Enrolling twice answers 409 `ALREADY_ENROLLED`; a unique index on `enrollments (studentId, courseId)` guarantees one enrollment per student and course.',
    "Progress is computed from the student's submitted attempts: completed tests out of the active tests of the course.",
    'Only students may enroll; an administrator token gets 403 Forbidden.',
    'After enrolling, the web app invalidates the cached catalogue, My courses, tests and dashboard queries so every page shows the new state.',
  ],
  endpoints: [
    ['GET /api/v1/courses', 'Catalogue of enabled courses'],
    ['GET /api/v1/courses/:id', 'Course detail, with whether the student is enrolled'],
    ['POST /api/v1/courses/:id/enrollments', 'Enrolls the student'],
    ['GET /api/v1/me/courses', 'My courses with progress'],
    ['GET /api/v1/me/dashboard', 'Student dashboard'],
  ],
  data: [
    `Demo student Priya Shah (registered in the previous video).`,
    `Course "${COURSE}" with its test "Python basics" (created in the administrator videos).`,
  ],
  requires: [
    'Student video 01 recorded: Priya Shah exists and is not enrolled anywhere',
    `"${COURSE}" enabled with an active test`,
  ],
  related: related(['api', 'schema']),
  setup: async (r) => {
    const s = accounts.priya();
    await r.login(s.email, s.password);
  },
  sections: chapters({
    kicker: 'Student persona · Module 2',
    title: 'Course browsing and enrollment',
    intro: ['This video shows how a student finds a course in the catalogue and enrolls in it.'],
    purpose: {
      title: 'Students choose what to learn',
      bullets: [
        'Every enabled course is open for enrollment',
        'Enrolling unlocks the course tests',
        'Progress is tracked per course',
      ],
      say: [
        'Students decide which courses to take. Enrolling in a course unlocks its tests, and the platform tracks progress in each course.',
      ],
    },
    functionality: {
      bullets: [
        'Browse the catalogue',
        'Open the course details',
        'Enroll with one click',
        'Follow progress in My courses and on the dashboard',
      ],
      say: [
        'The student browses the catalogue, opens a course to read about it, enrolls with one click, and follows the course in My courses and on the dashboard.',
      ],
    },
    demo: {
      about: `Priya browses the catalogue and enrolls in "${COURSE}"`,
      steps: [
        {
          shows: 'Student dashboard, empty: "Start by browsing courses."',
          say: 'Priya is signed in. Her dashboard is still empty, and invites her to start by browsing courses.',
          do: async (r) => r.hover(r.page.getByText('Start by browsing courses.')),
        },
        {
          shows: 'Courses: the catalogue with the four enabled courses',
          say: `She opens Courses, the catalogue of every enabled course, including the new ${COURSE}.`,
          do: async (r) => {
            await r.click(r.page.getByRole('link', { name: 'Courses', exact: true }));
            await r.page.waitForURL('**/student/courses');
            await r.page.waitForLoadState('networkidle');
            await r.hover(r.page.getByText(COURSE).first());
          },
        },
        {
          shows: `Course detail of "${COURSE}": image, description, Enroll button`,
          say: 'Each course opens a detail page with its image, the full description, and an Enroll button.',
          do: async (r) => {
            await r.click(r.page.getByText(COURSE).first());
            await r.page.waitForURL(/\/student\/courses\/[0-9a-f]{24}$/);
            await r.page.waitForLoadState('networkidle');
            await r.hover(r.page.getByRole('button', { name: 'Enroll' }));
          },
        },
        {
          shows: 'Enroll; confirmation "Enrolled."',
          say: 'Enroll adds the course to her list straight away.',
          do: async (r) => {
            await r.click(r.page.getByRole('button', { name: 'Enroll' }));
            await r.page.getByText('Enrolled.').first().waitFor();
          },
        },
        {
          shows: 'My courses: the course with its progress, no tests completed yet',
          say: 'My courses shows her courses with their progress. She has not completed a test yet.',
          do: async (r) => {
            await r.click(r.page.getByRole('link', { name: 'My courses', exact: true }));
            await r.page.waitForURL('**/student/my-courses');
            await r.page.waitForLoadState('networkidle');
            await r.hover(r.page.getByText(COURSE).first());
          },
        },
        {
          shows: 'Dashboard: one enrolled course and its progress bar',
          say: 'Her dashboard now counts one enrolled course, with a progress bar for it.',
          do: async (r) => {
            await r.click(r.page.getByRole('link', { name: 'Dashboard', exact: true }));
            await r.page.waitForURL('**/student');
            await r.page.waitForLoadState('networkidle');
            await r.hover(r.page.getByText('Course progress'));
          },
        },
      ],
    },
    technical: {
      about: 'Catalogue, enrollment and progress endpoints',
      cards: [
        {
          card: {
            title: 'Enrollment endpoints',
            rows: [
              ['GET /courses', 'Enabled courses only, page by page'],
              ['GET /courses/:id', 'Details, and whether the student is enrolled'],
              ['POST /courses/:id/enrollments', 'Enroll; a second request answers 409'],
              ['GET /me/courses', 'My courses with progress'],
              ['GET /me/dashboard', 'Counters, progress and latest results'],
            ],
            footer: 'All paths are under /api/v1 and need a student token',
          },
          say: [
            'The catalogue endpoint returns enabled courses only, page by page. Enrolling twice is refused with a conflict, and a unique index in MongoDB guarantees one enrollment per student and course.',
          ],
        },
        {
          card: {
            title: 'Progress',
            bullets: [
              'Completed tests out of the active tests in the course',
              'Computed from submitted attempts',
              'Cached pages refresh after each enrollment and submission',
            ],
          },
          say: [
            'Progress is computed from her submitted attempts: completed tests out of the active tests in each course. After she enrolls, the app refreshes every page that shows her courses.',
          ],
        },
      ],
    },
    conclusion: {
      bullets: [
        'Catalogue of enabled courses',
        `Enrolled in "${COURSE}"`,
        'Progress in My courses and on the dashboard',
      ],
      say: [
        'Priya is enrolled and the course test is now open to her. In the next video she takes it.',
      ],
      next: 'Test taking',
    },
  }),
};
