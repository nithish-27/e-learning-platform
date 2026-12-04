const { accounts, chapters, related } = require('./common.cjs');

const TEST = 'Python basics';
// Two right answers and one wrong, so the result review shows both cases.
const ANSWERS = ['print()', 'True', 'repeat'];

module.exports = {
  id: 's3-test-taking',
  folder: '02-student-persona/03-test-taking',
  title: 'Test taking',
  persona: 'Student',
  summary: `Priya Shah starts the timed test "${TEST}", answers its three questions while the timer runs, submits, and sees her score straight away.`,
  purpose:
    'Taking a test is the core of the student experience. This video shows a complete attempt, from the start dialog to the result.',
  features: [
    'Available tests of the enrolled courses, each with its status',
    'Start dialog with the number of questions, the time limit and the single-attempt rule',
    'Focused attempt page with a countdown timer and an answered counter',
    'Confirmation before submitting',
    'Immediate result after submission',
  ],
  technical: [
    'Starting creates an attempt with a server-side deadline (`startedAt` + duration). Reopening the test resumes the same attempt instead of starting a new one.',
    'Questions are sent without `isCorrect`; the correct answers stay on the server until the attempt is submitted.',
    'Each student can attempt each test once (unique index on `attempts (studentId, testId)`); a second start of a finished test answers 409.',
    'On submit, the server checks that every answer belongs to the test and scores it itself. A `score` field sent by the client is rejected, and a second submission is refused.',
    'The deadline is enforced by the server, not only by the timer on screen.',
  ],
  endpoints: [
    ['GET /api/v1/me/tests', 'Available tests with their status'],
    ['GET /api/v1/tests/:id', 'Test summary for the start dialog'],
    ['POST /api/v1/tests/:id/attempts', 'Starts, or resumes, the attempt'],
    ['POST /api/v1/attempts/:id/submit', 'Submits the answers and returns the result'],
    ['GET /api/v1/me/attempts/:id', 'The result page'],
  ],
  data: [
    `Demo student Priya Shah, enrolled in Python for Beginners.`,
    `Test "${TEST}": 10 minutes, three questions. She answers two correctly and one wrongly on purpose.`,
  ],
  requires: [
    'Student video 02 recorded: Priya is enrolled in Python for Beginners',
    `Priya has not started "${TEST}"`,
  ],
  related: related(['api', 'schema']),
  setup: async (r) => {
    const s = accounts.priya();
    await r.login(s.email, s.password);
  },
  sections: chapters({
    kicker: 'Student persona · Module 3',
    title: 'Test taking',
    intro: [
      'This video follows a student through a timed test: starting it, answering the questions, and submitting.',
    ],
    purpose: {
      title: 'Check what you learned, against the clock',
      bullets: [
        'Every test is timed',
        'One attempt per test',
        'The score is shown right after submitting',
      ],
      say: [
        'Tests let students check what they learned. Each test is timed, can be taken once, and gives a score as soon as it is submitted.',
      ],
    },
    functionality: {
      bullets: [
        'List of available tests',
        'Start dialog with the rules',
        'Countdown timer and answered counter',
        'Confirmation before submitting',
        'Immediate result',
      ],
      say: [
        'The student sees the tests of her courses, starts one after reading the rules, answers against a countdown, confirms the submission, and gets the result.',
      ],
    },
    demo: {
      about: `Priya takes "${TEST}" and submits it`,
      steps: [
        {
          shows: `Tests page: "${TEST}", not started`,
          say: 'Tests lists every active test in the courses Priya joined. Each test can be taken once.',
          do: async (r) => {
            await r.click(r.page.getByRole('link', { name: 'Tests', exact: true }));
            await r.page.waitForURL('**/student/tests');
            await r.page.waitForLoadState('networkidle');
            await r.hover(r.page.getByText(TEST, { exact: true }));
          },
        },
        {
          shows: 'Start opens the dialog: questions, time limit, one attempt',
          say: 'Start opens a summary: the number of questions, the time limit, and a reminder that there is only one attempt.',
          do: async (r) => {
            await r.click(r.page.getByRole('button', { name: `Start ${TEST}` }));
            await r.page.getByRole('dialog').waitFor();
            await r.sleep(800);
          },
        },
        {
          shows: 'Start test; the attempt page with the timer',
          say: 'Start test begins the attempt. The timer counts down from the ten minutes set by the administrator.',
          do: async (r) => {
            await r.click(r.page.getByRole('button', { name: 'Start test' }));
            await r.page.waitForURL('**/attempt');
            await r.page.waitForLoadState('networkidle');
            await r.hover(r.page.getByLabel(/Time remaining/));
          },
        },
        {
          shows: 'Answers chosen for questions 1 and 2; the counter shows 2 of 3',
          say: 'She chooses one answer for each question, and the counter shows how many she has answered.',
          do: async (r) => {
            for (const answer of ANSWERS.slice(0, 2)) {
              const radio = r.page.getByRole('radio', { name: answer, exact: true });
              await r.moveTo(radio);
              await radio.check();
              await r.sleep(700);
            }
            await r.hover(r.page.getByText(/Answered/).first());
          },
        },
        {
          shows: 'Answer chosen for question 3 (a wrong one, on purpose)',
          say: 'For the last question she is not sure, and picks repeat.',
          do: async (r) => {
            const radio = r.page.getByRole('radio', { name: ANSWERS[2], exact: true });
            await r.moveTo(radio);
            await radio.check();
            await r.sleep(600);
          },
        },
        {
          shows: 'Submit; confirmation dialog',
          say: 'Submit asks for confirmation, because the answers cannot be changed afterwards.',
          do: async (r) => {
            await r.click(r.page.getByRole('button', { name: 'Submit' }).first());
            await r.page.getByRole('dialog').waitFor();
            await r.sleep(800);
          },
        },
        {
          shows: 'Submit test; the result page with the score 2 / 3',
          say: 'She confirms, and the result appears at once: two out of three.',
          do: async (r) => {
            await r.click(r.page.getByRole('button', { name: 'Submit test' }));
            await r.page.waitForURL('**/student/results/**');
            await r.page.waitForLoadState('networkidle');
            await r.page.getByText('2 / 3').first().waitFor();
            await r.hover(r.page.getByText('2 / 3').first());
          },
        },
      ],
    },
    technical: {
      about: 'Attempts, deadlines, answer secrecy and server-side scoring',
      cards: [
        {
          card: {
            title: 'Attempt endpoints',
            rows: [
              ['GET /me/tests', 'Available tests and their status'],
              ['POST /tests/:id/attempts', 'Start, or resume, with a server-side deadline'],
              ['POST /attempts/:id/submit', 'Score on the server; one submission only'],
              ['GET /me/attempts/:id', 'The result'],
            ],
            footer: 'All paths are under /api/v1 and need a student token',
          },
          say: [
            'Starting a test creates an attempt with a deadline on the server. The questions are sent without the correct answers, and reopening the page resumes the same attempt.',
          ],
        },
        {
          card: {
            title: 'Fair scoring',
            bullets: [
              'Correct answers stay on the server until submission',
              'The server scores the answers itself',
              'A score sent by the client is rejected',
              'One attempt and one submission per test',
            ],
          },
          say: [
            'On submit, the server scores the answers itself. A score sent by the client is rejected, and a test cannot be submitted twice.',
          ],
        },
      ],
    },
    conclusion: {
      bullets: [
        `"${TEST}" started, answered and submitted`,
        'Timer and answered counter',
        'Confirmation before submitting',
        'Score: 2 out of 3',
      ],
      say: [
        'Priya has finished her first test. The next video looks at her result and history in detail.',
      ],
      next: 'Results and history',
    },
  }),
};
