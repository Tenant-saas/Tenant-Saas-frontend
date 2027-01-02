import { useMemo } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import Button from '../../../shared/components/Button.jsx';
import Icon from '../../../shared/components/Icon.jsx';
import LoadingSpinner from '../../../shared/components/LoadingSpinner.jsx';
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

const EDIT_PATHS = {
  branches: '/business-admin/branches-and-warehouses/edit-branch',
  memberships: '/business-admin/users-employees-and-roles/edit-membership',
  roles: '/business-admin/users-employees-and-roles/role-editor',
};

const TYPE_META = {
  branches: { icon: 'building', label: 'Branch' },
  memberships: { icon: 'user', label: 'Employee' },
  roles: { icon: 'shield', label: 'Role' },
  auditLogs: { icon: 'pulse', label: 'Activity' },
};

const FIELD_ORDER = {
  branches: ['code', 'address', 'phone', 'city', 'staff', 'status'],
  memberships: ['email', 'phone', 'address', 'role', 'branch', 'status'],
  roles: ['code', 'permissions', 'status'],
  auditLogs: ['actor', 'target', 'time', 'status'],
};

const FIELD_LABELS = {
  code: 'Code',
  address: 'Address',
  phone: 'Phone',
  city: 'City',
  staff: 'Staff',
  email: 'Email',
  role: 'Role',
  branch: 'Branch',
  permissions: 'Permissions',
  actor: 'Actor',
  target: 'Target',
  time: 'Time',
  status: 'Status',
};

function isActiveStatus(value) {
  return /active|invited|recorded/i.test(String(value || ''));
}

function StatusPill({ value }) {
  const active = isActiveStatus(value);
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${
        active ? 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200' : 'bg-amber-50 text-amber-700 ring-1 ring-amber-200'
      }`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${active ? 'bg-emerald-500' : 'bg-amber-500'}`} />
      {value || 'Unknown'}
    </span>
  );
}

function subtitleFor(dataKey, record) {
  if (dataKey === 'memberships') return record.email || record.phone || '';
  if (dataKey === 'branches') return [record.code, record.city].filter(Boolean).join(' · ');
  if (dataKey === 'roles') return record.code || '';
  return '';
}

export default function TenantDetailView({ screen }) {
  const navigate = useNavigate();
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

  const meta = TYPE_META[dataKey] || { icon: 'file', label: screen.screen };
  const editPath = EDIT_PATHS[dataKey];
  const orderedKeys = FIELD_ORDER[dataKey] || Object.keys(record || {}).filter((key) => !['id', 'name', 'raw'].includes(key));
  const fields = record
    ? orderedKeys
        .filter((key) => record[key] !== undefined && record[key] !== null && record[key] !== '')
        .map((key) => ({ key, label: FIELD_LABELS[key] || key, value: String(record[key]) }))
    : [];
  const subtitle = record ? subtitleFor(dataKey, record) : '';

  const loading = sessionLoading || source.isLoading;

  return (
    <div className="space-y-5">
      {loading ? <LoadingSpinner label="Loading record" /> : null}
      {sessionError ? <p className="text-sm text-warning">{sessionError.message}</p> : null}
      {!ready && !sessionLoading ? <p className="text-sm text-muted">{tenantUnavailableMessage()}</p> : null}
      {source.error ? <p className="text-sm text-warning">{source.error.message}</p> : null}
      {ready && !loading && !record ? (
        <section className="rounded-[22px] border border-[#e6edf6] bg-white px-6 py-10 text-center shadow-[0_12px_32px_rgba(20,40,80,0.04)]">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-soft text-brand">
            <Icon name={meta.icon} className="h-6 w-6" />
          </div>
          <p className="mt-4 text-sm text-muted">
            {dataKey === 'branches' && !recordKey
              ? 'Open a branch from the branch list to view its details.'
              : 'No matching tenant record was found.'}
          </p>
        </section>
      ) : null}

      {record ? (
        <>
          <section className="relative overflow-hidden rounded-[22px] border border-[#e6edf6] bg-white px-6 py-6 shadow-[0_12px_32px_rgba(20,40,80,0.04)] md:px-8">
            <div className="pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full bg-brand-soft/60 blur-2xl" />
            <div className="relative flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
              <div className="flex items-center gap-4">
                <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-[linear-gradient(135deg,#5b69ee_0%,#4654d9_100%)] text-white shadow-[0_8px_18px_rgba(70,84,217,0.28)]">
                  <Icon name={meta.icon} className="h-7 w-7" strokeWidth={1.6} />
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#8aa0b8]">{meta.label} details</p>
                  <h2 className="mt-0.5 truncate text-xl font-semibold tracking-tight text-ink md:text-2xl">{record.name}</h2>
                  {subtitle ? <p className="mt-1 truncate text-sm text-muted">{subtitle}</p> : null}
                </div>
              </div>
              <div className="flex items-center gap-3">
                {record.status ? <StatusPill value={record.status} /> : null}
                {editPath && recordKey ? (
                  <Button variant="secondary" onClick={() => navigate(`${editPath}?id=${recordKey}`)}>
                    Edit {meta.label.toLowerCase()}
                  </Button>
                ) : null}
              </div>
            </div>
          </section>

          <section className="rounded-[22px] border border-[#e6edf6] bg-white px-5 py-5 shadow-[0_12px_32px_rgba(20,40,80,0.04)] md:px-7 md:py-6">
            <div className="border-b border-[#eef2f7] pb-4">
              <h3 className="text-base font-semibold tracking-tight text-ink">Information</h3>
              <p className="mt-0.5 text-sm text-muted">All recorded details for this {meta.label.toLowerCase()}.</p>
            </div>
            {fields.length ? (
              <dl className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {fields.map((field) => (
                  <div key={field.key} className="rounded-xl border border-[#eef2f7] bg-[#fafbfd] px-4 py-3">
                    <dt className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#8aa0b8]">{field.label}</dt>
                    <dd className="mt-1.5 break-words text-sm font-medium text-ink">
                      {field.key === 'status' ? <StatusPill value={field.value} /> : field.value}
                    </dd>
                  </div>
                ))}
              </dl>
            ) : (
              <p className="mt-5 text-sm text-muted">No additional details are available for this record.</p>
            )}
          </section>
        </>
      ) : null}
    </div>
  );
}
