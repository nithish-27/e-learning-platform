const { accounts, chapters, related } = require('./common.cjs');

module.exports = {
  id: 'a1-admin-authentication',
  folder: '01-admin-persona/01-admin-authentication',
  title: 'Administrator authentication',
  persona: 'Administrator',
  summary:
    'The administrator signs in and out. The video shows route protection, the error for a wrong password, the return to the requested page after login, the session surviving a page reload, and logout.',
  purpose:
    'Course and test management must be limited to administrators. This video shows how the platform proves who the user is, keeps them signed in while they work, and ends the session safely.',
  features: [
    'Admin pages redirect visitors without a session to the login page',
    'Wrong credentials give one general message that does not reveal which accounts exist',
    'After login the user returns to the page they asked for',
    'A page reload restores the session from the refresh cookie',
    'Logout revokes the session; admin pages are no longer reachable',
  ],
  technical: [
    'Passwords are stored as argon2 hashes (`application/server/src/lib/password.js`).',
    'Login returns a JWT access token (HS256, 15 minutes) in the response body; the web app keeps it in memory only.',
    'The refresh token is set as an `HttpOnly; Secure; SameSite=Strict` cookie limited to `/api/v1/auth`. Each refresh rotates it; reusing an old token revokes the whole token family.',
    'Refresh and logout also require the `Origin` header to match the web app origin.',
    'Login and registration are rate limited to 10 requests per 15 minutes per IP address.',
    'The route guard `RequireRole` in the web app sends visitors without a session to `/login` and remembers the requested page.',
  ],
  endpoints: [
    [
      'POST /api/v1/auth/login',
      'Verifies the credentials, returns the access token and sets the refresh cookie',
    ],
    [
      'POST /api/v1/auth/refresh',
      'Rotates the refresh token and returns a new access token (used on reload)',
    ],
    ['GET /api/v1/auth/me', 'Returns the signed-in user'],
    ['POST /api/v1/auth/logout', 'Revokes the refresh token and clears the cookie'],
  ],
  data: [
    'Demo administrator `admin@demo.example.test`. The correct password comes from the environment and appears only as dots.',
    'The wrong password typed in the demo is a deliberate example, not a real credential.',
  ],
  requires: [
    'Signed out (no refresh cookie in the browser)',
    'Fewer than 8 login attempts from this machine in the last 15 minutes (rate limit)',
  ],
  related: related(['api', 'architecture']),
  setup: async (r) => r.goto('/login'),
  sections: chapters({
    kicker: 'Administrator persona · Module 1',
    title: 'Administrator authentication',
    intro: [
      'This video shows how the administrator signs in and out of the E-Learning Platform, and how the application protects the admin pages.',
    ],
    purpose: {
      title: 'Only administrators manage content',
      bullets: [
        'Only signed-in administrators reach the admin area',
        'The session survives a reload without storing the password',
        'Logging out ends the session on the server',
      ],
      say: [
        'Course and test management must be limited to administrators.',
        'Authentication proves who the user is, keeps them signed in while they work, and ends the session safely when they leave.',
      ],
    },
    functionality: {
      bullets: [
        'Log in with email and password',
        'A general error for wrong credentials',
        'Return to the requested page after login',
        'Silent session restore after a reload',
        'Logout and protected routes',
      ],
      say: [
        'The module covers login with validation, a general error for wrong credentials, a redirect back to the requested page, a session that is restored after a reload, and logout.',
      ],
    },
    demo: {
      about: 'Protected route, wrong password, login, reload, logout',
      steps: [
        {
          shows: 'Visitor opens /admin directly and is sent to the login page',
          say: 'First, a visitor opens the admin dashboard address directly. Without a session, the application sends them to the login page.',
          do: async (r) => {
            await r.goto('/admin');
            await r.page.waitForURL('**/login**');
          },
        },
        {
          shows: 'Demo email typed; a wrong password typed; Log in',
          say: 'The administrator enters the demo email, but mistypes the password.',
          do: async (r) => {
            await r.type(r.page.getByLabel('Email'), accounts.admin().email, 40);
            await r.type(r.page.getByRole('textbox', { name: 'Password' }), 'not-the-password', 45);
            await r.click(r.page.getByRole('button', { name: 'Log in' }));
          },
        },
        {
          shows: 'Error banner: "Email or password is incorrect."',
          say: 'The API answers with one general message, Email or password is incorrect, so it never reveals which accounts exist.',
          do: async (r) => {
            await r.hover(r.page.getByText('Email or password is incorrect.'));
          },
        },
        {
          shows: 'Correct password typed (dots only); Log in; the dashboard opens',
          say: 'Now with the correct password. The password field shows dots only.',
          do: async (r) => {
            const field = r.page.getByRole('textbox', { name: 'Password' });
            await field.fill('');
            await r.type(field, accounts.admin().password, 45);
            await r.click(r.page.getByRole('button', { name: 'Log in' }));
            await r.page.waitForURL('**/admin');
            await r.page.waitForLoadState('networkidle');
          },
        },
        {
          shows: 'Admin dashboard, the page that was requested',
          say: 'After login, the application returns to the page that was requested: the admin dashboard.',
          do: async (r) => r.hover(r.page.getByRole('heading', { name: 'Dashboard' })),
        },
        {
          shows: 'Browser reload; the dashboard comes back without a new login',
          say: 'Reloading the page does not log the administrator out. The application restores the session from a secure refresh cookie.',
          do: async (r) => {
            await r.page.reload();
            await r.page.waitForLoadState('networkidle');
            await r.hover(r.page.getByText('Administrator', { exact: true }));
          },
        },
        {
          shows: 'Logout; opening /admin/courses afterwards lands on the login page',
          say: 'Finally, Logout ends the session. The refresh token is revoked on the server, and the admin pages can no longer be opened.',
          do: async (r) => {
            await r.logout();
            await r.sleep(800);
            await r.goto('/admin/courses');
            await r.page.waitForURL('**/login**');
          },
        },
      ],
    },
    technical: {
      about: 'Tokens, cookies, hashing and rate limits',
      cards: [
        {
          card: {
            title: 'Authentication endpoints',
            rows: [
              [
                'POST /api/v1/auth/login',
                'Checks the argon2 hash; returns a 15-minute JWT and sets the refresh cookie',
              ],
              [
                'POST /api/v1/auth/refresh',
                'Rotates the refresh token; returns a new access token',
              ],
              ['GET /api/v1/auth/me', 'Returns the signed-in user'],
              ['POST /api/v1/auth/logout', 'Revokes the refresh token and clears the cookie'],
            ],
          },
          say: [
            'The login endpoint verifies the password hash with argon2 and returns a JWT access token that lasts fifteen minutes. The web app keeps it in memory only, never in local storage.',
          ],
        },
        {
          card: {
            title: 'Session security',
            bullets: [
              'Refresh token in an HttpOnly, Secure, SameSite=Strict cookie',
              'Rotated on every refresh; reuse revokes the whole session',
              'Refresh and logout check the Origin header',
              'Login limited to 10 attempts per 15 minutes',
            ],
          },
          say: [
            'The refresh token travels in an HttpOnly, Secure, SameSite Strict cookie. Every refresh replaces it, and reusing an old token revokes the whole session.',
            'Refresh and logout also check the request origin, and login attempts are limited to ten per fifteen minutes.',
          ],
        },
      ],
    },
    conclusion: {
      bullets: [
        'Protected admin routes',
        'General error for wrong credentials',
        'Session restored on reload',
        'Logout revokes the session',
      ],
      say: [
        'The administrator can now sign in safely, and only administrators can reach the admin pages.',
      ],
      next: 'Course management',
    },
  }),
};
