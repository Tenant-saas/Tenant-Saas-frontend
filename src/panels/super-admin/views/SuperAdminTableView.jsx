import { useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import DashboardCard from '../../../shared/components/DashboardCard.jsx';
import DataTable from '../../../shared/components/DataTable.jsx';
import LoadingSpinner from '../../../shared/components/LoadingSpinner.jsx';
import SearchBar from '../../../shared/components/SearchBar.jsx';
import Select from '../../../shared/components/Select.jsx';
import { recordId } from '../../../shared/utils/platformRecords.js';
import { nextScreenPath } from '../../../shared/utils/screens.js';
import { useAuditLogs, useBusinessTypes, useModules, useTenants } from '../../../queries/platform/platform.queries.js';
import { isLiveData, mapPlatformRow, unavailableMessage } from '../utils/mapPlatformRows.js';

function useLiveRows(screen, search, status) {
  const params = {
    limit: 50,
    ...(search ? { search } : {}),
    ...(status && status !== 'All' ? { status } : {}),
    ...(screen.screen === 'Suspension history' ? { status: 'suspended' } : {}),
  };
  const tenantsQuery = useTenants(params, { enabled: screen.data === 'tenants' });
  const typesQuery = useBusinessTypes(params, { enabled: screen.data === 'businessTypes' });
  const tenantTypesQuery = useBusinessTypes({ limit: 100 }, { enabled: screen.data === 'tenants' });
  const modulesQuery = useModules(params, { enabled: screen.data === 'modules' || screen.data === 'businessTypes' });
  const auditQuery = useAuditLogs(params, { enabled: screen.data === 'auditLogs' });

  if (screen.data === 'tenants') {
    return {
      ...tenantsQuery,
      isLoading: tenantsQuery.isLoading || tenantTypesQuery.isLoading,
      error: tenantsQuery.error || tenantTypesQuery.error,
      businessTypes: tenantTypesQuery.data?.items || [],
    };
  }
  if (screen.data === 'businessTypes') return { ...typesQuery, modules: modulesQuery.data?.items || [] };
  if (screen.data === 'modules') return modulesQuery;
  if (screen.data === 'auditLogs') return auditQuery;
  return { data: { items: [] }, isLoading: false, error: null };
}

export default function SuperAdminTableView({ screen }) {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const [query, setQuery] = useState(params.get('search') || '');
  const [status, setStatus] = useState('All');
  const live = isLiveData(screen.data);
  const result = useLiveRows(screen, query.trim(), status);
  const columns = screen.columns || [];
  const statusKey = columns.find((column) => column.key === 'status')?.key;
  const lookups = useMemo(
    () => ({
      modules: Object.fromEntries((result.modules || []).map((item) => [recordId(item), item.name || item.code || recordId(item)])),
      businessTypes: Object.fromEntries(
        (result.businessTypes || []).map((item) => [recordId(item), item.name || item.code || recordId(item)]),
      ),
    }),
    [result.businessTypes, result.modules],
  );
  const rows = useMemo(
    () => (live ? (result.data?.items || []).map((item) => mapPlatformRow(screen.data, item, lookups)) : []),
    [live, lookups, result.data, screen.data],
  );
  const statuses = ['All', ...new Set(rows.map((row) => row[statusKey]).filter(Boolean))];

  function openRecord(path, row) {
    if (!path) return;
    const id = row.id ?? row.name;
    navigate(id == null ? path : `${path}?id=${encodeURIComponent(id)}`);
  }

  return (
    <DashboardCard
      title={screen.screen}
      action={<span className="text-sm font-medium text-brand">{rows.length} records</span>}
    >
      <div className="mb-4 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <SearchBar value={query} onChange={setQuery} />
        {statusKey ? (
          <Select
            value={status}
            onChange={(event) => setStatus(event.target.value)}
            options={statuses}
            className="md:w-48"
          />
        ) : null}
      </div>
      {result.isLoading ? <LoadingSpinner label="Loading platform records" /> : null}
      {result.error ? <p className="mb-3 text-sm text-warning">{result.error.message}</p> : null}
      {!result.isLoading ? (
        <DataTable
          label={screen.screen}
          columns={columns}
          rows={rows}
          pagination
          onDetail={screen.detailTo ? (row) => openRecord(screen.detailTo, row) : undefined}
          onEdit={screen.editTo ? (row) => openRecord(screen.editTo, row) : undefined}
          onRowClick={
            screen.detailTo || screen.editTo
              ? undefined
              : () => navigate(nextScreenPath(screen))
          }
        />
      ) : null}
      <p className="mt-3 text-xs text-muted">
        {live ? 'Records loaded from POST /api/v1/platform.' : unavailableMessage(screen)}
      </p>
    </DashboardCard>
  );
}
