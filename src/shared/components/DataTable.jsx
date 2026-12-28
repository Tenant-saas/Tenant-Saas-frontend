import { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Avatar, Button, Chip, Pagination, Table } from '@heroui/react';
import { Eye, Pencil } from 'lucide-react';
import Icon from './Icon.jsx';
import Select from './Select.jsx';
import { initials, statusTone } from '../utils/status.js';

const CHIP_COLORS = {
  success: 'success',
  warning: 'warning',
  brand: 'accent',
  purple: 'accent',
  muted: 'default',
};

const DEFAULT_PAGE_SIZE = 10;
const PAGE_SIZE_OPTIONS = [
  { value: '10', label: '10' },
  { value: '50', label: '50' },
  { value: '100', label: '100' },
];

function isStatusColumn(key) {
  return ['status', 'state'].includes(key);
}

function rowLabel(row, column) {
  return row[column.key] || row.name || row.title || row.id || '—';
}

function rowKey(row, index) {
  return String(row.id ?? row.name ?? index);
}

function ActionIconButton({ label, onPress, className, children }) {
  const triggerRef = useRef(null);
  const [tip, setTip] = useState(null);

  function showTip() {
    const rect = triggerRef.current?.getBoundingClientRect();
    if (!rect) return;
    setTip({ top: rect.top - 8, left: rect.left + rect.width / 2 });
  }

  return (
    <>
      <span
        ref={triggerRef}
        className="inline-flex"
        onMouseEnter={showTip}
        onMouseLeave={() => setTip(null)}
        onFocus={showTip}
        onBlur={() => setTip(null)}
      >
        <Button
          isIconOnly
          aria-label={label}
          size="sm"
          variant="ghost"
          className={className}
          onPress={onPress}
          onClick={(event) => event.stopPropagation()}
        >
          {children}
        </Button>
      </span>
      {tip
        ? createPortal(
            <div
              role="tooltip"
              className="pointer-events-none fixed z-80 -translate-x-1/2 -translate-y-full rounded-lg bg-navy px-2.5 py-1 text-xs font-medium text-white shadow-lg"
              style={{ top: tip.top, left: tip.left }}
            >
              {label}
            </div>,
            document.body,
          )
        : null}
    </>
  );
}

