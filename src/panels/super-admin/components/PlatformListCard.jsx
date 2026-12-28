import Button from '../../../shared/components/Button.jsx';
import DashboardCard from '../../../shared/components/DashboardCard.jsx';
import DataTable from '../../../shared/components/DataTable.jsx';
import LoadingSpinner from '../../../shared/components/LoadingSpinner.jsx';
import SearchBar from '../../../shared/components/SearchBar.jsx';
import Select from '../../../shared/components/Select.jsx';

export default function PlatformListCard({
  title,
  countLabel,
  query,
  onQueryChange,
  status,
  onStatusChange,
  statusOptions,
  loading,
  error,
  columns,
  rows,
  onDetail,
  onEdit,
  onRowClick,
  hasNextPage,
  hasPreviousPage,
  onNextPage,
  onPreviousPage,
  emptyHint,
}) {
  return (
    <DashboardCard
      title={title}
      action={<span className="text-sm font-medium text-brand">{countLabel}</span>}
    >
      <div className="mb-4 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <SearchBar value={query} onChange={onQueryChange} />
        {statusOptions?.length ? (
          <Select
            value={status}
            onChange={(event) => onStatusChange(event.target.value)}
            options={statusOptions}
            className="md:w-48"
          />
        ) : null}
      </div>

      {loading ? <LoadingSpinner label="Loading platform records" /> : null}
      {error ? (
        <p className="rounded-xl bg-warning-soft px-4 py-3 text-sm text-warning">
          {error.message || 'Unable to load records from the platform API.'}
        </p>
      ) : null}
      {!loading && !error ? (
        <DataTable
          label={title}
          columns={columns}
          rows={rows}
          onDetail={onDetail}
          onEdit={onEdit}
          onRowClick={onRowClick}
        />
      ) : null}

      {!loading && !error && !rows.length && emptyHint ? (
        <p className="mt-3 text-xs text-muted">{emptyHint}</p>
      ) : null}

      <div className="mt-4 flex items-center justify-between gap-3">
        <Button variant="outline" disabled={!hasPreviousPage || loading} onClick={onPreviousPage}>
          Previous page
        </Button>
        <Button variant="outline" disabled={!hasNextPage || loading} onClick={onNextPage}>
          Next page
        </Button>
      </div>
    </DashboardCard>
  );
}
