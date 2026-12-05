// Admin test management: list, create, edit, question builder, status, delete and dashboard.
import { screen, waitFor, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { mockId } from '../../../test/mockData.js';
import { emptyList, failWith, find, findText, renderApp, WAIT } from '../../../test/renderApp.jsx';

const FUNCTIONS = mockId(30);
const ARRAYS = mockId(31);
const HOOKS = mockId(32);

describe('test list', () => {
  it('lists tests with course, question count, duration and status', async () => {
    renderApp('/admin/tests', { as: 'admin' });
    const table = await find('table', 'Tests');
    const arrays = within(table).getByRole('row', { name: /Arrays check/ });
    expect(within(arrays).getByText('JavaScript Basics')).toBeInTheDocument();
    expect(within(arrays).getByText('10 min')).toBeInTheDocument();
    expect(within(arrays).getByRole('switch', { name: /Arrays check/ })).toBeChecked();
    const hooks = within(table).getByRole('row', { name: /Hooks quiz/ });
    expect(within(hooks).getByText('No questions')).toBeInTheDocument();
    expect(within(hooks).getByText('Add a question to activate.')).toBeInTheDocument();
    expect(within(hooks).getByRole('switch', { name: /Hooks quiz/ })).toBeDisabled();
  });

  it('filters by course', async () => {
    const { user, router } = renderApp('/admin/tests', { as: 'admin' });
    await find('table', 'Tests');
    await user.selectOptions(screen.getByRole('combobox', { name: 'Course' }), mockId(11));
    await waitFor(() => expect(router.state.location.search).toContain(`courseId=${mockId(11)}`));
    await waitFor(() => expect(screen.queryByText('Arrays check')).not.toBeInTheDocument(), WAIT);
    expect(screen.getByText('Hooks quiz')).toBeInTheDocument();
  });

  it('shows the empty state', async () => {
    emptyList('/admin/tests');
    renderApp('/admin/tests', { as: 'admin' });
    expect(await findText('No tests yet.')).toBeInTheDocument();
  });

  it('shows an error with Retry when the list fails', async () => {
    failWith('get', '/admin/tests', 500);
    renderApp('/admin/tests', { as: 'admin' });
    expect(await find('button', 'Retry')).toBeInTheDocument();
  });

  it('deactivates after confirmation', async () => {
    const { user } = renderApp('/admin/tests', { as: 'admin' });
    const table = await find('table', 'Tests');
    await user.click(within(table).getByRole('switch', { name: /Arrays check/ }));
    expect(await findText('Deactivate "Arrays check"?')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Deactivate test' }));
    expect(await findText('Test deactivated.')).toBeInTheDocument();
    await waitFor(() =>
      expect(screen.getByRole('switch', { name: /Arrays check/ })).not.toBeChecked(),
    );
  });

  it('deletes after confirmation', async () => {
    const { user } = renderApp('/admin/tests', { as: 'admin' });
    const table = await find('table', 'Tests');
    const row = within(table).getByRole('row', { name: /Hooks quiz/ });
    await user.click(within(row).getByRole('button', { name: 'Delete' }));
    expect(await findText('Delete "Hooks quiz"?')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Delete test' }));
    expect(await findText('Test deleted.')).toBeInTheDocument();
    await waitFor(() => expect(screen.queryByText('Hooks quiz')).not.toBeInTheDocument());
  });

  it('reports a test that another admin already deleted', async () => {
    failWith('delete', `/admin/tests/${HOOKS}`, 404, 'NOT_FOUND', 'Not found');
    const { user } = renderApp('/admin/tests', { as: 'admin' });
    const table = await find('table', 'Tests');
    const row = within(table).getByRole('row', { name: /Hooks quiz/ });
    await user.click(within(row).getByRole('button', { name: 'Delete' }));
    await user.click(await find('button', 'Delete test'));
    expect(await findText('This test was already deleted.')).toBeInTheDocument();
  });
});

describe('create test', () => {
  it('validates course, title and duration', async () => {
    const { user } = renderApp('/admin/tests/new', { as: 'admin' });
    await user.click(await find('button', 'Create and add questions'));
    expect(await findText('Choose a course.')).toBeInTheDocument();
    expect(screen.getByText('Duration must be a whole number from 1 to 300.')).toBeInTheDocument();
    await user.type(screen.getByLabelText(/^duration/i), '301');
    await user.click(screen.getByRole('button', { name: 'Create and add questions' }));
    expect(screen.getByText('Duration must be a whole number from 1 to 300.')).toBeInTheDocument();
  });

  it('creates a test and opens its question builder', async () => {
    const { user, router } = renderApp('/admin/tests/new', { as: 'admin' });
    await user.selectOptions(await find('combobox', 'Course'), mockId(11));
    await user.type(screen.getByLabelText(/^title/i), 'State quiz');
    await user.type(screen.getByLabelText(/^duration/i), '20');
    await user.click(screen.getByRole('button', { name: 'Create and add questions' }));
    expect(await findText('Test created. Add its questions.')).toBeInTheDocument();
    await waitFor(() => expect(router.state.location.pathname).toMatch(/\/questions$/));
    expect(await find('heading', 'Questions: State quiz')).toBeInTheDocument();
    expect(screen.getByText('Add the first question.')).toBeInTheDocument();
  });

  it('asks for a course first when none exist', async () => {
    emptyList('/admin/courses');
    renderApp('/admin/tests/new', { as: 'admin' });
    expect(await findText('Create a course first.')).toBeInTheDocument();
  });
});

describe('edit test', () => {
  it('saves a new title', async () => {
    const { user } = renderApp(`/admin/tests/${ARRAYS}/edit`, { as: 'admin' });
    const title = await screen.findByLabelText(/^title/i, {}, WAIT);
    expect(screen.getByRole('button', { name: 'Save' })).toBeDisabled();
    await user.clear(title);
    await user.type(title, 'Arrays check 2');
    await user.click(screen.getByRole('button', { name: 'Save' }));
    expect(await findText('Test saved.')).toBeInTheDocument();
  });

  it('locks the duration once students have started', async () => {
    renderApp(`/admin/tests/${FUNCTIONS}/edit`, { as: 'admin' });
    const duration = await screen.findByLabelText(/^duration/i, {}, WAIT);
    expect(duration).toHaveAttribute('readonly');
    expect(screen.getByText('Locked: students have already started this test.')).toBeVisible();
    expect(screen.getByLabelText('Course')).toHaveAttribute('readonly');
  });

  it('cannot activate a test without questions', async () => {
    renderApp(`/admin/tests/${HOOKS}/edit`, { as: 'admin' });
    expect(await findText('Add a question to activate.')).toBeInTheDocument();
    expect(screen.getByRole('switch', { name: /Hooks quiz/ })).toBeDisabled();
  });

  it('shows not found for an unknown test', async () => {
    renderApp(`/admin/tests/${mockId(99)}/edit`, { as: 'admin' });
    expect(await findText('We could not find that page.')).toBeInTheDocument();
  });
});

describe('question builder', () => {
  it('requires text, option text and exactly one correct option', async () => {
    const { user } = renderApp(`/admin/tests/${HOOKS}/questions`, { as: 'admin' });
    await user.click(await find('button', 'Add question'));
    expect(screen.getByText('Unsaved changes. Save before changing the status.')).toBeVisible();
    await user.click(screen.getByRole('button', { name: 'Save' }));
    expect(await findText('Question text is required.')).toBeInTheDocument();
    expect(screen.getAllByText('Option text is required.').length).toBeGreaterThan(0);
    expect(screen.getByText('Mark exactly one option as correct.')).toBeInTheDocument();
    expect(screen.getByText('Fix question 1.')).toBeInTheDocument();
  });

  it('saves questions, then activates the test', async () => {
    const { user } = renderApp(`/admin/tests/${HOOKS}/questions`, { as: 'admin' });
    await user.click(await find('button', 'Add question'));
    await user.type(screen.getByLabelText('Question 1 text'), 'Which hook holds state?');
    await user.type(screen.getByLabelText('Question 1, option 1'), 'useState');
    await user.type(screen.getByLabelText('Question 1, option 2'), 'useMemo');
    await user.click(screen.getByLabelText('Option 1 of question 1 is correct'));
    expect(screen.getByRole('button', { name: 'Activate' })).toBeDisabled();
    await user.click(screen.getByRole('button', { name: 'Save' }));
    expect(await findText('Questions saved.')).toBeInTheDocument();
    expect(await findText('All changes saved.')).toBeInTheDocument();
    const activate = screen.getByRole('button', { name: 'Activate' });
    await waitFor(() => expect(activate).toBeEnabled());
    await user.click(activate);
    expect(await findText('Test activated.')).toBeInTheDocument();
  });

  it('removes and reorders questions', async () => {
    const { user } = renderApp(`/admin/tests/${ARRAYS}/questions`, { as: 'admin' });
    const first = await screen.findByLabelText('Question 1 text', {}, WAIT);
    const firstText = first.value;
    expect(screen.getByLabelText('Move question 1 up')).toBeDisabled();
    await user.click(screen.getByLabelText('Move question 1 down'));
    expect(screen.getByLabelText('Question 2 text')).toHaveValue(firstText);
    await user.click(screen.getByLabelText('Remove question 3'));
    await user.click(await find('button', 'Remove question'));
    await waitFor(() => expect(screen.queryByLabelText('Question 3 text')).not.toBeInTheDocument());
  });

  it('is read-only when students have started the test', async () => {
    renderApp(`/admin/tests/${FUNCTIONS}/questions`, { as: 'admin' });
    expect(
      await findText('Students have already started this test, so its questions are read-only.'),
    ).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Add question' })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Save' })).not.toBeInTheDocument();
  });

  it('shows the server error when saving fails', async () => {
    failWith(
      'put',
      `/admin/tests/${ARRAYS}/questions`,
      409,
      'TEST_LOCKED',
      'Questions are locked.',
    );
    const { user } = renderApp(`/admin/tests/${ARRAYS}/questions`, { as: 'admin' });
    const text = await screen.findByLabelText('Question 1 text', {}, WAIT);
    await user.type(text, '?');
    await user.click(screen.getByRole('button', { name: 'Save' }));
    expect(await findText('Questions are locked.')).toBeInTheDocument();
  });
});

describe('admin dashboard', () => {
  it('shows totals and recent activity', async () => {
    renderApp('/admin', { as: 'admin' });
    expect(await find('heading', 'Dashboard')).toBeInTheDocument();
    const submissions = await find('table', 'Recent submissions');
    for (const label of ['Students', 'Courses', 'Tests', 'Attempts']) {
      expect(within(screen.getByRole('main')).getByText(label)).toBeInTheDocument();
    }
    expect(within(submissions).getByText('Functions quiz')).toBeInTheDocument();
    expect(within(submissions).getByText('1 / 2')).toBeInTheDocument();
    const enrollments = screen.getByRole('table', { name: 'Recent enrollments' });
    expect(within(enrollments).getByText('Asha Rao')).toBeInTheDocument();
  });

  it('shows an error when statistics fail', async () => {
    failWith('get', '/admin/stats', 500);
    renderApp('/admin', { as: 'admin' });
    expect(await find('button', 'Retry')).toBeInTheDocument();
  });
});
