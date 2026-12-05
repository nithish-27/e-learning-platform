// Admin course management: list, create, edit, status, delete, roster and page states.
import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { mockId } from '../../test/mockData.js';
import { server } from '../../test/setup.js';
import {
  emptyList,
  failWith,
  find,
  findText,
  neverAnswer,
  renderApp,
  WAIT,
} from '../../test/renderApp.jsx';

const JS = mockId(10);
const DB = mockId(12);

describe('course list', () => {
  it('lists courses with status, enrolled count and actions', async () => {
    renderApp('/admin/courses', { as: 'admin' });
    const table = await find('table', 'Courses');
    const row = within(table).getByRole('row', { name: /JavaScript Basics/ });
    expect(within(row).getByRole('switch', { name: 'Enabled: JavaScript Basics' })).toBeChecked();
    expect(within(row).getByRole('cell', { name: '1' })).toBeInTheDocument();
    expect(
      within(table).getByRole('switch', { name: 'Disabled: Database Design' }),
    ).not.toBeChecked();
    expect(within(row).getByRole('link', { name: 'Edit' })).toHaveAttribute(
      'href',
      `/admin/courses/${JS}/edit`,
    );
  });

  it('shows skeletons while loading', async () => {
    neverAnswer('get', '/admin/courses');
    renderApp('/admin/courses', { as: 'admin' });
    expect(await find('status', 'Loading')).toBeInTheDocument();
  });

  it('shows the empty state with a create action', async () => {
    emptyList('/admin/courses');
    renderApp('/admin/courses', { as: 'admin' });
    expect(await findText('No courses yet.')).toBeInTheDocument();
    expect(screen.getAllByRole('link', { name: /new course/i }).length).toBeGreaterThan(0);
  });

  it('shows an error with Retry when loading fails', async () => {
    failWith('get', '/admin/courses', 500);
    renderApp('/admin/courses', { as: 'admin' });
    expect(await findText('Could not load this page')).toBeInTheDocument();
    expect(screen.getByText('Something went wrong. Try again.')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Retry' })).toBeInTheDocument();
  }, 10_000);

  it('enables a disabled course without confirmation', async () => {
    const { user } = renderApp('/admin/courses', { as: 'admin' });
    await user.click(await find('switch', 'Disabled: Database Design'));
    expect(await findText('Course enabled.')).toBeInTheDocument();
    expect(await find('switch', 'Enabled: Database Design')).toBeChecked();
  });

  it('asks before disabling, and keeps the course when cancelled', async () => {
    const { user } = renderApp('/admin/courses', { as: 'admin' });
    await user.click(await find('switch', 'Enabled: JavaScript Basics'));
    const dialog = await find('dialog', 'Disable "JavaScript Basics"?');
    expect(dialog).toHaveTextContent('Hidden from catalogue');
    await user.click(within(dialog).getByRole('button', { name: 'Cancel' }));
    expect(screen.getByRole('switch', { name: 'Enabled: JavaScript Basics' })).toBeChecked();
  });

  it('disables after confirmation', async () => {
    const { user } = renderApp('/admin/courses', { as: 'admin' });
    await user.click(await find('switch', 'Enabled: JavaScript Basics'));
    const dialog = await find('dialog', 'Disable "JavaScript Basics"?');
    await user.click(within(dialog).getByRole('button', { name: 'Disable course' }));
    expect(await findText('Course disabled.')).toBeInTheDocument();
    expect(await find('switch', 'Disabled: JavaScript Basics')).not.toBeChecked();
  });

  it('deletes a course after confirmation', async () => {
    const { user } = renderApp('/admin/courses', { as: 'admin' });
    const table = await find('table', 'Courses');
    const row = within(table).getByRole('row', { name: /React Fundamentals/ });
    await user.click(within(row).getByRole('button', { name: 'Delete' }));
    const dialog = await find('dialog', 'Delete "React Fundamentals"?');
    await user.click(within(dialog).getByRole('button', { name: 'Delete course' }));
    expect(await findText('Course deleted.')).toBeInTheDocument();
    await waitFor(() => expect(screen.queryByText('React Fundamentals')).not.toBeInTheDocument());
  });
});

describe('course form', () => {
  it('validates title and description before sending', async () => {
    const { user } = renderApp('/admin/courses/new', { as: 'admin' });
    await user.type(await screen.findByLabelText(/^title/i, {}, WAIT), 'JS');
    await user.click(screen.getByRole('button', { name: 'Save' }));
    expect(await findText('Title must be at least 3 characters.')).toBeInTheDocument();
    expect(screen.getByText('Description is required.')).toBeInTheDocument();
  });

  it('creates a disabled course by default and opens it', async () => {
    const { router, user } = renderApp('/admin/courses/new', { as: 'admin' });
    await user.type(await screen.findByLabelText(/^title/i, {}, WAIT), 'Testing basics');
    await user.type(screen.getByLabelText(/^description/i), 'Write useful tests.');
    await user.click(screen.getByRole('button', { name: 'Save' }));
    expect(await findText('Course created.')).toBeInTheDocument();
    expect(await find('heading', 'Testing basics')).toBeInTheDocument();
    expect(router.state.location.pathname).toMatch(/^\/admin\/courses\/[a-f\d]{24}$/);
    expect(screen.getByRole('switch', { name: 'Disabled: Testing basics' })).toBeInTheDocument();
  });

  it('shows server field errors under the field', async () => {
    server.use(
      http.post('*/api/v1/admin/courses', () =>
        HttpResponse.json(
          {
            error: {
              code: 'VALIDATION_ERROR',
              message: 'Check the highlighted fields.',
              details: [{ path: 'title', message: 'Title is taken on the server.' }],
            },
          },
          { status: 400 },
        ),
      ),
    );
    const { user } = renderApp('/admin/courses/new', { as: 'admin' });
    await user.type(await screen.findByLabelText(/^title/i, {}, WAIT), 'Valid title');
    await user.type(screen.getByLabelText(/^description/i), 'Valid description.');
    await user.click(screen.getByRole('button', { name: 'Save' }));
    expect(await findText('Title is taken on the server.')).toBeInTheDocument();
    expect(screen.getByText('Check the highlighted fields.')).toBeInTheDocument();
  });

  it('keeps Save disabled until something changes, then saves an edit', async () => {
    const { user } = renderApp(`/admin/courses/${JS}/edit`, { as: 'admin' });
    const title = await screen.findByLabelText(/^title/i, {}, WAIT);
    await waitFor(() => expect(title).toHaveValue('JavaScript Basics'));
    const save = screen.getByRole('button', { name: 'Save' });
    expect(save).toBeDisabled();
    await user.clear(title);
    await user.type(title, 'JavaScript Essentials');
    await user.click(save);
    expect(await findText('Course saved.')).toBeInTheDocument();
    expect(await find('heading', 'JavaScript Essentials')).toBeInTheDocument();
  });
  it('opens the edit form with the latest status after a change in the list', async () => {
    // The detail page caches the course as disabled; the list then enables it.
    const { user } = renderApp(`/admin/courses/${DB}`, { as: 'admin' });
    expect(await find('heading', 'Database Design')).toBeInTheDocument();
    await user.click(screen.getByRole('link', { name: 'Courses' }));
    // The detail page has the same switch and stays on screen while the list route loads,
    // so wait for the list table and act inside it.
    const table = await find('table', 'Courses');
    await user.click(within(table).getByRole('switch', { name: 'Disabled: Database Design' }));
    expect(
      await within(table).findByRole('switch', { name: 'Enabled: Database Design' }, WAIT),
    ).toBeChecked();
    const row = within(table).getByRole('row', { name: /Database Design/ });
    await user.click(within(row).getByRole('link', { name: 'Edit' }));
    const status = await screen.findByLabelText(/^status/i, {}, WAIT);
    expect(status).toHaveValue('enabled');
  });
});

describe('course detail', () => {
  it('shows the description and the enrolled students', async () => {
    renderApp(`/admin/courses/${JS}`, { as: 'admin' });
    expect(await find('heading', 'JavaScript Basics')).toBeInTheDocument();
    const roster = await find('table', 'Enrolled students');
    expect(within(roster).getByText('Asha Rao')).toBeInTheDocument();
    expect(within(roster).getByText('student@example.test')).toBeInTheDocument();
  });

  it('shows the empty roster message', async () => {
    renderApp(`/admin/courses/${DB}`, { as: 'admin' });
    expect(await findText('No students enrolled.')).toBeInTheDocument();
  });

  it('shows not-found for an unknown course', async () => {
    renderApp(`/admin/courses/${mockId(999)}`, { as: 'admin' });
    expect(await findText('We could not find that page.')).toBeInTheDocument();
  });

  it('returns to the list after deleting from the detail page', async () => {
    const { router, user } = renderApp(`/admin/courses/${DB}`, { as: 'admin' });
    await user.click(await find('button', 'Delete'));
    const dialog = await find('dialog', 'Delete "Database Design"?');
    await user.click(within(dialog).getByRole('button', { name: 'Delete course' }));
    await waitFor(() => expect(router.state.location.pathname).toBe('/admin/courses'));
  });
});

describe('thumbnail, paging and unsaved changes', { timeout: 15_000 }, () => {
  // jsdom has no object URLs; the preview only needs a string.
  beforeEach(() => {
    URL.createObjectURL = vi.fn(() => 'blob:preview');
    URL.revokeObjectURL = vi.fn();
  });

  const png = () => new File(['png'], 'thumb.png', { type: 'image/png' });
  // Mantine's FileInput labels a button and keeps the real file input hidden.
  const fileInput = async () => {
    await screen.findByLabelText('Thumbnail', {}, WAIT);
    return document.querySelector('input[type="file"]');
  };

  it('rejects an image of the wrong type before uploading', async () => {
    renderApp(`/admin/courses/${JS}/edit`, { as: 'admin' });
    // The picker's accept filter would hide the file; a drop or "all files" choice does not.
    const user = userEvent.setup({ applyAccept: false });
    await user.upload(await fileInput(), new File(['gif'], 'a.gif', { type: 'image/gif' }));
    expect(await findText('Use a JPEG, PNG or WebP image.')).toBeInTheDocument();
  });

  it('rejects an image larger than 2 MB', async () => {
    const { user } = renderApp(`/admin/courses/${JS}/edit`, { as: 'admin' });
    const input = await fileInput();
    const big = new File([new Uint8Array(2 * 1024 * 1024 + 1)], 'big.png', { type: 'image/png' });
    await user.upload(input, big);
    expect(await findText('The image must be 2 MB or smaller.')).toBeInTheDocument();
  });

  it('uploads a chosen image with the save and shows a preview', async () => {
    // jsdom's File cannot be parsed back out of a multipart body in Node, so the route only
    // records what arrived. The API tests cover the server side of the upload.
    const uploads = [];
    server.use(
      http.put('*/api/v1/admin/courses/:id/thumbnail', ({ request, params }) => {
        uploads.push({ id: params.id, type: request.headers.get('content-type') });
        return HttpResponse.json({ data: { id: params.id, thumbnailUrl: '/uploads/x.webp' } });
      }),
    );
    const { user, router } = renderApp(`/admin/courses/${JS}/edit`, { as: 'admin' });
    const input = await fileInput();
    await user.upload(input, png());
    expect(screen.getByAltText('Preview of the chosen image')).toHaveAttribute(
      'src',
      'blob:preview',
    );
    await user.click(screen.getByRole('button', { name: 'Save' }));
    expect(await findText('Course saved.')).toBeInTheDocument();
    await waitFor(() => expect(router.state.location.pathname).toBe(`/admin/courses/${JS}`));
    expect(uploads).toEqual([{ id: JS, type: expect.stringMatching(/^multipart\/form-data/) }]);
  });

  it('keeps the course saved when only the image upload fails', async () => {
    failWith('put', `/admin/courses/${JS}/thumbnail`, 400, 'VALIDATION_ERROR', 'Bad image.');
    const { user } = renderApp(`/admin/courses/${JS}/edit`, { as: 'admin' });
    await user.upload(await fileInput(), png());
    await user.click(screen.getByRole('button', { name: 'Save' }));
    expect(await findText('Course saved. Image not uploaded: Bad image.')).toBeInTheDocument();
  });

  it('asks before leaving a form with unsaved changes', async () => {
    const { user, router } = renderApp(`/admin/courses/${JS}/edit`, { as: 'admin' });
    const title = await screen.findByLabelText(/^title/i, {}, WAIT);
    await user.type(title, ' changed');
    await router.navigate('/admin/tests');
    const dialog = await find('dialog', 'Leave without saving?');
    await user.click(within(dialog).getByRole('button', { name: 'Cancel' }));
    await waitFor(() => expect(router.state.location.pathname).toBe(`/admin/courses/${JS}/edit`));
    await router.navigate('/admin/tests');
    await user.click(within(await find('dialog')).getByRole('button', { name: 'Leave page' }));
    await waitFor(() => expect(router.state.location.pathname).toBe('/admin/tests'));
  });

  it('pages through the list with the page number in the URL', async () => {
    server.use(
      http.get('*/api/v1/admin/courses', ({ request }) => {
        const page = Number(new URL(request.url).searchParams.get('page')) || 1;
        const course = (n) => ({
          id: mockId(500 + n),
          title: `Course ${n}`,
          description: 'x',
          status: 'enabled',
          thumbnailUrl: null,
          enrolledCount: 0,
          createdAt: '2026-01-01T00:00:00.000Z',
          updatedAt: '2026-01-01T00:00:00.000Z',
        });
        return HttpResponse.json({
          data: [course(page)],
          meta: { page, pageSize: 1, total: 3 },
        });
      }),
    );
    const { user, router } = renderApp('/admin/courses', { as: 'admin' });
    expect(await findText('Course 1')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Page 2' }));
    expect(await findText('Course 2')).toBeInTheDocument();
    expect(router.state.location.search).toBe('?page=2');
    await user.click(screen.getByRole('button', { name: 'Page 1' }));
    expect(await findText('Course 1')).toBeInTheDocument();
    expect(router.state.location.search).toBe('');
  });
});
