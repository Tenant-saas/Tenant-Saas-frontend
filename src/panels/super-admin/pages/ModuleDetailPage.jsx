import { useMemo } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import DashboardCard from '../../../shared/components/DashboardCard.jsx';
import LoadingSpinner from '../../../shared/components/LoadingSpinner.jsx';
import PageHeader from '../../../shared/components/PageHeader.jsx';
import WorkflowBanner from '../../../shared/components/WorkflowBanner.jsx';
import { formatWhen, pick, recordId, titleCase } from '../../../shared/utils/platformRecords.js';
import { useModules } from '../../../queries/platform/platform.queries.js';

export default function ModuleDetailPage() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const moduleId = params.get('id') || '';
  const query = useModules({ limit: 100 });
  const record = useMemo(
    () => (query.data?.items || []).find((item) => recordId(item) === moduleId) || null,
    [moduleId, query.data],
  );

  const facts = record
    ? [
        { label: 'Name', value: pick(record, ['name']) },
        { label: 'Code', value: pick(record, ['code']) },
        { label: 'Status', value: titleCase(pick(record, ['status'], 'Active')) },
        { label: 'Permissions', value: pick(record, ['permissions']) },
        { label: 'Dependencies', value: pick(record, ['dependencies', 'dependencyIds']) },
        { label: 'Created', value: formatWhen(record.at || record.createdAt) },
        { label: 'Id', value: recordId(record) },
      ]
    : [];

  return (
    <div className="space-y-5">
      <PageHeader
        title={record ? pick(record, ['name']) : 'Module detail'}
        subtitle="Review a catalogue module from the platform API"
        cta="Back to module catalogue"
        onCta={() => navigate('/super-admin/module-management/module-catalogue')}
      />
      <DashboardCard title="Module detail">
        {query.isLoading ? <LoadingSpinner label="Loading module" /> : null}
        {query.error ? <p className="text-sm text-warning">{query.error.message}</p> : null}
        {!query.isLoading && !record ? <p className="text-sm text-muted">This module was not found in the current catalogue.</p> : null}
        {record ? (
          <dl className="grid gap-4 md:grid-cols-2">
            {facts.map((fact) => (
              <div key={fact.label} className="rounded-xl bg-canvas px-4 py-3">
                <dt className="text-xs uppercase tracking-wide text-muted">{fact.label}</dt>
                <dd className="mt-1 text-sm font-medium text-ink">{fact.value}</dd>
              </div>
            ))}
          </dl>
        ) : null}
      </DashboardCard>
      <WorkflowBanner
        workflow="Open module → review permissions and dependencies → assign it to a business type"
        constraint="Module detail is resolved from listModules."
      />
    </div>
  );
}
