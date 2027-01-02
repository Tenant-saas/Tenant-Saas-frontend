import { useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import DashboardCard from '../../../shared/components/DashboardCard.jsx';
import LoadingSpinner from '../../../shared/components/LoadingSpinner.jsx';
import { titleCase } from '../../../shared/utils/platformRecords.js';
import { useTenantSession } from '../../../shared/hooks/useTenantSession.jsx';
import {
  useBranch,
  useBranches,
  useMemberships,
  useRoles,
  useTenantAuditLogs,
} from '../../../queries/tenant/tenant.queries.js';
import { mapTenantRow, tenantUnavailableMessage } from '../utils/mapTenantRows.js';
import { recordId } from '../../../shared/utils/platformRecords.js';

export default function TenantDetailView({ screen }) {
  const { ready, isLoading: sessionLoading, error: sessionError } = useTenantSession();
  const [params] = useSearchParams();
  const recordKey = params.get('id');
  const dataKey = screen.data === 'employees' ? 'memberships' : screen.data;
  const branchQuery = useBranch(recordKey, { enabled: dataKey === 'branches' && Boolean(recordKey) });
  const rolesQuery = useRoles({ limit: 100 }, { enabled: dataKey === 'roles' || dataKey === 'memberships' });
  const membershipsQuery = useMemberships({ limit: 100 }, { enabled: dataKey === 'memberships' });
  const membershipBranchesQuery = useBranches({ limit: 100 }, { enabled: dataKey === 'memberships' });
  const auditQuery = useTenantAuditLogs({ limit: 100 }, { enabled: dataKey === 'auditLogs' });

  const lookups = useMemo(
    () => ({
      roles: Object.fromEntries((rolesQuery.data?.items || []).map((item) => [recordId(item), item.name || item.code || recordId(item)])),
      branches: Object.fromEntries(
        (membershipBranchesQuery.data?.items || []).map((item) => [recordId(item), item.name || item.code || '']),
      ),
    }),
    [membershipBranchesQuery.data, rolesQuery.data],
  );

  const source =
    dataKey === 'branches'
      ? { data: { items: branchQuery.data ? [branchQuery.data] : [] }, isLoading: branchQuery.isLoading, error: branchQuery.error }
      : dataKey === 'roles'
        ? rolesQuery
        : dataKey === 'memberships'
          ? {
              ...membershipsQuery,
              isLoading: membershipsQuery.isLoading || rolesQuery.isLoading || membershipBranchesQuery.isLoading,
              error: membershipsQuery.error || rolesQuery.error || membershipBranchesQuery.error,
            }
          : dataKey === 'auditLogs'
            ? auditQuery
            : { data: { items: [] }, isLoading: false, error: null };

  const record = useMemo(() => {
    const items = source.data?.items || [];
    const match = recordKey
      ? items.find((item) => recordId(item) === recordKey) || (dataKey === 'branches' ? items[0] || null : null)
      : dataKey === 'branches'
        ? null
        : items[0] || null;
    return match ? mapTenantRow(dataKey, match, lookups) : null;
  }, [dataKey, lookups, recordKey, source.data]);

  const facts = record
    ? Object.entries(record)
        .filter(([key]) => !['id', 'raw'].includes(key))
        .map(([label, value]) => ({ label, value: String(value) }))
    : [];

  return (
    <DashboardCard title={record?.name || screen.screen}>
      {sessionLoading || source.isLoading ? <LoadingSpinner label="Loading record" /> : null}
      {sessionError ? <p className="text-sm text-warning">{sessionError.message}</p> : null}
      {!ready && !sessionLoading ? <p className="text-sm text-muted">{tenantUnavailableMessage()}</p> : null}
      {source.error ? <p className="text-sm text-warning">{source.error.message}</p> : null}
      {ready && !source.isLoading && !record ? (
        <p className="text-sm text-muted">
          {dataKey === 'branches' && !recordKey
            ? 'Open a branch from the branch list to view its details.'
            : 'No matching tenant record was found.'}
        </p>
      ) : null}
      {record ? (
        <dl className="grid gap-4 md:grid-cols-2">
          {facts.map((fact) => (
            <div key={fact.label} className="rounded-xl bg-canvas px-4 py-3">
              <dt className="text-xs uppercase tracking-wide text-muted">{fact.label}</dt>
              <dd className="mt-1 text-sm font-medium text-ink">{titleCase(fact.value) === fact.value ? fact.value : fact.value}</dd>
            </div>
          ))}
        </dl>
      ) : null}
    </DashboardCard>
  );
}
