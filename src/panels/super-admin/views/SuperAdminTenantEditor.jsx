import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import Button from '../../../shared/components/Button.jsx';
import Input from '../../../shared/components/Input.jsx';
import LoadingSpinner from '../../../shared/components/LoadingSpinner.jsx';
import Select from '../../../shared/components/Select.jsx';
import { useToast } from '../../../shared/hooks/useToast.jsx';
import { formatDisplayDate } from '../../../shared/utils/dates.js';
import { fieldErrorsFromApi, recordId } from '../../../shared/utils/platformRecords.js';
import { useTenants, useUpdateTenant } from '../../../queries/platform/platform.queries.js';

const LIST_PATH = '/super-admin/tenant-management/tenant-list';
const STATUS_OPTIONS = [
  { value: 'active', label: 'Active' },
  { value: 'suspended', label: 'Suspended' },
];
const ALLOWED_STATUSES = new Set(STATUS_OPTIONS.map((option) => option.value));

function emptyValues() {
  return { name: '', code: '', slug: '', status: 'active' };
}

function statusValue(record) {
  const status = String(record?.status || 'active').trim().toLowerCase();
  return ALLOWED_STATUSES.has(status) ? status : 'active';
}

export default function SuperAdminTenantEditor({ screen }) {
  const navigate = useNavigate();
  const { push } = useToast();
  const [params, setParams] = useSearchParams();
  const selectedId = params.get('id') || '';
  const tenantsQuery = useTenants({ limit: 100 });
  const updateMutation = useUpdateTenant();
  const tenants = tenantsQuery.data?.items || [];
  const record = tenants.find((item) => recordId(item) === selectedId) || null;
  const [values, setValues] = useState(emptyValues);
  const [errors, setErrors] = useState({});

  const tenantOptions = useMemo(
    () => tenants.map((item) => ({ value: recordId(item), label: item.name || item.code || recordId(item) })),
    [tenants],
  );
  const statusOptions = STATUS_OPTIONS;

  useEffect(() => {
    if (!record) {
      setValues(emptyValues());
      return;
    }
    setValues({
      name: record.name || '',
      code: record.code || '',
      slug: record.slug || '',
      status: statusValue(record),
    });
  }, [record]);

  function update(name, value) {
    setValues((current) => ({ ...current, [name]: value }));
    setErrors((current) => ({ ...current, [name]: '' }));
  }

  function selectTenant(id) {
    const next = new URLSearchParams(params);
    if (id) next.set('id', id);
    else next.delete('id');
    setParams(next, { replace: true });
  }

  function handleSubmit() {
    const nextErrors = {};
    if (!values.name.trim()) nextErrors.name = 'This field is required';
    if (!values.slug.trim()) nextErrors.slug = 'This field is required';
    const status = values.status.trim().toLowerCase();
    if (!ALLOWED_STATUSES.has(status)) nextErrors.status = 'Select Active or Suspended';
    if (!record) nextErrors.tenant = 'Select a tenant to update';
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) {
      push('Please complete the tenant fields before updating.', 'warning');
      return;
    }

    updateMutation.mutate(
      {
        tenantId: recordId(record),
        name: values.name.trim(),
        slug: values.slug.trim(),
        status,
      },
      {
        onSuccess: () => {
          push('Tenant updated');
          navigate(LIST_PATH);
        },
        onError: (error) => {
          setErrors(fieldErrorsFromApi(error));
          push(error.message || 'Unable to update this tenant.', 'warning');
        },
      },
    );
  }

  return (
    <section className="rounded-[22px] border border-[#e6edf6] bg-white px-5 py-5 shadow-[0_12px_32px_rgba(20,40,80,0.04)] md:px-7 md:py-6">
      <div className="flex items-start justify-between gap-3 border-b border-[#eef2f7] pb-4">
        <h2 className="min-w-0 text-lg font-semibold tracking-tight text-ink md:text-[22px]">{screen.screen}</h2>
        <p className="shrink-0 whitespace-nowrap pt-1 text-sm text-[#8aa0b8]">{formatDisplayDate()}</p>
      </div>
      {tenantsQuery.isLoading ? <LoadingSpinner label="Loading tenant form" /> : null}
      {tenantsQuery.error ? <p className="mt-4 text-sm text-warning">{tenantsQuery.error.message}</p> : null}
      {!tenantsQuery.isLoading && selectedId && !record && !tenantsQuery.error ? (
        <p className="mt-4 text-sm text-muted">No matching tenant was found.</p>
      ) : null}
      <form
        className="mt-5"
        onSubmit={(event) => {
          event.preventDefault();
          handleSubmit();
        }}
      >
        <div className="grid gap-x-6 gap-y-4 md:grid-cols-2">
          <div className="md:col-span-2">
            <Select
              label="Tenant"
              placeholder="Select tenant"
              options={tenantOptions}
              value={selectedId || null}
              onChange={(event) => selectTenant(event.target.value ?? '')}
            />
            {errors.tenant ? <p className="mt-1 text-xs text-warning">{errors.tenant}</p> : null}
          </div>
          <div>
            <Input
              label="Name"
              value={values.name}
              placeholder="Enter tenant name"
              onChange={(event) => update('name', event.target.value)}
            />
            {errors.name ? <p className="mt-1 text-xs text-warning">{errors.name}</p> : null}
          </div>
          <div>
            <Input label="Code" value={values.code} placeholder="Tenant code" disabled />
          </div>
          <div>
            <Input
              label="Slug"
              value={values.slug}
              placeholder="tenant-slug"
              onChange={(event) => update('slug', event.target.value)}
            />
            {errors.slug ? <p className="mt-1 text-xs text-warning">{errors.slug}</p> : null}
          </div>
          <div>
            <Select
              label="Status"
              placeholder="Select status"
              options={statusOptions}
              value={values.status || null}
              onChange={(event) => update('status', event.target.value ?? '')}
            />
            {errors.status ? <p className="mt-1 text-xs text-warning">{errors.status}</p> : null}
          </div>
        </div>
        <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <button
            type="button"
            className="self-start text-sm font-medium text-[#7d91a8] transition hover:text-brand"
            onClick={() => navigate(LIST_PATH)}
          >
            Back to tenant list
          </button>
          <Button type="submit" className="min-w-37 self-stretch sm:w-auto sm:self-auto" disabled={updateMutation.isPending || tenantsQuery.isLoading}>
            {updateMutation.isPending ? 'Saving…' : 'Save changes →'}
          </Button>
        </div>
      </form>
    </section>
  );
}
