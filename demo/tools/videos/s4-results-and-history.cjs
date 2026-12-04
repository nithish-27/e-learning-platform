const { accounts, chapters, related } = require('./common.cjs');

const TEST = 'Python basics';
const COURSE = 'Python for Beginners';

module.exports = {
  id: 's4-results-and-history',
  folder: '02-student-persona/04-results-and-history',
  title: 'Results and history',
  persona: 'Student',
  summary: `Priya Shah reviews her result for "${TEST}": the score, the percentage and every question with her answer and the correct answer. She then checks her history, her course progress and her dashboard.`,
  purpose:
    'Results help students learn from their mistakes and follow their progress. This video shows every place a student sees her results.',
  features: [
    'Dashboard with completed tests, course progress and latest results',
    'History of every submitted attempt with date, score and status',
    'Result page with score, percentage and a review of every question',
    'For each question: the chosen answer and the correct answer',
    'My courses with progress per course',
  ],
  technical: [
    'The result endpoint returns the review with the correct answers only after the attempt is finished.',
    'A result belongs to its student: another student cannot open it, and an administrator token gets 403 on student result endpoints.',
    "History lists the student's attempts, newest first, page by page.",
    'Results stay in the history when a course or test is later deleted, because deletion is soft.',
    'The dashboard is one request that returns the counters, the progress per course and the latest results.',
  ],
  endpoints: [
    ['GET /api/v1/me/dashboard', 'Counters, progress and latest results'],
    ['GET /api/v1/me/attempts', 'History of attempts'],
    ['GET /api/v1/me/attempts/:id', 'Result with the question review'],
    ['GET /api/v1/me/courses', 'My courses with progress'],
  ],
  data: [
    `Demo student Priya Shah and her attempt at "${TEST}" (2 of 3, recorded in the previous video).`,
  ],
  requires: [`Student video 03 recorded: Priya has submitted "${TEST}"`],
  related: related(['api', 'schema']),
  setup: async (r) => {
    const s = accounts.priya();
    await r.login(s.email, s.password);
  },
  sections: chapters({
    kicker: 'Student persona · Module 4',
    title: 'Results and history',
    intro: [
      'This video shows how a student reviews her results and follows her progress over time.',
    ],
    purpose: {
      title: 'Learn from every attempt',
      bullets: [
        'See exactly which answers were wrong',
        'Keep a record of every test',
        'Follow progress in each course',
      ],
      say: [
        'A score alone does not help much. Students need to see which answers were wrong, keep a record of their tests, and follow their progress in each course.',
      ],
    },
    functionality: {
      bullets: [
        'Dashboard summary',
        'History of submitted tests',
        'Detailed result with a question review',
        'Course progress',
      ],
      say: [
        'The student sees a summary on the dashboard, the full history of her tests, a detailed review of each result, and her progress in each course.',
      ],
    },
    demo: {
      about: `Priya reviews her result for "${TEST}", her history and her progress`,
      steps: [
        {
          shows: 'Dashboard: one completed test, course progress, latest results',
          say: 'Her dashboard now shows one completed test, her progress in the course, and her latest result.',
          do: async (r) => {
            await r.hover(r.page.getByText('Completed tests'));
            await r.hover(r.page.getByText('Latest results'));
          },
        },
        {
          shows: 'History: the attempt with date, score 2 / 3 and status Submitted',
          say: 'History lists every test she has submitted, with the date, the score and the status.',
          do: async (r) => {
            await r.click(r.page.getByRole('link', { name: 'History', exact: true }));
            await r.page.waitForURL('**/student/history');
            await r.page.waitForLoadState('networkidle');
            await r.hover(r.page.getByText('Submitted').first());
          },
        },
        {
          shows: 'View: result page with the score and the percentage',
          say: 'View opens the full result: the score, the percentage, the course and the time she finished.',
          do: async (r) => {
            await r.click(
              r.page
                .getByRole('button', { name: `View result of ${TEST}` })
                .or(r.page.getByRole('link', { name: `View result of ${TEST}` }))
                .first(),
            );
            await r.page.waitForURL('**/student/results/**');
            await r.page.waitForLoadState('networkidle');
            await r.hover(r.page.getByText('2 / 3').first());
          },
        },
        {
          shows: 'Question review: her answer and the correct answer for each question',
          say: 'Below, every question shows the answer she chose and the correct answer. Here she sees that the loop keyword is for, not repeat.',
          do: async (r) => {
            await r.scroll(420);
            await r.hover(r.page.getByText('Your answer').last());
            await r.scroll(300);
          },
        },
        {
          shows: 'My courses: progress 1 of 1 tests',
          say: 'My courses shows the progress: one of the one active test in the course is done.',
          do: async (r) => {
            await r.click(r.page.getByRole('link', { name: 'My courses', exact: true }));
            await r.page.waitForURL('**/student/my-courses');
            await r.page.waitForLoadState('networkidle');
            await r.hover(r.page.getByText(COURSE).first());
          },
        },
      ],
    },
    technical: {
      about: 'Result, history and dashboard endpoints; ownership of results',
      cards: [
        {
          card: {
            title: 'Result endpoints',
            rows: [
              ['GET /me/dashboard', 'Counters, progress and latest results in one request'],
              ['GET /me/attempts', 'History, newest first, page by page'],
              ['GET /me/attempts/:id', 'Result with the review of every question'],
              ['GET /me/courses', 'Progress per course'],
            ],
            footer: 'All paths are under /api/v1 and need a student token',
          },
          say: [
            'The review with the correct answers is only returned once the attempt is finished. Before that, the correct answers never leave the server.',
          ],
        },
        {
          card: {
            title: 'Results belong to the student',
            bullets: [
              'Only the student who took the test can open the result',
              'Results stay after a course or test is deleted',
              'Progress is recomputed after every submission',
            ],
          },
          say: [
            'Each result belongs to its student, and other accounts cannot open it. Results stay in the history even if a course or test is deleted later, because deletion is soft.',
          ],
        },
      ],
    },
    conclusion: {
      bullets: [
        'Dashboard summary',
        'History of every test',
        'Question-by-question review',
        'Progress per course',
      ],
      say: [
        'That completes the student journey. The next video runs the whole workflow end to end, from a new course to a student result.',
      ],
      next: 'End-to-end workflow',
    },
  }),
};