export default function DataTable({
  columns = [],
  rows = [],
  onRowClick,
  onDetail,
  onEdit,
  label = 'Records',
  pagination = false,
  pageSize: initialPageSize = DEFAULT_PAGE_SIZE,
}) {
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(initialPageSize);
  const pages = Math.max(1, Math.ceil(rows.length / pageSize));
  const currentPage = Math.min(page, pages);
  const hasActions = Boolean(onDetail || onEdit);
  const showActionColumn = hasActions || Boolean(onRowClick);

  useEffect(() => {
    setPage(1);
  }, [rows, pagination, pageSize]);

  const visibleRows = useMemo(() => {
    if (!pagination) return rows;
    const start = (currentPage - 1) * pageSize;
    return rows.slice(start, start + pageSize);
  }, [rows, pagination, currentPage, pageSize]);

  if (!columns.length) {
    return <p className="text-sm text-muted">No demonstration records to display.</p>;
  }

  const keyedRows = visibleRows.map((row, index) => ({ ...row, __key: rowKey(row, index) }));
  const start = rows.length ? (currentPage - 1) * pageSize + 1 : 0;
  const end = Math.min(currentPage * pageSize, rows.length);
  const pageNumbers = Array.from({ length: pages }, (_, index) => index + 1);

  return (
    <Table variant="secondary">
      <Table.ScrollContainer className="max-h-[350px] overflow-auto [&_thead]:sticky [&_thead]:top-0 [&_thead]:z-10">
        <Table.Content
          aria-label={label}
          className="min-w-full"
          onRowAction={
            onRowClick
              ? (key) => {
                  const row = keyedRows.find((item) => item.__key === String(key));
                  if (row) onRowClick(row);
                }
              : undefined
          }
        >
          <Table.Header>
            {columns.map((column, columnIndex) => (
              <Table.Column key={column.key} id={column.key} isRowHeader={columnIndex === 0}>
                {column.label}
              </Table.Column>
            ))}
            {showActionColumn ? (
              <Table.Column id="actions" className="text-center">
                {hasActions ? 'ACTION' : <span className="sr-only">Open</span>}
              </Table.Column>
            ) : null}
          </Table.Header>
          <Table.Body
            renderEmptyState={() => (
              <p className="px-3 py-8 text-center text-sm text-muted">No matching records.</p>
            )}
          >
            {keyedRows.map((row) => (
              <Table.Row key={row.__key} id={row.__key} className={onRowClick ? 'cursor-pointer' : undefined}>
                {columns.map((column, columnIndex) => {
                  const value = row[column.key] ?? '—';
                  return (
                    <Table.Cell key={column.key}>
                      {columnIndex === 0 ? (
                        <div className="flex items-center gap-3">
                          <Avatar size="sm" color="accent">
                            <Avatar.Fallback>{initials(String(rowLabel(row, column)))}</Avatar.Fallback>
                          </Avatar>
                          <span className="font-medium text-ink">{value}</span>
                        </div>
                      ) : isStatusColumn(column.key) ? (
                        <Chip color={CHIP_COLORS[statusTone(value)] || 'default'} size="sm" variant="soft">
                          {value}
                        </Chip>
                      ) : (
                        <span className="text-muted">{value}</span>
                      )}
                    </Table.Cell>
                  );
                })}
                {showActionColumn ? (
                  <Table.Cell className="text-center">
                    {hasActions ? (
                      <div className="flex justify-center gap-1.5">
                        {onDetail ? (
                          <ActionIconButton
                            label="Details"
                            className="h-8 w-8 min-w-8 rounded-lg border border-line bg-white text-ink hover:bg-canvas"
                            onPress={() => onDetail(row)}
                          >
                            <Eye className="h-4 w-4" strokeWidth={2} />
                          </ActionIconButton>
                        ) : null}
                        {onEdit ? (
                          <ActionIconButton
                            label="Edit"
                            className="h-8 w-8 min-w-8 rounded-lg bg-brand-soft text-brand hover:bg-[#e4e8ff]"
                            onPress={() => onEdit(row)}
                          >
                            <Pencil className="h-4 w-4" strokeWidth={2} />
                          </ActionIconButton>
                        ) : null}
                      </div>
                    ) : (
                      <Icon name="chevron" className="ml-auto h-4 w-4 text-muted" />
                    )}
                  </Table.Cell>
                ) : null}
              </Table.Row>
            ))}
          </Table.Body>
        </Table.Content>
      </Table.ScrollContainer>
      {pagination ? (
        <Table.Footer>
          <div className="flex w-full flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm text-muted">
              {start} to {end} of {rows.length} results
            </p>
            <div className="flex items-center justify-end gap-3">
              <div className="flex items-center gap-2">
                <span className="whitespace-nowrap text-sm text-muted">Show</span>
                <Select
                  value={String(pageSize)}
                  onChange={(event) => setPageSize(Number(event.target.value) || DEFAULT_PAGE_SIZE)}
                  options={PAGE_SIZE_OPTIONS}
                  className="w-24"
                />
              </div>
              <Pagination size="sm">
              <Pagination.Content>
                <Pagination.Item>
                  <Pagination.Previous
                    isDisabled={currentPage === 1}
                    onPress={() => setPage((value) => Math.max(1, value - 1))}
                  >
                    <Pagination.PreviousIcon />
                    Prev
                  </Pagination.Previous>
                </Pagination.Item>
                {pageNumbers.map((pageNumber) => (
                  <Pagination.Item key={pageNumber}>
                    <Pagination.Link isActive={pageNumber === currentPage} onPress={() => setPage(pageNumber)}>
                      {pageNumber}
                    </Pagination.Link>
                  </Pagination.Item>
                ))}
                <Pagination.Item>
                  <Pagination.Next
                    isDisabled={currentPage === pages}
                    onPress={() => setPage((value) => Math.min(pages, value + 1))}
                  >
                    Next
                    <Pagination.NextIcon />
                  </Pagination.Next>
                </Pagination.Item>
              </Pagination.Content>
              </Pagination>
            </div>
          </div>
        </Table.Footer>
      ) : null}
    </Table>
  );
}
