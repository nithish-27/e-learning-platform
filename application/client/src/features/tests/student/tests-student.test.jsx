// Student test taking: available tests, starting, answering, submitting, results and history.
import { screen, waitFor, within } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import { describe, expect, it } from 'vitest';
import { mockId } from '../../../test/mockData.js';
import { server } from '../../../test/setup.js';
import { emptyList, failWith, find, findText, renderApp, WAIT } from '../../../test/renderApp.jsx';

const FUNCTIONS = mockId(30);
const ARRAYS = mockId(31);
const HOOKS = mockId(32);
const ATTEMPT = mockId(50);

async function startArrays() {
  const app = renderApp('/student/tests', { as: 'student' });
  await app.user.click(await find('button', 'Start Arrays check'));
  const dialog = await find('dialog', 'Start "Arrays check"?');
  expect(dialog).toHaveTextContent('You have 10 minutes. You can take this test once.');
  await app.user.click(within(dialog).getByRole('button', { name: 'Start test' }));
  await find('radio', 'push');
  return app;
}

describe('available tests', () => {
  it('lists open tests to start and finished tests to review', async () => {
    renderApp('/student/tests', { as: 'student' });
    const table = await find('table', 'Available tests');
    expect(within(table).getByRole('button', { name: 'Start Arrays check' })).toBeInTheDocument();
    expect(
      within(table).getByRole('link', { name: 'View result of Functions quiz' }),
    ).toHaveAttribute('href', `/student/results/${ATTEMPT}`);
    expect(within(table).queryByText('Hooks quiz')).not.toBeInTheDocument();
  });

  it('shows the empty state', async () => {
    emptyList('/me/tests');
    renderApp('/student/tests', { as: 'student' });
    expect(await findText('No tests available. Enroll in a course.')).toBeInTheDocument();
  });

  it('does not start the test when the dialog is cancelled', async () => {
    const { user, router } = renderApp('/student/tests', { as: 'student' });
    await user.click(await find('button', 'Start Arrays check'));
    await user.click(within(await find('dialog')).getByRole('button', { name: 'Cancel' }));
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    expect(router.state.location.pathname).toBe('/student/tests');
  });
});

