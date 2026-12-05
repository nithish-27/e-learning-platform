// Table with server-side paging. `stack` turns rows into cards on phones; otherwise it scrolls.
import { IconChevronLeft, IconChevronRight } from '@tabler/icons-react';
import { SectionCard } from './Summary.jsx';

export function Pager({ meta, onPageChange }) {
  if (!meta) return null;
  const pages = Math.ceil(meta.total / meta.pageSize);
  if (meta.page > 1 && meta.page > pages) {
    return (
      <div className="flex flex-wrap items-center justify-center gap-3 text-sm">
        <p>There is nothing on page {meta.page}.</p>
        <button type="button" className="link link-primary" onClick={() => onPageChange(1)}>
          Go to page 1
        </button>
      </div>
    );
  }
  if (pages < 2) return null;
  // First, last and the neighbours of the current page; gaps become an ellipsis.
  const shown = Array.from({ length: pages }, (_, i) => i + 1).filter(
    (page) => page === 1 || page === pages || Math.abs(page - meta.page) <= 1,
  );
  const step = (label, to, Icon) => (
    <button
      type="button"
      className="btn btn-sm btn-ghost btn-square"
      aria-label={label}
      disabled={to < 1 || to > pages}
      onClick={() => onPageChange(to)}
    >
      <Icon size={16} aria-hidden />
    </button>
  );
  return (
    <nav aria-label="Pagination" className="flex flex-wrap items-center justify-center gap-1">
      {step('previous page', meta.page - 1, IconChevronLeft)}
      {shown.map((page, i) => (
        <span key={page} className="flex items-center gap-1">
          {i > 0 && page - shown[i - 1] > 1 && <span className="text-muted px-1">…</span>}
          <button
            type="button"
            className={`btn btn-sm btn-square ${page === meta.page ? 'btn-primary' : 'btn-ghost'}`}
            aria-label={`Page ${page}`}
            aria-current={page === meta.page ? 'page' : undefined}
            onClick={() => onPageChange(page)}
          >
            {page}
          </button>
        </span>
      ))}
      {step('next page', meta.page + 1, IconChevronRight)}
    </nav>
  );
}

// columns: [{ key, label, render?(row) }]. rowKey: field name or function.
export function DataTable({
  label,
  columns,
  rows,
  rowKey = 'id',
  stack = false,
  meta,
  onPageChange,
  title,
  action,
  emptyText,
}) {
  const keyOf = typeof rowKey === 'function' ? rowKey : (row) => row[rowKey];
  const table = (
    <table aria-label={label} className={`data-table table ${stack ? 'stack' : 'min-w-[40rem]'}`}>
      <thead>
        <tr>
          {columns.map((column) => (
            <th key={column.key}>{column.label}</th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.map((row) => (
          <tr key={keyOf(row)}>
            {columns.map((column) => (
              <td key={column.key} data-label={column.label}>
                {column.render ? column.render(row) : row[column.key]}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
  return (
    <div className="flex flex-col gap-4">
      {title ? (
        <SectionCard title={title} action={action} className="overflow-x-auto">
          {table}
          {emptyText && rows.length === 0 && (
            <p role="status" className="text-muted p-5 text-center text-sm">
              {emptyText}
            </p>
          )}
        </SectionCard>
      ) : (
        <div className="surface overflow-x-auto">{table}</div>
      )}
      <Pager meta={meta} onPageChange={onPageChange} />
    </div>
  );
}
