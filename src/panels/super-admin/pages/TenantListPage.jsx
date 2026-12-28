import { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import PageHeader from '../../../shared/components/PageHeader.jsx';
import WorkflowBanner from '../../../shared/components/WorkflowBanner.jsx';
import { formatWhen, pick, recordId, titleCase } from '../../../shared/utils/platformRecords.js';
import { useTenants } from '../../../queries/platform/platform.queries.js';
import PlatformListCard from '../components/PlatformListCard.jsx';
import usePlatformListState from '../hooks/usePlatformListState.js';

const COLUMNS = [
  { key: 'name', label: 'BUSINESS' },
  { key: 'code', label: 'CODE' },
  { key: 'slug', label: 'SLUG' },
  { key: 'type', label: 'TYPE' },
  { key: 'updated', label: 'UPDATED' },
  { key: 'status', label: 'STATUS' },
];

function mapTenant(record) {
  return {
    id: recordId(record),
    name: pick(record, ['name', 'businessName']),
    code: pick(record, ['code']),
    slug: pick(record, ['slug']),
    type: pick(record, ['businessType.name', 'businessTypeName', 'type', 'businessType']),
    updated: formatWhen(record.updatedAt || record.createdAt || record.updated),
    status: titleCase(pick(record, ['status'], 'Active')),
    raw: record,
  };
}

export default function TenantListPage({ suspendedOnly = false }) {
  const navigate = useNavigate();
  const list = usePlatformListState();
  const params = {
    ...list.params,
    ...(suspendedOnly ? { status: 'suspended' } : {}),
  };
  const tenantsQuery = useTenants(params);
  const rows = useMemo(() => (tenantsQuery.data?.items || []).map(mapTenant), [tenantsQuery.data]);
  const meta = tenantsQuery.data?.meta;

  function openTenant(row) {
    navigate(`/super-admin/tenant-management/tenant-detail?id=${encodeURIComponent(row.id)}`);
  }

  return (
    <div className="space-y-5">
      <PageHeader
        title={suspendedOnly ? 'Suspension history' : 'Tenant Management'}
        subtitle={suspendedOnly ? 'Review businesses that are currently suspended' : 'Register and manage independent businesses'}
        cta={suspendedOnly ? 'Tenant list →' : '+ Create tenant'}
        onCta={() =>
          navigate(
            suspendedOnly
              ? '/super-admin/tenant-management/tenant-list'
              : '/super-admin/tenant-management/create-tenant',
          )
        }
      />
      <PlatformListCard
        title={suspendedOnly ? 'Suspended tenants' : 'Tenant list'}
        countLabel={`${rows.length}${meta?.hasNextPage ? '+' : ''} records`}
        query={list.query}
        onQueryChange={list.setQuery}
        status={suspendedOnly ? 'suspended' : list.status}
        onStatusChange={list.changeStatus}
        statusOptions={suspendedOnly ? null : ['All', 'active', 'suspended', 'pending', 'trial']}
        loading={tenantsQuery.isLoading}
        error={tenantsQuery.error}
        columns={COLUMNS}
        rows={rows}
        onDetail={openTenant}
        hasNextPage={Boolean(meta?.hasNextPage)}
        hasPreviousPage={list.cursorStack.length > 0}
        onNextPage={() => list.goNext(meta?.nextCursor)}
        onPreviousPage={list.goPrevious}
        emptyHint="No tenants matched this search."
      />
      <WorkflowBanner
        workflow="Create tenant → invite owner → activate or suspend → review audit logs"
        constraint="These records come from POST /api/v1/platform with method listTenants."
      />
    </div>
  );
}
