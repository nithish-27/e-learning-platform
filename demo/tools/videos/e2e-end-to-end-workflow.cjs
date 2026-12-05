const { accounts, chapters, relatedTop, thumbnailFile } = require('./common.cjs');

const COURSE = 'Data Visualization';
const TEST = 'Charts quiz';
const QUESTIONS = [
  ['Which chart shows change over time best?', ['Line chart', 'Pie chart'], 0],
  ['Which chart compares parts of one whole?', ['Scatter plot', 'Pie chart'], 1],
];
let thumb;

module.exports = {
  id: 'e2e-end-to-end-workflow',
  folder: '03-end-to-end-workflow',
  title: 'End-to-end workflow',
  persona: 'Administrator, then student',
  summary: `One continuous run through the whole platform: the administrator creates the course "${COURSE}", creates and activates the test "${TEST}"; a new student, Maya Patel, registers, enrolls, takes and submits the test, and views her result.`,
  purpose:
    'Shows that the modules work together: content created by the administrator reaches a new student, and her result comes back, with no setup in between.',
  features: [
    'Administrator: create an enabled course with a thumbnail',
    'Administrator: create a test, add two questions, save and activate',
    'Student: register and log in',
    'Student: enroll from the catalogue',
    'Student: take and submit the timed test',
    'Student: view the result and the history',
  ],
  technical: [
    'Every step goes through the real API and MongoDB; nothing is mocked.',
    'The course is created enabled, so it appears in the catalogue at once; the test only appears to the student after it is activated and she has enrolled.',
    'The same journey runs as an automated Playwright test in `e2e/journeys.spec.js`.',
  ],
  endpoints: [
    ['POST /api/v1/auth/login', 'Administrator and student log in'],
    ['POST /api/v1/admin/courses', 'Creates the course'],
    ['PUT /api/v1/admin/courses/:id/thumbnail', 'Uploads the thumbnail'],
    ['POST /api/v1/admin/tests', 'Creates the test'],
    ['PUT /api/v1/admin/tests/:id/questions', 'Saves the questions'],
    ['PATCH /api/v1/admin/tests/:id', 'Activates the test'],
    ['POST /api/v1/auth/register', 'Registers the student'],
    ['POST /api/v1/courses/:id/enrollments', 'Enrolls the student'],
    ['POST /api/v1/tests/:id/attempts', 'Starts the attempt'],
    ['POST /api/v1/attempts/:id/submit', 'Submits and scores the answers'],
    ['GET /api/v1/me/attempts/:id', 'Shows the result'],
  ],
  data: [
    'Demo administrator `admin@demo.example.test`.',
    `New course "${COURSE}" and test "${TEST}" (5 minutes, two questions), created during the recording.`,
    'New demo student Maya Patel, `maya.patel@example.test`, registered during the recording. Passwords come from the environment and appear only as dots.',
  ],
  requires: [
    'Student videos recorded',
    `No course "${COURSE}" and no account for maya.patel@example.test yet`,
    'Signed out',
  ],
  related: relatedTop(['readme', 'api', 'testing']),
  setup: async (r) => {
    thumb = await thumbnailFile('data-visualization', COURSE, '#e8590c', '#ff922b');
    await r.goto('/login');
  },
  sections: chapters({
    kicker: 'End-to-end workflow',
    title: 'From a new course to a student result',
    intro: [
      'This video runs the whole platform in one go: the administrator publishes a new course and test, and a brand new student takes it and sees her result.',
    ],
    purpose: {
      title: 'All modules working together',
      bullets: [
        'Content created by the administrator',
        'reaches a new student',
        'and her result comes back',
      ],
      say: [
        'The module videos show each feature on its own. This one shows them working together, without any preparation in between.',
      ],
    },
    functionality: {
      title: 'The workflow',
      bullets: [
        'Administrator creates a course',
        'Administrator creates and activates a test',
        'Student registers and logs in',
        'Student enrolls in the course',
        'Student takes and submits the test',
        'Student views the result',
      ],
      say: [
        'The administrator creates a course, then creates and activates a test. A new student registers, enrolls, takes and submits the test, and views her result.',
      ],
    },
    demo: {
      about: 'The complete workflow, administrator then student',
      steps: [
        {
          shows: 'Administrator logs in',
          say: 'The administrator signs in.',
          do: async (r) => {
            const a = accounts.admin();
            await r.login(a.email, a.password);
          },
        },
        {
          shows: `New course "${COURSE}": title, description, status Enabled, thumbnail`,
          say: `Step one: a new course, ${COURSE}. This time it is enabled straight away, with a thumbnail.`,
          do: async (r) => {
            await r.click(
              r.page
                .getByRole('navigation', { name: 'Main' })
                .getByRole('link', { name: 'Courses', exact: true }),
            );
            await r.click(r.page.getByRole('link', { name: 'New course' }).first());
            await r.page.waitForURL('**/admin/courses/new');
            await r.type(r.page.getByLabel('Title'), COURSE, 35);
            await r.type(
              r.page.getByLabel('Description'),
              'Choose the right chart and present data clearly.',
              15,
            );
            await r.select(r.page.getByLabel('Status'), 'Enabled');
            await r.page.locator('input[type=file]').setInputFiles(thumb);
            await r.sleep(400);
          },
        },
        {
          shows: 'Save; the course page opens',
          say: 'Save creates the course.',
          do: async (r) => {
            await r.click(r.page.getByRole('button', { name: 'Save' }));
            await r.page.waitForURL(/\/admin\/courses\/[0-9a-f]{24}$/);
            await r.page.waitForLoadState('networkidle');
          },
        },
        {
          shows: `New test "${TEST}" for "${COURSE}", 5 minutes; Create and add questions`,
          say: `Step two: a five-minute test called ${TEST} for the new course.`,
          do: async (r) => {
            await r.click(
              r.page
                .getByRole('navigation', { name: 'Main' })
                .getByRole('link', { name: 'Tests', exact: true }),
            );
            await r.click(r.page.getByRole('link', { name: 'New test' }).first());
            await r.page.waitForURL('**/admin/tests/new');
            await r.select(r.page.getByLabel('Course'), COURSE);
            await r.type(r.page.getByLabel('Title'), TEST, 35);
            const duration = r.page.getByLabel('Duration in minutes');
            await r.click(duration);
            await duration.fill('');
            await duration.pressSequentially('5', { delay: 100 });
            await r.click(r.page.getByRole('button', { name: 'Create and add questions' }));
            await r.page.waitForURL('**/questions');
            await r.page.waitForLoadState('networkidle');
          },
        },
        {
          shows: 'Two questions added, each with its correct option marked',
          say: 'Two questions, each with one correct option.',
          do: async (r) => {
            for (const [n, [text, options, correct]] of QUESTIONS.entries()) {
              const number = n + 1;
              await r.click(r.page.getByRole('button', { name: 'Add question' }));
              await r.type(r.page.getByLabel(`Question ${number} text`), text, 15);
              for (const [i, option] of options.entries())
                await r.type(r.page.getByLabel(`Question ${number}, option ${i + 1}`), option, 25);
              const mark = r.page.getByLabel(
                `Option ${correct + 1} of question ${number} is correct`,
              );
              await r.moveTo(mark);
              await mark.check();
            }
          },
        },
        {
          shows: 'Save, then Activate',
          say: 'Save, then Activate. The test is now live for students of the course.',
          do: async (r) => {
            await r.click(r.page.getByRole('button', { name: 'Save' }));
            await r.page.getByText('All changes saved.').waitFor();
            await r.click(r.page.getByRole('button', { name: 'Activate' }));
            await r.page.getByRole('button', { name: 'Deactivate' }).waitFor();
          },
        },
        {
          shows: 'Logout',
          say: 'The administrator logs out.',
          do: async (r) => r.logout(),
        },
        {
          shows: 'Register: Maya Patel; Create account',
          say: 'Step three: a new student, Maya Patel, creates an account.',
          do: async (r) => {
            const s = accounts.maya();
            await r.click(r.page.getByRole('link', { name: 'Create an account' }));
            await r.page.waitForURL('**/register');
            await r.type(r.page.getByLabel('Name'), s.name, 35);
            await r.type(r.page.getByLabel('Email'), s.email, 25);
            await r.type(r.page.getByRole('textbox', { name: 'Password' }), s.password, 30);
            await r.click(r.page.getByRole('button', { name: 'Create account' }));
            await r.page.waitForURL('**/login**');
          },
        },
        {
          shows: 'Login with the pre-filled email; the student dashboard opens',
          say: 'She logs in and lands on her dashboard.',
          do: async (r) => {
            await r.type(
              r.page.getByRole('textbox', { name: 'Password' }),
              accounts.maya().password,
              30,
            );
            await r.click(r.page.getByRole('button', { name: 'Log in' }));
            await r.page.waitForURL('**/student');
            await r.page.waitForLoadState('networkidle');
          },
        },
        {
          shows: `Catalogue; "${COURSE}"; Enroll; "Enrolled."`,
          say: `Step four: she finds ${COURSE} in the catalogue and enrolls.`,
          do: async (r) => {
            await r.click(
              r.page
                .getByRole('navigation', { name: 'Main' })
                .getByRole('link', { name: 'Courses', exact: true }),
            );
            await r.page.waitForURL('**/student/courses');
            await r.page.waitForLoadState('networkidle');
            await r.click(r.page.getByText(COURSE).first());
            await r.page.waitForURL(/\/student\/courses\/[0-9a-f]{24}$/);
            await r.click(r.page.getByRole('button', { name: 'Enroll' }));
            await r.page.getByText('Enrolled.').first().waitFor();
          },
        },
        {
          shows: `Tests; Start "${TEST}"; Start test`,
          say: 'Step five: the new test is waiting in her Tests page. She starts it.',
          do: async (r) => {
            await r.click(
              r.page
                .getByRole('navigation', { name: 'Main' })
                .getByRole('link', { name: 'Tests', exact: true }),
            );
            await r.page.waitForURL('**/student/tests');
            await r.page.waitForLoadState('networkidle');
            await r.click(r.page.getByRole('button', { name: `Start ${TEST}` }));
            await r.page.getByRole('dialog').waitFor();
            await r.sleep(600);
            await r.click(r.page.getByRole('button', { name: 'Start test' }));
            await r.page.waitForURL('**/attempt');
            await r.page.waitForLoadState('networkidle');
          },
        },
        {
          shows: 'Both questions answered correctly; Submit; Submit test',
          say: 'She answers both questions and submits.',
          do: async (r) => {
            for (const [i, answer] of ['Line chart', 'Pie chart'].entries()) {
              // "Pie chart" is an option of both questions, so look inside each question.
              const radio = r.page
                .getByLabel(new RegExp(`^Question ${i + 1}:`))
                .getByRole('radio', { name: answer, exact: true });
              await r.moveTo(radio);
              await radio.check();
              await r.sleep(400);
            }
            await r.click(r.page.getByRole('button', { name: 'Submit' }).first());
            await r.page.getByRole('dialog').waitFor();
            await r.click(r.page.getByRole('button', { name: 'Submit test' }));
            await r.page.waitForURL('**/student/results/**');
            await r.page.waitForLoadState('networkidle');
          },
        },
        {
          shows: 'Result page: 2 / 2, 100%',
          say: 'Step six: her result, two out of two.',
          do: async (r) => {
            await r.page.getByText('2 / 2').first().waitFor();
            await r.hover(r.page.getByText('2 / 2').first());
          },
        },
        {
          shows: 'History with the submitted attempt',
          say: 'And the attempt is saved in her history.',
          do: async (r) => {
            await r.click(
              r.page
                .getByRole('navigation', { name: 'Main' })
                .getByRole('link', { name: 'History', exact: true }),
            );
            await r.page.waitForURL('**/student/history');
            await r.page.waitForLoadState('networkidle');
            await r.hover(r.page.getByText(TEST).first());
          },
        },
      ],
    },
    technical: {
      about: 'What happened behind the scenes',
      cards: [
        {
          card: {
            title: 'Behind the scenes',
            rows: [
              [
                'Administrator',
                'POST /admin/courses, PUT thumbnail, POST /admin/tests, PUT questions, PATCH status',
              ],
              ['Student', 'POST /auth/register, POST /courses/:id/enrollments'],
              ['Attempt', 'POST /tests/:id/attempts, POST /attempts/:id/submit'],
              ['Result', 'GET /me/attempts/:id, GET /me/attempts'],
            ],
            footer: 'Every request validated, authorised by role, and stored in MongoDB',
          },
          say: [
            'Behind the scenes, every step was a request to the REST API, validated, checked against the user role, and stored in MongoDB. Nothing was mocked.',
            'The same journey also runs as an automated Playwright end-to-end test, so it is checked on every test run.',
          ],
        },
      ],
    },
    conclusion: {
      bullets: [
        `Course "${COURSE}" created and enabled`,
        `Test "${TEST}" created and activated`,
        'Maya Patel registered and enrolled',
        'Test submitted: 2 out of 2',
      ],
      say: [
        'From an empty course to a student result in a few minutes: the administrator and student modules work together as one platform.',
      ],
      next: 'Admin dashboard',
    },
  }),
};
