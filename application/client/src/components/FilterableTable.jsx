// A titled DataTable with a search box and an optional status filter. The lists only page on the
// server, so filtering runs over `allRows` (see useAllRows).
// shortcut: no filters once a list outgrows one page of 100, add query parameters to the API then.
import { useState } from 'react';
import { DataTable } from './DataTable.jsx';

// search: { label, of(row) }. status: { label, options: [[value, text]], of(row) }.
// scope: narrows allRows the way the server already narrowed `rows`.
export function FilterableTable({ allRows, search, status, scope, rows, meta, ...table }) {
  const [text, setText] = useState('');
  const [choice, setChoice] = useState('');
  const needle = text.trim().toLowerCase();
  const matches =
    allRows && (needle || choice)
      ? allRows.filter(
          (row) =>
            (!scope || scope(row)) &&
            search.of(row).toLowerCase().includes(needle) &&
            (!choice || status.of(row) === choice),
        )
      : null;

  const filters = allRows && (
    <div className="flex flex-wrap items-center gap-2">
      <input
        type="search"
        className="input input-sm w-56 max-w-full"
        aria-label={search.label}
        placeholder={search.label}
        value={text}
        onChange={(event) => setText(event.currentTarget.value)}
      />
      {status && (
        <select
          className="select select-sm w-44"
          aria-label={status.label}
          value={choice}
          onChange={(event) => setChoice(event.currentTarget.value)}
        >
          <option value="">All statuses</option>
          {status.options.map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
      )}
    </div>
  );

  return (
    <DataTable
      {...table}
      action={filters}
      rows={matches ?? rows}
      meta={matches ? undefined : meta}
      emptyText={matches ? 'No matches.' : undefined}
    />
  );
}
