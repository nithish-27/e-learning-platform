import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expect, test } from 'vitest';
import { FilterableTable } from './FilterableTable.jsx';

const rows = [
  { id: '1', title: 'JavaScript', status: 'on' },
  { id: '2', title: 'Databases', status: 'off' },
];

test('searches and filters over every row, then restores the page', async () => {
  const user = userEvent.setup();
  render(
    <FilterableTable
      title="All"
      label="Things"
      columns={[{ key: 'title', label: 'Title' }]}
      rows={[rows[0]]}
      allRows={rows}
      search={{ label: 'Search', of: (r) => r.title }}
      status={{ label: 'Status', options: [['off', 'Off']], of: (r) => r.status }}
    />,
  );
  const search = screen.getByRole('searchbox', { name: 'Search' });

  await user.type(search, 'data');
  expect(screen.getByRole('cell', { name: 'Databases' })).toBeTruthy();
  expect(screen.queryByRole('cell', { name: 'JavaScript' })).toBeNull();

  await user.type(search, 'zzz');
  expect(screen.getByRole('status').textContent).toBe('No matches.');

  await user.clear(search);
  expect(screen.getByRole('cell', { name: 'JavaScript' })).toBeTruthy();
  await user.selectOptions(screen.getByRole('combobox', { name: 'Status' }), 'off');
  expect(screen.getByRole('cell', { name: 'Databases' })).toBeTruthy();
  expect(screen.queryByRole('cell', { name: 'JavaScript' })).toBeNull();
});
