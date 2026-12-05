// Table with server-side paging. `stack` turns rows into cards on phones; otherwise it scrolls.
import { Anchor, Group, Pagination, Stack, Table, Text } from '@mantine/core';
import classes from './DataTable.module.css';

export function Pager({ meta, onPageChange }) {
  if (!meta) return null;
  const pages = Math.ceil(meta.total / meta.pageSize);
  if (meta.page > 1 && meta.page > pages) {
    return (
      <Group justify="center">
        <Text size="sm">There is nothing on page {meta.page}.</Text>
        <Anchor component="button" type="button" size="sm" onClick={() => onPageChange(1)}>
          Go to page 1
        </Anchor>
      </Group>
    );
  }
  if (pages < 2) return null;
  return (
    <Pagination
      total={pages}
      value={meta.page}
      onChange={onPageChange}
      getControlProps={(control) => ({ 'aria-label': `${control} page` })}
      getItemProps={(page) => ({ 'aria-label': `Page ${page}` })}
      style={{ alignSelf: 'center' }}
    />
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
}) {
  const keyOf = typeof rowKey === 'function' ? rowKey : (row) => row[rowKey];
  return (
    <Stack>
      <Table.ScrollContainer minWidth={stack ? 0 : 640} type="native">
        <Table
          aria-label={label}
          verticalSpacing="sm"
          highlightOnHover
          className={stack ? classes.stack : undefined}
        >
          <Table.Thead>
            <Table.Tr>
              {columns.map((column) => (
                <Table.Th key={column.key}>{column.label}</Table.Th>
              ))}
            </Table.Tr>
          </Table.Thead>
          <Table.Tbody>
            {rows.map((row) => (
              <Table.Tr key={keyOf(row)}>
                {columns.map((column) => (
                  <Table.Td key={column.key} data-label={column.label}>
                    {column.render ? column.render(row) : row[column.key]}
                  </Table.Td>
                ))}
              </Table.Tr>
            ))}
          </Table.Tbody>
        </Table>
      </Table.ScrollContainer>
      <Pager meta={meta} onPageChange={onPageChange} />
    </Stack>
  );
}
