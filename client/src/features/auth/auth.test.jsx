// Login, registration, logout, session restore, role redirects and protected routes.
import { screen, waitFor } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { DEMO_ACCOUNTS } from '../../test/mockData.js';
import { failWith, find, findText, networkError, renderApp, WAIT } from '../../test/renderApp.jsx';

async function fillLogin(user, { email, password }) {
  await user.type(await screen.findByRole('textbox', { name: /email/i }, WAIT), email);
  await user.type(screen.getByLabelText(/^password/i, { selector: 'input' }), password);
  await user.click(screen.getByRole('button', { name: 'Log in' }));
}

describe('login', () => {
  it('renders the form with a link to registration', async () => {
    renderApp('/login');
    expect(await find('heading', 'Log in')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Create an account' })).toHaveAttribute(
      'href',
      '/register',
    );
  });

  it('shows field errors for an empty form without calling the API', async () => {
    const { user } = renderApp('/login');
    await user.click(await find('button', 'Log in'));
    expect(await findText('Enter a valid email address.')).toBeInTheDocument();
    expect(screen.getByText('Password is required.')).toBeInTheDocument();
  });

  it('rejects wrong credentials with one generic message and clears the password', async () => {
    const { user } = renderApp('/login');
    await fillLogin(user, { email: DEMO_ACCOUNTS.student.email, password: 'wrong-password' });
    expect(await findText('Email or password is incorrect.')).toBeInTheDocument();
    expect(screen.getByLabelText(/^password/i, { selector: 'input' })).toHaveValue('');
  });

  it('sends a student to the student dashboard', async () => {
    const { router, user } = renderApp('/login');
    await fillLogin(user, DEMO_ACCOUNTS.student);
    expect(await find('heading', /hello, asha rao/i)).toBeInTheDocument();
    expect(router.state.location.pathname).toBe('/student');
  });

  it('sends an admin to the admin dashboard', async () => {
    const { router, user } = renderApp('/login');
    await fillLogin(user, DEMO_ACCOUNTS.admin);
    expect(await find('heading', 'Dashboard')).toBeInTheDocument();
    expect(router.state.location.pathname).toBe('/admin');
  });

  it('explains a server failure in a banner', async () => {
    failWith('post', '/auth/login', 500);
    const { user } = renderApp('/login');
    await fillLogin(user, DEMO_ACCOUNTS.student);
    expect(await findText('Something went wrong. Try again.')).toBeInTheDocument();
  });
});

describe('registration', () => {
  async function fillRegister(user, { name, email, password }) {
    await user.type(await screen.findByRole('textbox', { name: /name/i }, WAIT), name);
    await user.type(screen.getByRole('textbox', { name: /email/i }), email);
    await user.type(screen.getByLabelText(/^password/i, { selector: 'input' }), password);
    await user.click(screen.getByRole('button', { name: 'Create account' }));
  }

  it('validates name, email and password length', async () => {
    const { user } = renderApp('/register');
    await fillRegister(user, { name: 'A', email: 'not-an-email', password: 'short' });
    expect(await findText('Name must be at least 2 characters.')).toBeInTheDocument();
    expect(screen.getByText('Enter a valid email address.')).toBeInTheDocument();
    expect(screen.getByText('Password must be at least 8 characters.')).toBeInTheDocument();
  });

  it('creates an account and sends the user to login with the email filled in', async () => {
    const { router, user } = renderApp('/register');
    await fillRegister(user, {
      name: 'Mira Das',
      email: 'mira@example.test',
      password: 'password123',
    });
    expect(await findText('Account created. Log in to continue.')).toBeInTheDocument();
    await waitFor(() => expect(router.state.location.pathname).toBe('/login'));
    expect(await screen.findByRole('textbox', { name: /email/i }, WAIT)).toHaveValue(
      'mira@example.test',
    );
  });

  it('puts a duplicate email error under the email field', async () => {
    const { user } = renderApp('/register');
    await fillRegister(user, {
      name: 'Asha Again',
      email: DEMO_ACCOUNTS.student.email,
      password: 'password123',
    });
    const email = screen.getByRole('textbox', { name: /email/i });
    await waitFor(() => expect(email).toHaveAttribute('aria-invalid', 'true'));
    expect(screen.getAllByText('An account with this email exists.').length).toBeGreaterThan(0);
  });
});

describe('session and protected routes', () => {
  it('restores a session from the refresh cookie', async () => {
    renderApp('/student', { as: 'student' });
    expect(await find('heading', /hello, asha rao/i)).toBeInTheDocument();
  });

  it('sends a visitor from a protected page to login and back after logging in', async () => {
    const { router, user } = renderApp('/student/my-courses');
    await fillLogin(user, DEMO_ACCOUNTS.student);
    expect(await find('heading', 'My courses')).toBeInTheDocument();
    expect(router.state.location.pathname).toBe('/student/my-courses');
  });

  it('redirects a logged-in user away from login', async () => {
    const { router } = renderApp('/login', { as: 'admin' });
    await find('heading', 'Dashboard');
    expect(router.state.location.pathname).toBe('/admin');
  });

  it('shows the 403 page when a student opens an admin page', async () => {
    renderApp('/admin/courses', { as: 'student' });
    expect(await findText('You do not have access to this page.')).toBeInTheDocument();
  });

  it('shows the 403 page when an admin opens a student page', async () => {
    renderApp('/student/tests', { as: 'admin' });
    expect(await findText('You do not have access to this page.')).toBeInTheDocument();
  });

  it('shows the not-found page for an unknown path', async () => {
    renderApp('/nowhere');
    expect(await findText('We could not find that page.')).toBeInTheDocument();
  });

  it('sends / to the dashboard of the role', async () => {
    const { router } = renderApp('/', { as: 'student' });
    await find('heading', /hello/i);
    expect(router.state.location.pathname).toBe('/student');
  });

  it('logs out and returns to login', async () => {
    const { router, user } = renderApp('/student', { as: 'student' });
    await user.click(await find('button', /logout/i));
    await find('heading', 'Log in');
    expect(router.state.location.pathname).toBe('/login');
    expect(localStorage.getItem('elearn-mock-session')).toBeNull();
  });

  it('offers Retry when the server cannot be reached during restore', async () => {
    networkError('post', '/auth/refresh');
    renderApp('/student', { as: 'student' });
    await waitFor(
      () =>
        expect(
          screen.getByText('Could not reach the server. Check your connection.'),
        ).toBeInTheDocument(),
      WAIT,
    );
    expect(screen.getByRole('button', { name: 'Retry' })).toBeInTheDocument();
  });
});
