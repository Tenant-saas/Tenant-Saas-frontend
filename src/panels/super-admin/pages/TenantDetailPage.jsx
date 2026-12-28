import { useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import Button from '../../../shared/components/Button.jsx';
import DashboardCard from '../../../shared/components/DashboardCard.jsx';
import LoadingSpinner from '../../../shared/components/LoadingSpinner.jsx';
import Modal from '../../../shared/components/Modal.jsx';
import PageHeader from '../../../shared/components/PageHeader.jsx';
import WorkflowBanner from '../../../shared/components/WorkflowBanner.jsx';
import { useToast } from '../../../shared/hooks/useToast.jsx';
import { formatWhen, pick, recordId, titleCase } from '../../../shared/utils/platformRecords.js';
import { useSuspendTenant, useTenants } from '../../../queries/platform/platform.queries.js';

export default function TenantDetailPage() {
  const navigate = useNavigate();
  const { push } = useToast();
  const [params] = useSearchParams();
  const tenantId = params.get('id') || '';
  const tenantsQuery = useTenants({ limit: 100, ...(tenantId ? { search: tenantId } : {}) });
  const fallbackQuery = useTenants({ limit: 100 }, { enabled: Boolean(tenantId) && !tenantsQuery.isLoading && !(tenantsQuery.data?.items || []).some((item) => recordId(item) === tenantId) });
  const suspendMutation = useSuspendTenant();
  const [confirm, setConfirm] = useState(false);

  const tenant = useMemo(() => {
    const pools = [...(tenantsQuery.data?.items || []), ...(fallbackQuery.data?.items || [])];
    return pools.find((item) => recordId(item) === tenantId) || pools.find((item) => pick(item, ['slug', 'code', 'name']) === tenantId) || null;
  }, [fallbackQuery.data, tenantId, tenantsQuery.data]);

  const facts = tenant
    ? [
        { label: 'Name', value: pick(tenant, ['name']) },
        { label: 'Code', value: pick(tenant, ['code']) },
        { label: 'Slug', value: pick(tenant, ['slug']) },
        { label: 'Status', value: titleCase(pick(tenant, ['status'], 'Active')) },
        { label: 'Business type', value: pick(tenant, ['businessType.name', 'businessTypeName', 'businessTypeId', 'businessType']) },
        { label: 'Owner', value: pick(tenant, ['owner.name', 'ownerName', 'owner.email', 'ownerEmail']) },
        { label: 'Owner email', value: pick(tenant, ['owner.email', 'ownerEmail']) },
        { label: 'Created', value: formatWhen(tenant.createdAt) },
        { label: 'Updated', value: formatWhen(tenant.updatedAt || tenant.createdAt) },
        { label: 'Id', value: recordId(tenant) },
      ]
    : [];

  function suspend() {
    suspendMutation.mutate(recordId(tenant), {
      onSuccess: () => {
        push('Tenant suspended');
        setConfirm(false);
      },
      onError: (error) => push(error.message || 'Unable to suspend this tenant.', 'warning'),
    });
  }

  return (
    <div className="space-y-5">
      <PageHeader
        title={tenant ? pick(tenant, ['name']) : 'Tenant detail'}
        subtitle="Review a business record from the platform API"
        cta="Back to tenant list"
        onCta={() => navigate('/super-admin/tenant-management/tenant-list')}
      />
      <DashboardCard
        title="Tenant detail"
        action={
          tenant && String(pick(tenant, ['status'], '')).toLowerCase() !== 'suspended' ? (
            <Button variant="outline" onClick={() => setConfirm(true)}>
              Suspend tenant
            </Button>
          ) : null
        }
      >
        {tenantsQuery.isLoading || fallbackQuery.isLoading ? <LoadingSpinner label="Loading tenant" /> : null}
        {tenantsQuery.error ? <p className="text-sm text-warning">{tenantsQuery.error.message}</p> : null}
        {!tenantsQuery.isLoading && !tenant ? (
          <p className="text-sm text-muted">This tenant was not found in the current list. Return to the tenant list and open it again.</p>
        ) : null}
        {tenant ? (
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
        workflow="Open tenant → inspect owner and status → suspend when access must stop"
        constraint="Tenant detail is resolved from listTenants because the platform API has no separate getTenant method."
      />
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
        Suspend {tenant ? pick(tenant, ['name']) : 'this tenant'}?
      </Modal>
    </div>
  );
}
