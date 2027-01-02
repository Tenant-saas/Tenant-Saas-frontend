import { useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import DashboardCard from '../../../shared/components/DashboardCard.jsx';
import DataTable from '../../../shared/components/DataTable.jsx';
import LoadingSpinner from '../../../shared/components/LoadingSpinner.jsx';
import SearchBar from '../../../shared/components/SearchBar.jsx';
import Select from '../../../shared/components/Select.jsx';
import { recordId } from '../../../shared/utils/platformRecords.js';
import { nextScreenPath } from '../../../shared/utils/screens.js';
import { useTenantSession } from '../../../shared/hooks/useTenantSession.jsx';
import {
  useBranches,
  useMemberships,
  useRoles,
  useTenantAuditLogs,
} from '../../../queries/tenant/tenant.queries.js';
import { mapTenantRow, tenantUnavailableMessage } from '../utils/mapTenantRows.js';

function useLiveRows(screen, search, status) {
  const params = {
    limit: 100,
    ...(search ? { search } : {}),
    ...(status && status !== 'All' ? { status } : {}),
  };
  const dataKey = screen.screen === 'User list' || screen.data === 'employees' || screen.data === 'memberships' ? 'memberships' : screen.data;
  const branchesQuery = useBranches(params, { enabled: dataKey === 'branches' });
  const rolesQuery = useRoles(params, { enabled: dataKey === 'roles' });
  const membershipsQuery = useMemberships(params, { enabled: dataKey === 'memberships' });
  const membershipRolesQuery = useRoles({ limit: 100 }, { enabled: dataKey === 'memberships' });
  const membershipBranchesQuery = useBranches({ limit: 100 }, { enabled: dataKey === 'memberships' });
  const auditQuery = useTenantAuditLogs(params, { enabled: dataKey === 'auditLogs' });

  if (dataKey === 'branches') return branchesQuery;
  if (dataKey === 'roles') return rolesQuery;
  if (dataKey === 'auditLogs') return auditQuery;
  if (dataKey === 'memberships') {
    return {
      ...membershipsQuery,
      isLoading: membershipsQuery.isLoading || membershipRolesQuery.isLoading || membershipBranchesQuery.isLoading,
      error: membershipsQuery.error || membershipRolesQuery.error || membershipBranchesQuery.error,
      roles: membershipRolesQuery.data?.items || [],
      branches: membershipBranchesQuery.data?.items || [],
    };
  }
  return { data: { items: [] }, isLoading: false, error: null };
}

export default function TenantTableView({ screen }) {
  const navigate = useNavigate();
  const { ready, isLoading: sessionLoading, error: sessionError } = useTenantSession();
  const [params] = useSearchParams();
  const [query, setQuery] = useState(params.get('search') || '');
  const [status, setStatus] = useState('All');
  const result = useLiveRows(screen, query.trim(), status);
  const columns = screen.columns || [];
  const statusKey = columns.find((column) => column.key === 'status')?.key;
  const dataKey = screen.screen === 'User list' || screen.data === 'employees' || screen.data === 'memberships' ? 'memberships' : screen.data;
  const lookups = useMemo(
    () => ({
      roles: Object.fromEntries((result.roles || []).map((item) => [recordId(item), item.name || item.code || recordId(item)])),
      branches: Object.fromEntries(
        (result.branches || []).map((item) => [recordId(item), item.name || item.code || '']),
      ),
    }),
    [result.branches, result.roles],
  );
  const rows = useMemo(
    () => (result.data?.items || []).map((item) => mapTenantRow(dataKey, item, lookups)),
    [dataKey, lookups, result.data],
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
      {sessionLoading || result.isLoading ? <LoadingSpinner label="Loading tenant records" /> : null}
      {sessionError ? <p className="mb-3 text-sm text-warning">{sessionError.message}</p> : null}
      {!ready && !sessionLoading ? <p className="mb-3 text-sm text-muted">{tenantUnavailableMessage()}</p> : null}
      {result.error ? <p className="mb-3 text-sm text-warning">{result.error.message}</p> : null}
      {!result.isLoading && ready ? (
        <DataTable
          label={screen.screen}
          columns={columns}
          rows={rows}
          pagination
          onDetail={screen.detailTo ? (row) => openRecord(screen.detailTo, row) : undefined}
          onEdit={screen.editTo ? (row) => openRecord(screen.editTo, row) : undefined}
          onRowClick={
            screen.disableRowClick || screen.detailTo || screen.editTo
              ? undefined
              : () => navigate(nextScreenPath(screen))
          }
        />
      ) : null}
    </DashboardCard>
  );
}
