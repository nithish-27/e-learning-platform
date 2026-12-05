const { accounts, chapters, related } = require('./common.cjs');

const COURSE = 'Python for Beginners';
const TEST = 'Python basics';
const QUESTIONS = [
  ['Which function prints text to the screen?', ['print()', 'echo()', 'write()'], 0],
  ['Which value is a Boolean?', ['"True"', 'True', '1.0'], 1],
  ['Which keyword starts a loop over a list?', ['loop', 'repeat', 'for'], 2],
];

async function addQuestion(r, number, [text, options, correct]) {
  await r.click(r.page.getByRole('button', { name: 'Add question' }));
  await r.type(r.page.getByLabel(`Question ${number} text`), text, 22);
  for (const [i, option] of options.entries()) {
    const field = r.page.getByLabel(`Question ${number}, option ${i + 1}`);
    if ((await field.count()) === 0) {
      const card = r.page
        .getByLabel(`Question ${number} text`)
        .locator('xpath=ancestor::*[.//button[normalize-space()="Add option"]][1]');
      await r.click(card.getByRole('button', { name: 'Add option' }));
    }
    await r.type(field, option, 35);
  }
  const mark = r.page.getByLabel(`Option ${correct + 1} of question ${number} is correct`);
  await r.moveTo(mark);
  await mark.check();
  await r.sleep(300);
}