describe('taking a test', () => {
  it('shows the timer and questions without revealing correct answers', async () => {
    await startArrays();
    expect(screen.getByRole('timer')).toHaveAccessibleName(/^Time remaining (09:5\d|10:00)$/);
    expect(screen.getByText('Answered 0 of 3')).toBeInTheDocument();
    expect(screen.getAllByRole('radio')).toHaveLength(8);
    expect(screen.queryByText('Correct answer')).not.toBeInTheDocument();
  });

  it('scores a fully correct submission on the server', async () => {
    const { user, router } = await startArrays();
    await user.click(screen.getByRole('radio', { name: 'push' }));
    await user.click(screen.getByRole('radio', { name: 'A new array' }));
    await user.click(screen.getByRole('radio', { name: '0' }));
    expect(screen.getByText('Answered 3 of 3')).toBeInTheDocument();
    await user.click(screen.getAllByRole('button', { name: 'Submit' })[0]);
    const confirm = await find('dialog', 'Submit your answers?');
    expect(confirm).toHaveTextContent('You cannot change answers after submitting.');
    expect(confirm).not.toHaveTextContent('not answered');
    await user.click(within(confirm).getByRole('button', { name: 'Submit test' }));
    expect(await find('heading', '3 / 3')).toBeInTheDocument();
    expect(screen.getByText('100%')).toBeInTheDocument();
    expect(router.state.location.pathname).toMatch(/^\/student\/results\/[a-f\d]{24}$/);
  }, 20_000);

  it('warns about unanswered questions and scores them as wrong', async () => {
    const { user } = await startArrays();
    await user.click(screen.getByRole('radio', { name: 'shift' }));
    await user.click(screen.getAllByRole('button', { name: 'Submit' })[0]);
    const confirm = await find('dialog', 'Submit your answers?');
    expect(confirm).toHaveTextContent('2 questions not answered');
    await user.click(within(confirm).getByRole('button', { name: 'Submit test' }));
    expect(await find('heading', '0 / 3')).toBeInTheDocument();
    expect(screen.getAllByText('Not answered')).toHaveLength(2);
  }, 20_000);

  it('keeps the answers and offers Retry when the server fails', async () => {
    server.use(
      http.post('*/api/v1/attempts/:id/submit', () =>
        HttpResponse.json({ error: { code: 'INTERNAL_ERROR', message: 'Boom' } }, { status: 500 }),
      ),
    );
    const { user } = await startArrays();
    await user.click(screen.getByRole('radio', { name: 'push' }));
    await user.click(screen.getAllByRole('button', { name: 'Submit' })[0]);
    await user.click(within(await find('dialog')).getByRole('button', { name: 'Submit test' }));
    const alert = await screen.findByRole('alert', { name: 'Not submitted yet' }, WAIT);
    expect(alert).toHaveTextContent('Your answers are kept.');
    expect(screen.getByRole('radio', { name: 'push' })).toBeChecked();
    expect(within(alert).getByRole('button', { name: 'Retry' })).toBeInTheDocument();
  }, 20_000);

  it('shows the expired result when time ran out on the server', async () => {
    const { user, router } = await startArrays();
    server.use(
      http.post('*/api/v1/attempts/:id/submit', () =>
        HttpResponse.json(
          { error: { code: 'ATTEMPT_EXPIRED', message: 'Time expired. Your score is 0.' } },
          { status: 409 },
        ),
      ),
    );
    // The mock attempt stays in progress, so the results page sends us straight back.
    // Record every location, because the current one may already have moved on.
    const visited = [];
    router.subscribe((state) => visited.push(state.location.pathname));
    await user.click(screen.getAllByRole('button', { name: 'Submit' })[0]);
    await user.click(within(await find('dialog')).getByRole('button', { name: 'Submit test' }));
    expect(await findText('Time expired. Score 0.')).toBeInTheDocument();
    await waitFor(
      () => expect(visited).toContainEqual(expect.stringMatching(/^\/student\/results\//)),
      WAIT,
    );
  }, 20_000);

  it('does not start the timer when the attempt URL is opened directly', async () => {
    renderApp(`/student/tests/${ARRAYS}/attempt`, { as: 'student' });
    expect(await find('button', 'Start test')).toBeInTheDocument();
    expect(screen.getByText(/10 minutes, 3 questions/)).toBeInTheDocument();
    expect(screen.queryByRole('timer')).not.toBeInTheDocument();
  });

  it('blocks a second attempt of a finished test', async () => {
    renderApp(`/student/tests/${FUNCTIONS}/attempt`, { as: 'student' });
    expect(await findText('You have already completed this test.')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Start test' })).not.toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'View result' })).toHaveAttribute(
      'href',
      `/student/results/${ATTEMPT}`,
    );
  });

  it('shows not found for an inactive test', async () => {
    renderApp(`/student/tests/${HOOKS}/attempt`, { as: 'student' });
    expect(await findText('We could not find that page.')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Start test' })).not.toBeInTheDocument();
  });

  it('asks to enroll before taking a test of another course', async () => {
    failWith(
      'get',
      `/tests/${HOOKS}`,
      403,
      'NOT_ENROLLED',
      'You must enroll in this course first.',
    );
    renderApp(`/student/tests/${HOOKS}/attempt`, { as: 'student' });
    expect(await find('heading', 'You must enroll first')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Browse courses' })).toBeInTheDocument();
  });
});

describe('results and history', () => {
  it('shows the score with the student and correct answers', async () => {
    renderApp(`/student/results/${ATTEMPT}`, { as: 'student' });
    expect(await find('heading', 'Functions quiz')).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: '1 / 2' })).toBeInTheDocument();
    expect(screen.getByText('50%')).toBeInTheDocument();
    expect(screen.getAllByText(/Your answer/).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/Correct answer/).length).toBeGreaterThan(0);
  });

  it('shows not found for a result that does not exist', async () => {
    renderApp(`/student/results/${mockId(98)}`, { as: 'student' });
    expect(await findText('We could not find that page.')).toBeInTheDocument();
  });

  it('lists finished attempts in history', async () => {
    renderApp('/student/history', { as: 'student' });
    const table = await find('table', 'Test history');
    expect(within(table).getByText('Functions quiz')).toBeInTheDocument();
    expect(
      within(table).getByRole('link', { name: 'View result of Functions quiz' }),
    ).toBeVisible();
  });

  it('shows the empty history', async () => {
    emptyList('/me/attempts');
    renderApp('/student/history', { as: 'student' });
    expect(await findText('No results yet.')).toBeInTheDocument();
  });

  it('shows an error when history fails', async () => {
    failWith('get', '/me/attempts', 500);
    renderApp('/student/history', { as: 'student' });
    expect(await find('button', 'Retry')).toBeInTheDocument();
  });
});
