import { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import PageHeader from '../../../shared/components/PageHeader.jsx';
import WorkflowBanner from '../../../shared/components/WorkflowBanner.jsx';
import { formatWhen, pick, recordId, titleCase } from '../../../shared/utils/platformRecords.js';
import { useModules } from '../../../queries/platform/platform.queries.js';
import PlatformListCard from '../components/PlatformListCard.jsx';
import usePlatformListState from '../hooks/usePlatformListState.js';

const COLUMNS = [
  { key: 'name', label: 'MODULE' },
  { key: 'code', label: 'CODE' },
  { key: 'permissions', label: 'PERMISSIONS' },
  { key: 'updated', label: 'UPDATED' },
  { key: 'status', label: 'STATUS' },
];

function mapModule(record) {
  return {
    id: recordId(record),
    name: pick(record, ['name']),
    code: pick(record, ['code']),
    permissions: pick(record, ['permissions']),
    updated: formatWhen(record.updatedAt || record.createdAt || record.at),
    status: titleCase(pick(record, ['status'], 'Active')),
  };
}

export default function ModuleListPage() {
  const navigate = useNavigate();
  const list = usePlatformListState();
  const query = useModules(list.params);
  const rows = useMemo(() => (query.data?.items || []).map(mapModule), [query.data]);
  const meta = query.data?.meta;

  return (
    <div className="space-y-5">
      <PageHeader
        title="Module Management"
        subtitle="Control the platform module catalogue"
        cta="+ Create module"
        onCta={() => navigate('/super-admin/module-management/create-module')}
      />
      <PlatformListCard
        title="Module catalogue"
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
        onDetail={(row) => navigate(`/super-admin/module-management/detail?id=${encodeURIComponent(row.id)}`)}
        hasNextPage={Boolean(meta?.hasNextPage)}
        hasPreviousPage={list.cursorStack.length > 0}
        onNextPage={() => list.goNext(meta?.nextCursor)}
        onPreviousPage={list.goPrevious}
        emptyHint="Create a module to start the catalogue."
      />
      <WorkflowBanner
        workflow="Register module → attach permissions → use it as a business type default"
        constraint="Records are loaded with POST /api/v1/platform and method listModules."
      />
    </div>
  );
}