module.exports = {
  id: 'a3-test-management',
  folder: '01-admin-persona/03-test-management',
  title: 'Test management',
  persona: 'Administrator',
  summary: `The administrator creates the timed test "${TEST}" for the course "${COURSE}", writes three multiple choice questions in the question builder, saves them, activates the test, and shows why a test without questions cannot be activated.`,
  purpose:
    'Tests measure what students learned. This video shows how an administrator writes a test and publishes it to the students of a course.',
  features: [
    'Create a test for a course with a title and a duration in minutes',
    'Question builder: question text, two or more options, exactly one correct option',
    'Save all questions in one step',
    'Activate and deactivate a test',
    'A test without questions cannot be activated',
    'Filter the test list by course',
  ],
  technical: [
    'A new test is saved as an inactive draft; `PUT /admin/tests/:id/questions` replaces the whole question list in one request.',
    'The server checks every question: text, between two and six options, and exactly one correct option.',
    'Activation needs at least one question. Only active tests in enrolled courses are offered to students.',
    'Correct answers (`isCorrect`) are never sent to students before they submit.',
    'After the first attempt starts, the duration is locked so every attempt is timed the same way.',
  ],
  endpoints: [
    ['POST /api/v1/admin/tests', 'Creates a draft test for a course'],
    ['PUT /api/v1/admin/tests/:id/questions', 'Saves all questions'],
    ['PATCH /api/v1/admin/tests/:id', 'Activates, deactivates, renames or changes the duration'],
    ['GET /api/v1/admin/tests', 'Lists tests, optionally for one course'],
    ['GET /api/v1/admin/tests/:id', 'Test with its questions and correct answers (admin only)'],
    ['DELETE /api/v1/admin/tests/:id', 'Soft delete'],
  ],
  data: [
    `Test "${TEST}" (10 minutes, three questions) created during the recording for "${COURSE}".`,
    'Seeded draft test "Error handling" (no questions) in Node.js APIs.',
  ],
  requires: [
    'Video 02 recorded: the course "Python for Beginners" exists and is enabled',
    `No test named "${TEST}" yet`,
  ],
  related: related(['api', 'schema']),
  setup: async (r) => {
    const a = accounts.admin();
    await r.login(a.email, a.password);
    await r.goto('/admin/tests');
  },
  sections: chapters({
    kicker: 'Administrator persona · Module 3',
    title: 'Test management',
    intro: [
      'This video shows how the administrator writes a timed multiple choice test and publishes it to the students of a course.',
    ],
    purpose: {
      title: 'Tests measure what students learned',
      bullets: [
        'Each test belongs to one course',
        'Students see a test only when it is active',
        'Every test is timed',
      ],
      say: [
        'Tests let students check what they learned. Each test belongs to one course, has a time limit, and becomes visible to enrolled students only when the administrator activates it.',
      ],
    },
    functionality: {
      bullets: [
        'Create a test: course, title, duration',
        'Question builder with one correct option per question',
        'Save all questions at once',
        'Activate and deactivate',
        'Filter tests by course',
      ],
      say: [
        'The administrator creates a test, writes its questions in the question builder, saves them, and activates or deactivates the test. The list can be filtered by course.',
      ],
    },
    demo: {
      about: `Create "${TEST}" with three questions and activate it`,
      steps: [
        {
          shows: 'Tests page with the seeded tests',
          say: 'The Tests page shows every test with its course, the number of questions, the duration and the status.',
          do: async (r) => r.hover(r.page.getByText('Questions', { exact: true }).first()),
        },
        {
          shows: `New test form: course "${COURSE}", title "${TEST}", duration 10 minutes`,
          say: 'New test starts with the basics: the course, a title, and the duration in minutes.',
          do: async (r) => {
            await r.click(r.page.getByRole('link', { name: 'New test' }).first());
            await r.page.waitForURL('**/admin/tests/new');
            await r.select(r.page.getByLabel('Course'), COURSE);
            await r.type(r.page.getByLabel('Title'), TEST, 45);
            const duration = r.page.getByLabel('Duration in minutes');
            await r.click(duration);
            await duration.fill('');
            await duration.pressSequentially('10', { delay: 120 });
          },
        },
        {
          shows: 'Create and add questions; the question builder opens',
          say: 'Create and add questions saves the test as a draft and opens the question builder.',
          do: async (r) => {
            await r.click(r.page.getByRole('button', { name: 'Create and add questions' }));
            await r.page.waitForURL('**/questions');
            await r.page.waitForLoadState('networkidle');
          },
        },
        {
          shows: 'Question 1 typed with three options; option 1 marked correct',
          say: 'Each question has a text, two or more options, and exactly one correct answer.',
          do: async (r) => addQuestion(r, 1, QUESTIONS[0]),
        },
        {
          shows: 'Question 2 typed; option 2 marked correct',
          say: 'The second question checks Boolean values.',
          do: async (r) => addQuestion(r, 2, QUESTIONS[1]),
        },
        {
          shows: 'Question 3 typed; option 3 marked correct',
          say: 'And a third question about loops.',
          do: async (r) => addQuestion(r, 3, QUESTIONS[2]),
        },
        {
          shows: 'Save; message "All changes saved."',
          say: 'Save stores all the questions at once. The test is still inactive, so students cannot see it yet.',
          do: async (r) => {
            await r.click(r.page.getByRole('button', { name: 'Save' }));
            await r.page.getByText('All changes saved.').waitFor();
            await r.hover(r.page.getByText('All changes saved.'));
          },
        },
        {
          shows: 'Activate; the button changes to Deactivate',
          say: 'Activate publishes the test to the students of the course. The button now offers Deactivate instead.',
          do: async (r) => {
            await r.click(r.page.getByRole('button', { name: 'Activate' }));
            await r.page.getByRole('button', { name: 'Deactivate' }).waitFor();
            await r.hover(r.page.getByRole('button', { name: 'Deactivate' }));
          },
        },
        {
          shows: `Tests page filtered by "${COURSE}": "${TEST}", 3 questions, 10 min, Active`,
          say: 'Back in the list, filtering by course shows the new test: three questions, ten minutes, and active.',
          do: async (r) => {
            await r.click(r.page.getByRole('link', { name: 'Tests', exact: true }));
            await r.page.waitForURL('**/admin/tests**');
            await r.page.waitForLoadState('networkidle');
            await r.select(r.page.getByLabel('Course'), COURSE);
            await r.page.waitForLoadState('networkidle');
            await r.hover(r.page.getByText(TEST, { exact: true }));
          },
        },
        {
          shows:
            'Filter back to all courses; the draft "Error handling" shows "Add a question to activate."',
          say: 'The draft test Error handling has no questions yet, so its switch is disabled and explains why.',
          do: async (r) => {
            await r.select(r.page.getByLabel('Course'), 'All courses');
            await r.page.waitForLoadState('networkidle');
            await r.hover(r.page.getByText('Add a question to activate.'));
          },
        },
      ],
    },
    technical: {
      about: 'Test endpoints and the rules the server enforces',
      cards: [
        {
          card: {
            title: 'Test endpoints',
            rows: [
              ['POST /admin/tests', 'Create a draft test for a course'],
              ['PUT /admin/tests/:id/questions', 'Save all questions in one request'],
              ['PATCH /admin/tests/:id', 'Activate, deactivate, rename, change the duration'],
              ['GET /admin/tests?courseId=', 'List, optionally for one course'],
              ['DELETE /admin/tests/:id', 'Soft delete'],
            ],
            footer: 'All paths are under /api/v1 and need an administrator token',
          },
          say: [
            'Questions are saved together in one request, and the server checks that each question has a text, at least two options, and exactly one correct option.',
          ],
        },
        {
          card: {
            title: 'Rules enforced by the server',
            bullets: [
              'A test needs at least one question to be activated',
              'Students only see active tests of courses they joined',
              'Correct answers are never sent before submission',
              'The duration is locked once an attempt has started',
            ],
          },
          say: [
            'A test cannot be activated without questions, and students only see active tests of the courses they joined.',
            'Correct answers never leave the server while a student is taking a test, and once someone has started, the duration is locked so every attempt is timed the same way.',
          ],
        },
      ],
    },
    conclusion: {
      bullets: [
        `"${TEST}" created for "${COURSE}"`,
        'Three questions with one correct answer each',
        'Activated for enrolled students',
        'Drafts without questions stay inactive',
      ],
      say: [
        'The test is live for the students of Python for Beginners. The last administrator video covers the dashboard.',
      ],
      next: 'Admin dashboard',
    },
  }),
};
