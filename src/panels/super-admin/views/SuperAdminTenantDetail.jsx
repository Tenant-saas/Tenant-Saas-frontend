import { useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Avatar, Chip } from '@heroui/react';
import Button from '../../../shared/components/Button.jsx';
import LoadingSpinner from '../../../shared/components/LoadingSpinner.jsx';
import Modal from '../../../shared/components/Modal.jsx';
import Select from '../../../shared/components/Select.jsx';
import { useToast } from '../../../shared/hooks/useToast.jsx';
import { formatDisplayDate } from '../../../shared/utils/dates.js';
import { recordId, titleCase } from '../../../shared/utils/platformRecords.js';
import { initials, statusTone } from '../../../shared/utils/status.js';
import { useBusinessTypes, useModules, useSuspendTenant, useTenants } from '../../../queries/platform/platform.queries.js';

const LIST_PATH = '/super-admin/tenant-management/tenant-list';
const EDIT_PATH = '/super-admin/tenant-management/edit-tenant';
const CHIP_COLORS = {
  success: 'success',
  warning: 'warning',
  brand: 'accent',
  purple: 'accent',
  muted: 'default',
};

function Fact({ label, value }) {
  return (
    <div className="rounded-xl bg-canvas px-4 py-3">
      <p className="text-xs uppercase tracking-wide text-muted">{label}</p>
      <p className="mt-1 break-all text-sm font-medium text-ink">{value || '—'}</p>
    </div>
  );
}

