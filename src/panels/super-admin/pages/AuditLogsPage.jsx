import { useMemo, useState } from 'react';
import DashboardCard from '../../../shared/components/DashboardCard.jsx';
import PageHeader from '../../../shared/components/PageHeader.jsx';
import WorkflowBanner from '../../../shared/components/WorkflowBanner.jsx';
import { formatWhen, pick, recordId, titleCase } from '../../../shared/utils/platformRecords.js';
import { useAuditLogs } from '../../../queries/platform/platform.queries.js';
import PlatformListCard from '../components/PlatformListCard.jsx';
import usePlatformListState from '../hooks/usePlatformListState.js';

const COLUMNS = [
  { key: 'name', label: 'EVENT' },
  { key: 'actor', label: 'ACTOR' },
  { key: 'target', label: 'TARGET' },
  { key: 'time', label: 'TIME' },
  { key: 'status', label: 'STATUS' },
];

function mapLog(record) {
  return {
    id: recordId(record) || `${pick(record, ['action', 'event', 'method'], 'event')}-${record.createdAt || ''}`,
    name: pick(record, ['action', 'event', 'method', 'type', 'name']),
    actor: pick(record, ['actor.email', 'actor.name', 'actorEmail', 'user.email', 'actorType', 'actorId', 'userId']),
    target: pick(record, ['resourceType', 'target', 'resource', 'entity', 'resourceId', 'tenantId']),
    time: formatWhen(record.at || record.createdAt || record.time || record.timestamp),
    status: titleCase(pick(record, ['result', 'status', 'outcome'], 'Recorded')),
    raw: record,
  };
}

export default function AuditLogsPage() {
  const list = usePlatformListState();
  const query = useAuditLogs(list.params);
  const rows = useMemo(() => (query.data?.items || []).map(mapLog), [query.data]);
  const meta = query.data?.meta;
  const [selected, setSelected] = useState(null);

  return (
    <div className="space-y-5">
      <PageHeader title="Audit Logs" subtitle="Trace platform administration activity" />
      <PlatformListCard
        title="Audit list"
        countLabel={`${rows.length}${meta?.hasNextPage ? '+' : ''} records`}
        query={list.query}
        onQueryChange={list.setQuery}
        status={list.status}
        onStatusChange={list.changeStatus}
        statusOptions={['All', 'success', 'failed']}
        loading={query.isLoading}
        error={query.error}
        columns={COLUMNS}
        rows={rows}
        onDetail={(row) => setSelected(row.raw)}
        hasNextPage={Boolean(meta?.hasNextPage)}
        hasPreviousPage={list.cursorStack.length > 0}
        onNextPage={() => list.goNext(meta?.nextCursor)}
        onPreviousPage={list.goPrevious}
        emptyHint="No audit events matched this search."
      />
      {selected ? (
        <DashboardCard title="Audit detail">
          <pre className="overflow-x-auto rounded-xl bg-canvas p-4 text-xs text-ink">{JSON.stringify(selected, null, 2)}</pre>
        </DashboardCard>
      ) : null}
      <WorkflowBanner
        workflow="Filter events → open detail → confirm who changed platform records"
        constraint="Records are loaded with POST /api/v1/platform and method listAuditLogs."
      />
    </div>
  );
}
