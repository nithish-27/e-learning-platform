// Shared components: status labels, progress, page states, paging, review marks and the timer.
import { MantineProvider } from '@mantine/core';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';
import { describe, expect, it, vi } from 'vitest';
import { CountdownTimer } from '../features/tests/student/components/CountdownTimer.jsx';
import { secondsLeft } from '../features/tests/student/useCountdown.js';
import { ApiError } from '../lib/apiClient.js';
import { ReviewOption } from './AnswerOption.jsx';
import { Pager } from './DataTable.jsx';
import { ProgressBar } from './ProgressBar.jsx';
import { StateBoundary } from './StateBoundary.jsx';
import { StatusBadge } from './StatusBadge.jsx';

const show = (ui) =>
  render(
    <MantineProvider>
      <MemoryRouter>{ui}</MemoryRouter>
    </MantineProvider>,
  );

describe('StatusBadge', () => {
  it.each([
    ['not_started', 'Not started'],
    ['in_progress', 'In progress'],
    ['submitted', 'Submitted'],
    ['expired', 'Expired'],
    ['unavailable', 'Unavailable'],
  ])('labels %s as "%s"', (status, label) => {
    show(<StatusBadge status={status} />);
    expect(screen.getByText(label)).toBeInTheDocument();
  });
});

describe('ProgressBar', () => {
  it('shows completed of total with an accessible bar', () => {
    show(<ProgressBar progress={{ completed: 1, total: 4, percent: 25 }} label="JS" />);
    expect(screen.getByText('1 of 4 tests')).toBeInTheDocument();
    expect(screen.getByRole('progressbar', { name: 'JS: 1 of 4 tests' })).toHaveAttribute(
      'aria-valuenow',
      '25',
    );
  });

  it('says there are no tests when the total is zero', () => {
    show(<ProgressBar progress={{ completed: 0, total: 0, percent: 0 }} />);
    expect(screen.getByText('No tests yet')).toBeInTheDocument();
    expect(screen.queryByRole('progressbar')).not.toBeInTheDocument();
  });
});

describe('StateBoundary', () => {
  it('shows a loading status', () => {
    show(<StateBoundary isPending>content</StateBoundary>);
    expect(screen.getByRole('status', { name: 'Loading' })).toBeInTheDocument();
    expect(screen.queryByText('content')).not.toBeInTheDocument();
  });

  it('shows not found for 404', () => {
    show(<StateBoundary isError error={new ApiError(404, {})} />);
    expect(screen.getByText('We could not find that page.')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Go to home' })).toBeInTheDocument();
  });

  it('shows the error with a working Retry', async () => {
    const retry = vi.fn();
    show(<StateBoundary isError error={new ApiError(500, {})} onRetry={retry} />);
    expect(screen.getByText('Something went wrong. Try again.')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Retry' }));
    expect(retry).toHaveBeenCalledTimes(1);
  });

  it('shows the empty message and action', () => {
    show(
      <StateBoundary isEmpty emptyMessage="No courses yet." emptyAction={<button>New</button>}>
        content
      </StateBoundary>,
    );
    expect(screen.getByText('No courses yet.')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'New' })).toBeInTheDocument();
  });

  it('renders its children on success', () => {
    show(<StateBoundary>content</StateBoundary>);
    expect(screen.getByText('content')).toBeInTheDocument();
  });
});

describe('Pager', () => {
  it('is hidden for a single page', () => {
    const { container } = show(<Pager meta={{ page: 1, pageSize: 20, total: 20 }} />);
    expect(container.querySelector('nav, [aria-label="Page 1"]')).toBeNull();
  });

  it('changes page', async () => {
    const change = vi.fn();
    show(<Pager meta={{ page: 1, pageSize: 20, total: 45 }} onPageChange={change} />);
    await userEvent.click(screen.getByRole('button', { name: 'Page 3' }));
    expect(change).toHaveBeenCalledWith(3);
  });

  it('offers page 1 when the page is past the end', async () => {
    const change = vi.fn();
    show(<Pager meta={{ page: 5, pageSize: 20, total: 21 }} onPageChange={change} />);
    expect(screen.getByText('There is nothing on page 5.')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Go to page 1' }));
    expect(change).toHaveBeenCalledWith(1);
  });
});

describe('ReviewOption', () => {
  it('marks a wrong choice and the correct one in text, not only colour', () => {
    show(
      <>
        <ReviewOption option={{ id: 'a', text: 'shift', isCorrect: false }} selected />
        <ReviewOption option={{ id: 'b', text: 'push', isCorrect: true }} selected={false} />
      </>,
    );
    expect(screen.getByText('Your answer')).toBeInTheDocument();
    expect(screen.getByText('Correct answer')).toBeInTheDocument();
  });

  it('combines both marks when the choice was right', () => {
    show(<ReviewOption option={{ id: 'b', text: 'push', isCorrect: true }} selected />);
    expect(screen.getByText('Your answer, Correct answer')).toBeInTheDocument();
  });
});

describe('countdown', () => {
  it('computes seconds left from the server deadline and clock offset', () => {
    const now = Date.parse('2026-01-01T10:00:00Z');
    expect(secondsLeft('2026-01-01T10:10:00Z', 0, now)).toBe(600);
    expect(secondsLeft('2026-01-01T10:10:00Z', 60_000, now)).toBe(540);
    expect(secondsLeft('2026-01-01T10:00:00.500Z', 0, now)).toBe(1);
    expect(secondsLeft('2026-01-01T09:59:00Z', 0, now)).toBe(0);
  });

  it('renders the clock and announces thresholds', () => {
    const { rerender } = show(<CountdownTimer seconds={301} />);
    expect(screen.getByRole('timer', { name: 'Time remaining 05:01' })).toHaveTextContent('05:01');
    const wrap = (s) => (
      <MantineProvider>
        <CountdownTimer seconds={s} />
      </MantineProvider>
    );
    rerender(wrap(45));
    expect(screen.getByText('Less than 1 minute left')).toBeInTheDocument();
    rerender(wrap(9));
    expect(screen.getByText('10 seconds left')).toBeInTheDocument();
    rerender(wrap(0));
    expect(screen.getByRole('timer')).toHaveTextContent('Time is up');
  });
});