export default function SuperAdminTenantDetail() {
  const navigate = useNavigate();
  const { push } = useToast();
  const [params, setParams] = useSearchParams();
  const selectedId = params.get('id') || '';
  const tenantsQuery = useTenants({ limit: 100 });
  const typesQuery = useBusinessTypes({ limit: 100 });
  const modulesQuery = useModules({ limit: 100 });
  const suspendMutation = useSuspendTenant();
  const [confirm, setConfirm] = useState(false);

  const tenants = tenantsQuery.data?.items || [];
  const record = tenants.find((item) => recordId(item) === selectedId) || null;
  const businessType = (typesQuery.data?.items || []).find((item) => recordId(item) === record?.businessTypeId) || null;
  const loading = tenantsQuery.isLoading || typesQuery.isLoading || modulesQuery.isLoading;
  const error = tenantsQuery.error || typesQuery.error || modulesQuery.error;
  const status = titleCase(record?.status || 'Active');
  const suspended = String(record?.status || '').toLowerCase() === 'suspended';

  const tenantOptions = useMemo(
    () => tenants.map((item) => ({ value: recordId(item), label: item.name || item.code || recordId(item) })),
    [tenants],
  );
  const defaultModules = useMemo(() => {
    const ids = Array.isArray(businessType?.defaultModuleIds) ? businessType.defaultModuleIds.map(String) : [];
    const modules = modulesQuery.data?.items || [];
    return ids.map((id) => modules.find((item) => recordId(item) === id) || { id, name: id, code: '' });
  }, [businessType, modulesQuery.data]);

  function selectTenant(id) {
    const next = new URLSearchParams(params);
    if (id) next.set('id', id);
    else next.delete('id');
    setParams(next, { replace: true });
  }

  function suspend() {
    suspendMutation.mutate(recordId(record), {
      onSuccess: () => {
        push('Tenant suspended');
        setConfirm(false);
      },
      onError: (error) => push(error.message || 'Unable to suspend this tenant.', 'warning'),
    });
  }

  return (
    <section className="rounded-[22px] border border-[#e6edf6] bg-white px-5 py-5 shadow-[0_12px_32px_rgba(20,40,80,0.04)] md:px-7 md:py-6">
      <div className="flex items-start justify-between gap-3 border-b border-[#eef2f7] pb-4">
        <h2 className="min-w-0 text-lg font-semibold tracking-tight text-ink md:text-[22px]">Tenant detail</h2>
        <p className="shrink-0 whitespace-nowrap pt-1 text-sm text-[#8aa0b8]">{formatDisplayDate()}</p>
      </div>

      {loading ? <LoadingSpinner label="Loading tenant" /> : null}
      {error ? <p className="mt-4 text-sm text-warning">{error.message}</p> : null}

      <div className="mt-5">
        <Select
          label="Tenant"
          placeholder="Select tenant"
          options={tenantOptions}
          value={selectedId || null}
          onChange={(event) => selectTenant(event.target.value ?? '')}
        />
      </div>

      {!loading && selectedId && !record && !error ? (
        <p className="mt-4 text-sm text-muted">No matching tenant was found.</p>
      ) : null}

      {record ? (
        <div className="mt-6 space-y-6">
          <div className="flex flex-col gap-4 rounded-2xl border border-line bg-canvas/50 p-4 md:flex-row md:items-center md:justify-between">
            <div className="flex items-center gap-3">
              <Avatar size="lg" color="accent">
                <Avatar.Fallback>{initials(record.name || record.code || 'T')}</Avatar.Fallback>
              </Avatar>
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="text-xl font-semibold tracking-tight text-ink">{record.name}</h3>
                  <Chip color={CHIP_COLORS[statusTone(status)] || 'default'} size="sm" variant="soft">
                    {status}
                  </Chip>
                </div>
                <p className="mt-1 text-sm text-muted">
                  {record.code} · {record.slug}
                </p>
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              <Button variant="outline" onClick={() => navigate(`${EDIT_PATH}?id=${encodeURIComponent(recordId(record))}`)}>
                Edit tenant
              </Button>
              {!suspended ? (
                <Button variant="outline" onClick={() => setConfirm(true)}>
                  Suspend tenant
                </Button>
              ) : null}
            </div>
          </div>

          <div>
            <h3 className="mb-3 text-sm font-semibold text-ink">Business record</h3>
            <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-4">
              <Fact label="Name" value={record.name} />
              <Fact label="Code" value={record.code} />
              <Fact label="Slug" value={record.slug} />
              <Fact label="Status" value={status} />
            </div>
          </div>

          <div>
            <h3 className="mb-3 text-sm font-semibold text-ink">Business type</h3>
            <div className="grid gap-3 md:grid-cols-2">
              <Fact label="Name" value={businessType?.name || '—'} />
              <Fact label="Code" value={businessType?.code || '—'} />
              <div className="md:col-span-2">
                <Fact label="Description" value={businessType?.description || '—'} />
              </div>
            </div>
            <div className="mt-3 rounded-xl bg-canvas px-4 py-3">
              <p className="text-xs uppercase tracking-wide text-muted">Default modules</p>
              {defaultModules.length ? (
                <div className="mt-2 flex flex-wrap gap-2">
                  {defaultModules.map((module) => (
                    <Chip key={recordId(module) || module.name} color="accent" size="sm" variant="soft">
                      {module.name}
                      {module.code ? ` · ${module.code}` : ''}
                    </Chip>
                  ))}
                </div>
              ) : (
                <p className="mt-1 text-sm font-medium text-ink">No default modules assigned.</p>
              )}
            </div>
          </div>

          <div>
            <h3 className="mb-3 text-sm font-semibold text-ink">Record identifiers</h3>
            <div className="grid gap-3 md:grid-cols-2">
              <Fact label="Tenant ID" value={recordId(record)} />
              <Fact label="Owner ID" value={record.ownerId || '—'} />
              <Fact label="Business type ID" value={record.businessTypeId || '—'} />
            </div>
          </div>
        </div>
      ) : null}

      <div className="mt-7">
        <button
          type="button"
          className="text-sm font-medium text-[#7d91a8] transition hover:text-brand"
          onClick={() => navigate(LIST_PATH)}
        >
          Back to tenant list
        </button>
      </div>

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
    </section>
  );
}
