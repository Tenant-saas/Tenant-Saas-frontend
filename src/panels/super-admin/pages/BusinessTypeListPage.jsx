import { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import PageHeader from '../../../shared/components/PageHeader.jsx';
import WorkflowBanner from '../../../shared/components/WorkflowBanner.jsx';
import { formatWhen, pick, recordId, titleCase } from '../../../shared/utils/platformRecords.js';
import { useBusinessTypes, useModules } from '../../../queries/platform/platform.queries.js';
import PlatformListCard from '../components/PlatformListCard.jsx';
import usePlatformListState from '../hooks/usePlatformListState.js';

const COLUMNS = [
  { key: 'name', label: 'TYPE' },
  { key: 'code', label: 'CODE' },
  { key: 'modules', label: 'DEFAULT MODULES' },
  { key: 'updated', label: 'UPDATED' },
  { key: 'status', label: 'STATUS' },
];

function mapType(record, moduleNames) {
  const moduleIds = Array.isArray(record.defaultModuleIds) ? record.defaultModuleIds : [];
  const modules = moduleIds.length
    ? moduleIds.map((id) => moduleNames[id] || id).join(', ')
    : pick(record, ['defaultModules', 'modules']);
  return {
    id: recordId(record),
    name: pick(record, ['name']),
    code: pick(record, ['code']),
    modules,
    updated: formatWhen(record.updatedAt || record.createdAt || record.at),
    status: titleCase(pick(record, ['status'], 'Active')),
  };
}

export default function BusinessTypeListPage() {
  const navigate = useNavigate();
  const list = usePlatformListState();
  const query = useBusinessTypes(list.params);
  const modulesQuery = useModules({ limit: 100 });
  const moduleNames = useMemo(
    () =>
      Object.fromEntries((modulesQuery.data?.items || []).map((item) => [recordId(item), item.name || item.code || recordId(item)])),
    [modulesQuery.data],
  );
  const rows = useMemo(() => (query.data?.items || []).map((item) => mapType(item, moduleNames)), [moduleNames, query.data]);
  const meta = query.data?.meta;

  return (
    <div className="space-y-5">
      <PageHeader
        title="Business Types"
        subtitle="Define default packages for each business type"
        cta="+ Create business type"
        onCta={() => navigate('/super-admin/business-types/editor')}
      />
      <PlatformListCard
        title="Business type list"
        countLabel={`${rows.length}${meta?.hasNextPage ? '+' : ''} records`}
        query={list.query}
        onQueryChange={list.setQuery}
        status={list.status}
        onStatusChange={list.changeStatus}
        statusOptions={['All', 'active', 'inactive']}
        loading={query.isLoading}
        error={query.error}
        columns={COLUMNS}
        rows={rows}
        onDetail={(row) => navigate(`/super-admin/business-types/editor?id=${encodeURIComponent(row.id)}`)}
        hasNextPage={Boolean(meta?.hasNextPage)}
        hasPreviousPage={list.cursorStack.length > 0}
        onNextPage={() => list.goNext(meta?.nextCursor)}
        onPreviousPage={list.goPrevious}
        emptyHint="Create a business type before onboarding tenants."
      />
      <WorkflowBanner
        workflow="Create type → assign default modules → use it when onboarding a tenant"
        constraint="Records are loaded with POST /api/v1/platform and method listBusinessTypes."
      />
    </div>
  );
}
