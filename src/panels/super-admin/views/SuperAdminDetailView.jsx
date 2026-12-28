import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import Button from '../../../shared/components/Button.jsx';
import DashboardCard from '../../../shared/components/DashboardCard.jsx';
import LoadingSpinner from '../../../shared/components/LoadingSpinner.jsx';
import Modal from '../../../shared/components/Modal.jsx';
import { useToast } from '../../../shared/hooks/useToast.jsx';
import { pick, recordId, titleCase } from '../../../shared/utils/platformRecords.js';
import { useAuditLogs, useBusinessTypes, useModules, useSuspendTenant, useTenants } from '../../../queries/platform/platform.queries.js';
import { isLiveData, mapPlatformRow, unavailableMessage } from '../utils/mapPlatformRows.js';

export default function SuperAdminDetailView({ screen }) {
  const { push } = useToast();
  const [params] = useSearchParams();
  const recordKey = params.get('id');
  const live = isLiveData(screen.data);
  const tenantsQuery = useTenants({ limit: 100 }, { enabled: screen.data === 'tenants' });
  const tenantTypesQuery = useBusinessTypes({ limit: 100 }, { enabled: screen.data === 'tenants' });
  const modulesQuery = useModules({ limit: 100 }, { enabled: screen.data === 'modules' });
  const auditQuery = useAuditLogs({ limit: 100 }, { enabled: screen.data === 'auditLogs' });
  const suspendMutation = useSuspendTenant();
  const [confirm, setConfirm] = useState(false);

  const source =
    screen.data === 'tenants'
      ? {
          ...tenantsQuery,
          isLoading: tenantsQuery.isLoading || tenantTypesQuery.isLoading,
          error: tenantsQuery.error || tenantTypesQuery.error,
        }
      : screen.data === 'modules'
        ? modulesQuery
        : screen.data === 'auditLogs'
          ? auditQuery
          : { data: { items: [] }, isLoading: false, error: null };

  const lookups = useMemo(
    () => ({
      businessTypes: Object.fromEntries(
        (tenantTypesQuery.data?.items || []).map((item) => [recordId(item), item.name || item.code || recordId(item)]),
      ),
    }),
    [tenantTypesQuery.data],
  );

  const record = useMemo(() => {
    const items = source.data?.items || [];
    const match = items.find((item) => recordId(item) === recordKey) || items[0] || null;
    return match ? mapPlatformRow(screen.data, match, lookups) : null;
  }, [lookups, recordKey, screen.data, source.data]);

  const facts = record
    ? Object.entries(record)
        .filter(([key]) => !['id', 'raw'].includes(key))
        .map(([label, value]) => ({ label, value: String(value) }))
    : [];

  function suspend() {
    suspendMutation.mutate(recordId(record.raw), {
      onSuccess: () => {
        push('Tenant suspended');
        setConfirm(false);
      },
      onError: (error) => push(error.message || 'Unable to suspend this tenant.', 'warning'),
    });
  }

  return (
    <DashboardCard
      title={record?.name || screen.screen}
      action={
        screen.data === 'tenants' && record && String(pick(record.raw, ['status'], '')).toLowerCase() !== 'suspended' ? (
          <Button variant="outline" onClick={() => setConfirm(true)}>
            Suspend tenant
          </Button>
        ) : null
      }
    >
      {source.isLoading ? <LoadingSpinner label="Loading record" /> : null}
      {source.error ? <p className="text-sm text-warning">{source.error.message}</p> : null}
      {!live ? <p className="text-sm text-muted">{unavailableMessage(screen)}</p> : null}
      {live && !source.isLoading && !record ? <p className="text-sm text-muted">No matching platform record was found.</p> : null}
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
      <Modal
        open={confirm}
        title="Suspend tenant"
        onClose={() => setConfirm(false)}
        footer={
          <>
            <Button variant="outline" onClick={() => setConfirm(false)}>
              Cancel
            </Button>
            <Button onClick={suspend} disabled={suspendMutation.isPending}>
              {suspendMutation.isPending ? 'Suspending…' : 'Suspend tenant'}
            </Button>
          </>
        }
      >
        Suspend {record?.name}?
      </Modal>
    </DashboardCard>
  );
}
