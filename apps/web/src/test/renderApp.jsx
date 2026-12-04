// Renders the whole app at a path against the mock API, as a visitor, the student or the admin.
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse, delay } from 'msw';
import { createMemoryRouter } from 'react-router';
import { RouterProvider } from 'react-router/dom';
import { Providers } from '../app/providers.jsx';
import { routes } from '../app/router.jsx';
import { setAccessToken } from '../lib/apiClient.js';
import { mockId } from './mockData.js';
import { server } from './setup.js';

export const WAIT = { timeout: 5000 };
// Seeded users in mockData.js. The mock keeps "the refresh cookie" under this key.
const SESSION = { admin: mockId(1), student: mockId(2) };

export function renderApp(path, { as } = {}) {
  setAccessToken(null);
  if (as) localStorage.setItem('elearn-mock-session', SESSION[as]);
  const router = createMemoryRouter(routes, { initialEntries: [path] });
  render(
    <Providers>
      <RouterProvider router={router} />
    </Providers>,
  );
  return { router, user: userEvent.setup() };
}

export const find = (role, name) => screen.findByRole(role, { name }, WAIT);
export const findText = (text) => screen.findByText(text, {}, WAIT);

// Replaces one endpoint: a fixed error, an empty list, or a request that never answers.
export function failWith(method, path, status, code = 'INTERNAL_ERROR', message = 'Boom') {
  server.use(
    http[method](`*/api/v1${path}`, () =>
      HttpResponse.json({ error: { code, message, details: [] } }, { status }),
    ),
  );
}
export function networkError(method, path) {
  server.use(http[method](`*/api/v1${path}`, () => HttpResponse.error()));
}
export function emptyList(path) {
  server.use(
    http.get(`*/api/v1${path}`, () =>
      HttpResponse.json({ data: [], meta: { page: 1, pageSize: 20, total: 0 } }),
    ),
  );
}
export function neverAnswer(method, path) {
  server.use(http[method](`*/api/v1${path}`, () => delay('infinite')));
}
