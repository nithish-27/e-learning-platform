// Guards and the main workflows, run against the mock API.
import { questionsSchema, testCreateSchema } from '@elearn/shared';
import { render, screen, within } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import userEvent from '@testing-library/user-event';
import { createMemoryRouter } from 'react-router';
import { RouterProvider } from 'react-router/dom';
import { describe, expect, it } from 'vitest';
import { secondsLeft } from '../features/tests/student/useCountdown.js';
import { safeReturnPath } from '../hooks/useAuth.js';
import { setAccessToken } from '../lib/apiClient.js';
import { DEMO_ACCOUNTS } from '../test/mockData.js';
import { server } from '../test/setup.js';
import { Providers } from './providers.jsx';
import { routes } from './router.jsx';

const WAIT = { timeout: 5000 };
const find = (role, name) => screen.findByRole(role, { name }, WAIT);

function open(path) {
  setAccessToken(null);
  const router = createMemoryRouter(routes, { initialEntries: [path] });
  render(
    <Providers>
      <RouterProvider router={router} />
    </Providers>,
  );
  return { router, user: userEvent.setup() };
}

async function logIn(user, { email, password }) {
  await user.type(await screen.findByLabelText(/^email/i, {}, WAIT), email);
  await user.type(screen.getByLabelText(/^password/i, { selector: 'input' }), password);
  await user.click(screen.getByRole('button', { name: 'Log in' }));
}

describe('rules', () => {
  it('honours only return paths inside the own area', () => {
    expect(safeReturnPath('/student/tests', 'student')).toBe('/student/tests');
    expect(safeReturnPath('/admin', 'student')).toBe('/student');
    expect(safeReturnPath('//evil.example', 'student')).toBe('/student');
    expect(safeReturnPath('/studentx', 'student')).toBe('/student');
  });

  it('counts down against server time and stops at zero', () => {
    const deadline = new Date(60_000).toISOString();
    expect(secondsLeft(deadline, 0, 0)).toBe(60);
    expect(secondsLeft(deadline, 30_000, 0)).toBe(30);
    expect(secondsLeft(deadline, 0, 90_000)).toBe(0);
  });

  it('asks for a course and for exactly one correct option', () => {
    const create = testCreateSchema.safeParse({ courseId: '', title: 'Quiz', durationMinutes: 5 });
    expect(create.error.issues[0].message).toBe('Choose a course.');
    const option = { text: 'a', isCorrect: false };
    const result = questionsSchema.safeParse({
      questions: [{ text: 'q', options: [option, option] }],
    });
    expect(result.error.issues[0].message).toBe('Mark exactly one option as correct.');
  });
});

describe('workflows', () => {
  it('explains a rate-limited session restore instead of blaming the network', async () => {
    server.use(
      http.post('*/api/v1/auth/refresh', () =>
        HttpResponse.json(
          { error: { code: 'RATE_LIMITED', message: 'Too many requests.', details: [] } },
          { status: 429 },
        ),
      ),
    );
    open('/login');
    expect(
      await screen.findByText('Too many requests. Wait a moment, then retry.', {}, WAIT),
    ).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Retry' })).toBeInTheDocument();
  });

  it('sends a visitor to login, returns them, and forbids the other role', async () => {
    const { router, user } = open('/student/history');
    await logIn(user, DEMO_ACCOUNTS.student);
    await find('heading', /history/i);
    expect(router.state.location.pathname).toBe('/student/history');

    await router.navigate('/admin');
    await screen.findByText(/do not have access|not allowed|permission/i, {}, WAIT);
  }, 20_000);

  it('lets a student take a test and see the result', async () => {
    const { router, user } = open('/login');
    await logIn(user, DEMO_ACCOUNTS.student);
    await find('heading', /hello/i);
    await router.navigate('/student/tests');
    await user.click(await find('button', 'Start Arrays check'));
    const dialog = await find('dialog');
    await user.click(within(dialog).getByRole('button', { name: 'Start test' }));

    await user.click(await find('radio', /push/));
    await user.click(screen.getAllByRole('button', { name: 'Submit' })[0]);
    const confirm = await find('dialog', /submit your answers/i);
    expect(confirm).toHaveTextContent('2 questions not answered');
    await user.click(within(confirm).getByRole('button', { name: 'Submit test' }));

    await screen.findByText(/1 \/ 3|1 of 3/, {}, WAIT);
    expect(router.state.location.pathname).toMatch(/^\/student\/results\//);
  }, 20_000);

  it('validates the course form and creates a course for an admin', async () => {
    const { router, user } = open('/login');
    await logIn(user, DEMO_ACCOUNTS.admin);
    await find('heading', 'Dashboard');
    await router.navigate('/admin/courses/new');
    const title = await screen.findByLabelText(/^title/i, {}, WAIT);
    const save = screen.getByRole('button', { name: /^(create|save)/i });
    await user.click(save);
    expect(title).toHaveAttribute('aria-invalid', 'true');

    await user.type(title, 'Testing basics');
    await user.type(screen.getByLabelText(/^description/i), 'How to write useful tests.');
    await user.click(save);
    await find('heading', 'Testing basics');
    expect(router.state.location.pathname).toMatch(/^\/admin\/courses\/[a-f\d]{24}$/);
  }, 20_000);
});
