// Student catalogue, course detail, enrollment, my courses and dashboard.
import { screen, waitFor, within } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import { describe, expect, it } from 'vitest';
import { mockId } from '../../test/mockData.js';
import {
  emptyList,
  failWith,
  find,
  findText,
  networkError,
  renderApp,
} from '../../test/renderApp.jsx';
import { server } from '../../test/setup.js';

const JS = mockId(10);
const REACT = mockId(11);
const DB = mockId(12);

describe('catalogue', () => {
  it('lists enabled courses only, marking the enrolled one', async () => {
    renderApp('/student/courses', { as: 'student' });
    const js = await find('link', /JavaScript Basics/);
    expect(within(js).getByText('Enrolled')).toBeInTheDocument();
    expect(js).toHaveAttribute('href', `/student/courses/${JS}`);
    const react = screen.getByRole('link', { name: /React Fundamentals/ });
    expect(within(react).queryByText('Enrolled')).not.toBeInTheDocument();
    expect(screen.queryByText('Database Design')).not.toBeInTheDocument();
  });

  it('shows the empty state', async () => {
    emptyList('/courses');
    renderApp('/student/courses', { as: 'student' });
    expect(await findText('No courses available.')).toBeInTheDocument();
  });

  it('shows a network error with Retry, and Retry recovers', async () => {
    networkError('get', '/courses');
    const { user } = renderApp('/student/courses', { as: 'student' });
    expect(
      await screen.findByText(
        'Could not reach the server. Check your connection and try again.',
        {},
        { timeout: 8000 },
      ),
    ).toBeInTheDocument();
    server.resetHandlers();
    await user.click(screen.getByRole('button', { name: 'Retry' }));
    expect(await find('link', /React Fundamentals/)).toBeInTheDocument();
  }, 15_000);
});

describe('course detail and enrollment', () => {
  it('shows progress and a link to tests for an enrolled course', async () => {
    renderApp(`/student/courses/${JS}`, { as: 'student' });
    expect(await find('heading', 'JavaScript Basics')).toBeInTheDocument();
    expect(screen.getByText('1 of 2 tests')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'View tests' })).toHaveAttribute(
      'href',
      '/student/tests',
    );
    expect(screen.queryByRole('button', { name: 'Enroll' })).not.toBeInTheDocument();
  });

  it('enrolls in a course and then shows the enrolled state', async () => {
    const { user } = renderApp(`/student/courses/${REACT}`, { as: 'student' });
    await user.click(await find('button', 'Enroll'));
    expect(await findText('Enrolled. Your tests are under Tests.')).toBeInTheDocument();
    expect(await find('link', 'View tests')).toBeInTheDocument();
    expect(screen.getByText('No tests yet')).toBeInTheDocument();
  });

  it('refreshes to the enrolled state when the server says already enrolled', async () => {
    server.use(
      http.post('*/api/v1/courses/:id/enrollments', () =>
        HttpResponse.json(
          {
            error: {
              code: 'ALREADY_ENROLLED',
              message: 'You are already enrolled in this course.',
              details: [],
            },
          },
          { status: 409 },
        ),
      ),
    );
    const { user } = renderApp(`/student/courses/${REACT}`, { as: 'student' });
    await user.click(await find('button', 'Enroll'));
    expect(await findText('You are already enrolled in this course.')).toBeInTheDocument();
  });

  it('explains when the course disappeared before enrolling', async () => {
    failWith('post', '/courses/:id/enrollments', 404, 'NOT_FOUND', 'Gone');
    const { user } = renderApp(`/student/courses/${REACT}`, { as: 'student' });
    await user.click(await find('button', 'Enroll'));
    expect(await findText('This course is no longer available.')).toBeInTheDocument();
  });

  it('hides a disabled course from a student who is not enrolled', async () => {
    renderApp(`/student/courses/${DB}`, { as: 'student' });
    expect(await findText('We could not find that page.')).toBeInTheDocument();
  });
});

describe('my courses', () => {
  it('lists enrolled courses with progress', async () => {
    renderApp('/student/my-courses', { as: 'student' });
    const card = await find('link', /JavaScript Basics/);
    expect(within(card).getByText('1 of 2 tests')).toBeInTheDocument();
    expect(within(card).getByRole('progressbar')).toHaveAttribute('aria-valuenow', '50');
  });

  it('marks a course that became unavailable', async () => {
    server.use(
      http.get('*/api/v1/me/courses', () =>
        HttpResponse.json({
          data: [
            {
              id: DB,
              title: 'Database Design',
              thumbnailUrl: null,
              available: false,
              enrolledAt: new Date().toISOString(),
              progress: { completed: 0, total: 0, percent: null },
            },
          ],
          meta: { page: 1, pageSize: 20, total: 1 },
        }),
      ),
    );
    renderApp('/student/my-courses', { as: 'student' });
    const card = await find('link', /Database Design/);
    expect(within(card).getByText('Unavailable')).toBeInTheDocument();
    expect(within(card).getByText('No tests yet')).toBeInTheDocument();
  });

  it('shows the empty state with a link to the catalogue', async () => {
    emptyList('/me/courses');
    renderApp('/student/my-courses', { as: 'student' });
    expect(await findText('Not enrolled yet.')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /browse courses/i })).toHaveAttribute(
      'href',
      '/student/courses',
    );
  });
});

describe('student dashboard', () => {
  it('shows counts, progress and latest results', async () => {
    renderApp('/student', { as: 'student' });
    expect(await find('heading', 'Hello, Asha Rao')).toBeInTheDocument();
    expect(await findText('Enrolled courses')).toBeInTheDocument();
    expect(screen.getByText('Completed tests')).toBeInTheDocument();
    expect(screen.getByText('1 of 2 tests')).toBeInTheDocument();
    const results = screen.getByRole('table', { name: 'Latest results' });
    expect(within(results).getByText('Functions quiz')).toBeInTheDocument();
    expect(within(results).getByText('1 / 2')).toBeInTheDocument();
  });

  it('greets a new student with the empty state', async () => {
    server.use(
      http.get('*/api/v1/me/dashboard', () =>
        HttpResponse.json({
          data: { enrolledCount: 0, completedTests: 0, courses: [], latestResults: [] },
        }),
      ),
    );
    renderApp('/student', { as: 'student' });
    expect(await findText('Start by browsing courses.')).toBeInTheDocument();
  });

  it('shows an error when the dashboard fails', async () => {
    failWith('get', '/me/dashboard', 500);
    renderApp('/student', { as: 'student' });
    await waitFor(
      () => expect(screen.getByText('Something went wrong. Try again.')).toBeInTheDocument(),
      { timeout: 8000 },
    );
  }, 15_000);
});
