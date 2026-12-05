const { accounts, chapters, related } = require('./common.cjs');

module.exports = {
  id: 's1-student-authentication',
  folder: '02-student-persona/01-student-authentication',
  title: 'Student authentication',
  persona: 'Student',
  summary:
    'A new student, Priya Shah, registers, sees the form validation, logs in, lands on the student dashboard, is refused an admin page, and logs out.',
  purpose:
    'Students create their own accounts. This video shows registration, login and the limits of the student role.',
  features: [
    'Self-registration with name, email and password',
    'Field validation before anything is sent',
    'Accounts are always created with the student role',
    'After registration the login page is pre-filled with the new email',
    'Student-only navigation; admin pages are refused',
    'Logout',
  ],
  technical: [
    'The register form and the API use the same Zod schema: name required, valid email, password of at least 8 characters.',
    'The API creates every self-registered account with the student role; a `role` field sent by the client is rejected as an unknown field.',
    'Emails are unique (unique index on `users.email`); a duplicate answers 409 `EMAIL_TAKEN`.',
    'Passwords are hashed with argon2; the API never returns them.',
    'The web app checks the role on every page (`RequireRole`), and every API route checks it again; the wrong role gets 403 `FORBIDDEN`.',
  ],
  endpoints: [
    ['POST /api/v1/auth/register', 'Creates a student account'],
    ['POST /api/v1/auth/login', 'Signs the student in'],
    ['GET /api/v1/me/dashboard', 'Student dashboard'],
    ['POST /api/v1/auth/logout', 'Ends the session'],
  ],
  data: [
    'New demo student Priya Shah, `priya.shah@example.test`, registered during the recording. The password comes from the environment and appears only as dots.',
  ],
  requires: [
    'Videos 01 to 04 of the administrator recorded',
    'No account for priya.shah@example.test yet',
    'Signed out',
  ],
  related: related(['api', 'schema']),
  setup: async (r) => r.goto('/login'),
  sections: chapters({
    kicker: 'Student persona · Module 1',
    title: 'Student authentication',
    intro: [
      'This video shows how a new student creates an account, signs in, and what the student role can and cannot open.',
    ],
    purpose: {
      title: 'Students create their own accounts',
      bullets: [
        'Anyone can register as a student',
        'Each student sees only their own data',
        'Admin pages stay closed to students',
      ],
      say: [
        'Students sign up on their own. Registration gives them a personal account with the student role, so they see their own courses and results, and nothing from the admin area.',
      ],
    },
    functionality: {
      bullets: [
        'Register with name, email and password',
        'Validation of every field',
        'Log in and log out',
        'Student-only navigation',
        'Admin pages refused',
      ],
      say: [
        'The module covers registration with validation, login, the student navigation, the refusal of admin pages, and logout.',
      ],
    },
    demo: {
      about: 'Register Priya Shah, log in, try an admin page, log out',
      steps: [
        {
          shows: 'Login page; "Create an account" link',
          say: 'A new student, Priya Shah, opens the login page and chooses Create an account.',
          do: async (r) => {
            await r.click(r.page.getByRole('link', { name: 'Create an account' }));
            await r.page.waitForURL('**/register');
          },
        },
        {
          shows: 'Empty form submitted; each field shows its error',
          say: 'If she submits the empty form, every field explains what is missing, before anything is sent.',
          do: async (r) => {
            await r.click(r.page.getByRole('button', { name: 'Create account' }));
            await r.sleep(800);
            await r.hover(r.page.getByLabel('Name'));
          },
        },
        {
          shows: 'Name, email and password typed (password as dots)',
          say: 'She enters her name, her email, and a password of at least eight characters.',
          do: async (r) => {
            const s = accounts.priya();
            await r.type(r.page.getByLabel('Name'), s.name, 50);
            await r.type(r.page.getByLabel('Email'), s.email, 35);
            await r.type(r.page.getByRole('textbox', { name: 'Password' }), s.password, 40);
          },
        },
        {
          shows: 'Create account; login page with the confirmation and the email filled in',
          say: 'The account is created with the student role. The application confirms it, and fills in her email on the login page.',
          do: async (r) => {
            await r.click(r.page.getByRole('button', { name: 'Create account' }));
            await r.page.waitForURL('**/login**');
            await r.page.getByText('Account created. Log in to continue.').first().waitFor();
            await r.hover(r.page.getByLabel('Email'));
          },
        },
        {
          shows: 'Password typed; Log in; the student dashboard opens',
          say: 'She types her password and logs in.',
          do: async (r) => {
            await r.type(
              r.page.getByRole('textbox', { name: 'Password' }),
              accounts.priya().password,
              40,
            );
            await r.click(r.page.getByRole('button', { name: 'Log in' }));
            await r.page.waitForURL('**/student');
            await r.page.waitForLoadState('networkidle');
          },
        },
        {
          shows: 'Student dashboard; sidebar with Dashboard, Courses, My courses, Tests, History',
          say: 'Students land on their own dashboard. The menu has student pages only: courses, my courses, tests and history.',
          do: async (r) => {
            await r.hover(r.page.getByRole('link', { name: 'Courses', exact: true }));
            await r.hover(r.page.getByRole('link', { name: 'History', exact: true }));
          },
        },
        {
          shows: 'Address /admin opened; page "You do not have access to this page."',
          say: 'If she opens an admin address, the application refuses. The API rejects admin requests from students as well.',
          do: async (r) => {
            await r.goto('/admin');
            await r.page.waitForURL('**/403');
            await r.hover(r.page.getByText('You do not have access to this page.'));
          },
        },
        {
          shows: 'Logout; back on the login page',
          say: 'Logout ends her session.',
          do: async (r) => {
            await r.goto('/student');
            await r.logout();
          },
        },
      ],
    },
    technical: {
      about: 'Registration rules and role checks',
      cards: [
        {
          card: {
            title: 'Registration',
            rows: [
              ['POST /api/v1/auth/register', 'Name, email, password (8 characters or more)'],
              ['role', 'Always student; a role sent by the client is rejected'],
              ['users.email', 'Unique index; a duplicate answers 409 EMAIL_TAKEN'],
              ['password', 'Stored as an argon2 hash, never returned'],
            ],
          },
          say: [
            'Registration always creates a student: a role sent by the client is rejected. Passwords are hashed with argon2, and each email can be used only once.',
          ],
        },
        {
          card: {
            title: 'Two layers of role checks',
            bullets: [
              'The web app checks the role on every page',
              'Every API route checks it again on the server',
              'The wrong role gets 403 Forbidden',
            ],
          },
          say: [
            'Each page checks the role in the browser, and every API route checks it again on the server, answering 403 Forbidden to the wrong role.',
          ],
        },
      ],
    },
    conclusion: {
      bullets: [
        'Priya Shah registered as a student',
        'Validation before sending',
        'Student-only navigation',
        'Admin pages refused',
      ],
      say: [
        'Priya has an account. In the next video she browses the catalogue and enrolls in a course.',
      ],
      next: 'Course browsing and enrollment',
    },
  }),
};
