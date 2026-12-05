const fs = require('node:fs');
const path = require('node:path');
const { chapters, relatedTop } = require('./common.cjs');

const ROOT = path.join(__dirname, '../../..');
const API = process.env.DEMO_API ?? 'http://localhost:4000';

// The narrated test numbers come from the committed report, so they always match what is shown.
function testTotals() {
  const md = fs.readFileSync(path.join(ROOT, 'reports/summary.md'), 'utf8');
  const row = (name) =>
    md
      .split('\n')
      .find((l) => l.startsWith(`| ${name} |`))
      ?.split('|')
      .map((c) => c.trim().replace(/\*/g, ''));
  const all = row('**All**') ?? row('All');
  const fe = row('Frontend');
  const be = row('Backend');
  const http = row('API (HTTP)');
  return { total: all[2], failed: all[4], frontend: fe[2], backend: be[2], http: http[2] };
}
const T = testTotals();

// The proxy of the recording machine blocks the CDN that serves the Scalar script, so the
// identical script from the npm package is served locally (DEMO_SCALAR_DIST).
// Raw responses and text reports are small in the browser; enlarge them for the viewer.
async function enlarge(r, { zoom, prettyPrint = false, bottom = 0 }) {
  if (prettyPrint) {
    const box = r.page.getByLabel('Pretty-print');
    if (await box.count()) await box.check();
  }
  await r.page.evaluate(
    ({ zoom, bottom }) => {
      document.body.style.zoom = String(zoom);
      document.body.style.padding = `70px 40px ${bottom}px`;
    },
    { zoom, bottom },
  );
}

async function routeScalar(page) {
  const dist = process.env.DEMO_SCALAR_DIST;
  if (!dist) return;
  await page.route('https://cdn.jsdelivr.net/npm/@scalar/api-reference/**', (route) => {
    const rel = new URL(route.request().url()).pathname.replace('/npm/@scalar/api-reference/', '');
    const file = rel === 'esm.js' ? 'standalone.esm.js' : rel;
    route.fulfill({ path: path.join(dist, file), contentType: 'text/javascript' });
  });
}

module.exports = {
  id: 't1-technical-demonstration',
  folder: '04-technical-demonstration',
  chip: 'right',
  title: 'Technical demonstration',
  persona: 'Developers and reviewers',
  summary:
    'A look behind the user interface: the interactive API reference generated from the validation schemas, the health check and the error envelope of the running API, the automated test summary, and the Postman run, followed by the architecture and security design.',
  purpose:
    'Shows developers and reviewers how the platform is built and how it is verified, using the running API and the real reports in the repository.',
  features: [
    'Interactive API reference (OpenAPI 3.1, rendered by Scalar) served by the API in development',
    'Health check with the database status',
    'Uniform error envelope without internal details',
    `Automated test summary: ${T.total} tests, ${T.failed} failed`,
    'Postman collection run: 84 requests, 369 assertions, 0 failed',
  ],
  technical: [
    'The OpenAPI document is built from the shared Zod schemas with zod-openapi (`application/server/src/docs/openapi.js`); a unit test checks every example against its schema. It is served at `/api/docs` and `/api/openapi.json` outside production only.',
    'Error responses always have the form `{ error: { code, message, details } }`; stack traces and database errors never reach the client.',
    `The test summary in \`reports/summary.html\` comes from \`npm run test:report\`: ${T.frontend} frontend, ${T.backend} backend and ${T.http} HTTP API tests.`,
    'The Postman run in `reports/postman/newman-run.txt` was produced by Newman against a local API on a dedicated test database.',
    'Security: argon2 password hashes, short-lived JWT access tokens in memory, rotating HttpOnly refresh cookies with reuse detection, Origin checks, rate limits, Helmet security headers, strict request validation that rejects unknown fields, and role checks on every route.',
  ],
  endpoints: [
    ['GET /api/docs', 'Interactive API reference (development only)'],
    ['GET /api/openapi.json', 'OpenAPI document (development only)'],
    ['GET /api/health', 'Liveness and database status'],
    ['GET /api/v1/auth/me', 'Shown without a token, to display the 401 error envelope'],
  ],
  data: [
    'No accounts are used. The API reference, the health check and the error response come from the running demo API; the reports are the files committed in `reports/`.',
  ],
  requires: [
    'API running in development mode (the API reference is not served in production)',
    'Reports present in reports/ (`npm run test:report`)',
  ],
  notes: [
    'In the recording environment, the network proxy blocks cdn.jsdelivr.net, where the API reference page loads its Scalar script. The recorder served the identical script from the `@scalar/api-reference` npm package instead. On a normal network no substitution is needed.',
  ],
  related: relatedTop(['api', 'architecture', 'testing', 'postman']),
  setup: async (r) => {
    await routeScalar(r.page);
    await r.goto('/login');
  },
  sections: chapters({
    kicker: 'Technical demonstration',
    title: 'Behind the user interface',
    intro: [
      'This technical demonstration looks behind the user interface: the API, the tests, and the design decisions that keep the platform secure.',
    ],
    purpose: {
      title: 'How it is built and how it is verified',
      bullets: [
        'For developers joining the project',
        'For reviewers checking quality and security',
        'Everything shown runs locally from the repository',
      ],
      say: [
        'It is meant for developers and reviewers. Everything shown here runs locally from the repository: the API, its reference documentation, and the test reports.',
      ],
    },
    functionality: {
      title: 'What this video covers',
      bullets: [
        'Interactive API reference',
        'Health check and error format',
        'Automated test results',
        'Postman collection run',
        'Architecture and security',
      ],
      say: [
        'We will look at the interactive API reference, the health check and the error format, the automated test results, the Postman run, and finally the architecture and security design.',
      ],
    },
    demo: {
      about: 'API reference, health check, error envelope, test summary, Postman run',
      steps: [
        {
          shows: 'API reference at /api/docs: the E-Learning API, grouped by module',
          say: 'In development, the API serves an interactive reference at slash API slash docs. It is generated from the same Zod schemas the server uses to validate every request.',
          do: async (r) => {
            await r.page.goto(`${API}/api/docs`);
            await r.page.getByText('E-Learning API').first().waitFor({ timeout: 30_000 });
            await r.sleep(1500);
          },
        },
        {
          shows:
            'Sidebar groups: Authentication, Courses, Enrollments, Tests, Test attempts, Dashboard, System',
          say: 'The thirty-one endpoints are grouped by module: authentication, courses, enrollments, tests, test attempts, the dashboard, and the system checks.',
          do: async (r) => {
            await r.hover(r.page.getByText('Authentication', { exact: true }).first());
            await r.hover(r.page.getByText('Test attempts', { exact: true }).first());
          },
        },
        {
          shows: 'Operation "E28 Submit answers": access, request body, responses with examples',
          say: 'Each operation states who may call it, the request body, and every possible response with an example. Here is the endpoint that submits a test.',
          do: async (r) => {
            await r.click(r.page.getByText('Test attempts', { exact: true }).first());
            await r.sleep(500);
            await r.click(r.page.getByText('E28 Submit answers').first());
            await r.sleep(1500);
            await r.scroll(500);
          },
        },
        {
          shows: 'GET /api/health in the browser: status ok',
          say: 'The health endpoint reports whether the server and its database are up. Monitoring tools can call it.',
          do: async (r) => {
            await r.page.goto(`${API}/api/health`);
            await enlarge(r, { zoom: 2, prettyPrint: true });
            await r.sleep(500);
          },
        },
        {
          shows: 'GET /api/v1/auth/me without a token: 401 error envelope',
          say: 'Errors share one envelope: a code, a message, and details. This request has no token, so the answer is 401, with no stack trace or internal detail.',
          do: async (r) => {
            await r.page.goto(`${API}/api/v1/auth/me`);
            await enlarge(r, { zoom: 2, prettyPrint: true });
            await r.sleep(500);
          },
        },
        {
          shows: `Test summary (reports/summary.html): ${T.total} tests, ${T.failed} failed, coverage per suite`,
          say: `The automated test summary covers ${T.frontend} frontend tests, ${T.backend} backend tests and ${T.http} HTTP API tests: ${T.total} in total, with no failures, and code coverage for each suite.`,
          do: async (r) => {
            await r.page.goto(`file://${path.join(ROOT, 'reports/summary.html')}`);
            await r.page.waitForLoadState('load');
            await r.sleep(800);
            await r.hover(r.page.getByText('Total', { exact: true }).first());
            await r.hover(r.page.getByText('Frontend', { exact: true }).first());
          },
        },
        {
          shows:
            'Newman output (reports/postman/newman-run.txt): 84 requests, 369 assertions, 0 failed',
          say: 'The Postman collection exercises all thirty-one endpoints. Its last recorded run with Newman sent eighty-four requests and passed all three hundred sixty-nine assertions.',
          do: async (r) => {
            await r.page.goto(`file://${path.join(ROOT, 'reports/postman/newman-run.txt')}`);
            await r.page.waitForLoadState('load');
            await enlarge(r, { zoom: 1.25, bottom: 160 });
            await r.page.keyboard.press('End');
            await r.sleep(800);
          },
        },
      ],
    },
    technical: {
      about: 'Architecture, security design and quality checks',
      cards: [
        {
          card: {
            title: 'Architecture',
            rows: [
              ['application/client', 'React 19, Vite, Mantine, TanStack Query, React Router'],
              ['application/server', 'Express 5, Mongoose 9, Zod 4, jose (JWT), argon2'],
              ['packages/shared', 'Zod schemas, error codes and limits used by both'],
              ['MongoDB 8', 'Users, courses, tests, enrollments, attempts, refresh tokens'],
              ['e2e/', 'Playwright journeys through the real stack'],
            ],
          },
          say: [
            'The repository is a monorepo: a React web app, an Express API, and a shared package with the Zod schemas, error codes and limits that both sides use, over MongoDB.',
          ],
        },
        {
          card: {
            title: 'Security by design',
            bullets: [
              'argon2 password hashes',
              'JWT access tokens in memory; rotating HttpOnly refresh cookies',
              'Origin checks and rate limits on authentication',
              'Strict validation that rejects unknown fields',
              'Role checks on every route; Helmet security headers',
            ],
          },
          say: [
            'Security is built in: argon2 password hashes, access tokens kept in memory, and refresh cookies that rotate and detect reuse.',
            'Authentication routes check the request origin and are rate limited. Every request is strictly validated, unknown fields are rejected, and every route checks the user role.',
          ],
        },
      ],
    },
    conclusion: {
      bullets: [
        'API reference generated from the validation schemas',
        'One error format, no internal details',
        `${T.total} automated tests and 369 Postman assertions passing`,
        'Security built into every layer',
      ],
      say: [
        'The platform is documented from its own schemas, tested at every level, and secure by design. That concludes the demo series.',
      ],
      closing: 'Thank you for watching the E-Learning Platform demo series.',
    },
  }),
};
