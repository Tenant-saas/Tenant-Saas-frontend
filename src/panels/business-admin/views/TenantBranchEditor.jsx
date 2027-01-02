import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import Button from '../../../shared/components/Button.jsx';
import Input from '../../../shared/components/Input.jsx';
import LoadingSpinner from '../../../shared/components/LoadingSpinner.jsx';
import Select from '../../../shared/components/Select.jsx';
import { useToast } from '../../../shared/hooks/useToast.jsx';
import { formatDisplayDate } from '../../../shared/utils/dates.js';
import { fieldErrorsFromApi, recordId } from '../../../shared/utils/platformRecords.js';
import { useTenantSession } from '../../../shared/hooks/useTenantSession.jsx';
import { useBranch, useUpdateBranch } from '../../../queries/tenant/tenant.queries.js';
import { tenantUnavailableMessage } from '../utils/mapTenantRows.js';

const LIST_PATH = '/business-admin/branches-and-warehouses/branch-list';
const STATUS_OPTIONS = [
  { value: 'active', label: 'Active' },
  { value: 'inactive', label: 'Inactive' },
];

function emptyValues() {
  return { name: '', code: '', address: '', phone: '', status: 'active' };
}

export default function TenantBranchEditor({ screen }) {
  const navigate = useNavigate();
  const { push } = useToast();
  const { ready, isLoading: sessionLoading, error: sessionError } = useTenantSession();
  const [params] = useSearchParams();
  const selectedId = params.get('id') || '';
  const branchQuery = useBranch(selectedId, { enabled: ready && Boolean(selectedId) });
  const updateMutation = useUpdateBranch();
  const record = branchQuery.data || null;
  const [values, setValues] = useState(emptyValues);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (!record) {
      setValues(emptyValues());
      return;
    }
    setValues({
      name: record.name || '',
      code: record.code || '',
      address: record.address || '',
      phone: record.phone || '',
      status: String(record.status || 'active').toLowerCase(),
    });
  }, [record]);

  function update(name, value) {
    setValues((current) => ({ ...current, [name]: value }));
    setErrors((current) => ({ ...current, [name]: '' }));
  }

  function handleSubmit() {
    const nextErrors = {};
    if (!values.name.trim()) nextErrors.name = 'This field is required';
    if (!selectedId || !record) nextErrors.branch = 'Open a branch from the branch list to update it';
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) {
      push('Please complete the branch fields before updating.', 'warning');
      return;
    }
    updateMutation.mutate(
      {
        id: recordId(record) || selectedId,
        name: values.name.trim(),
        code: values.code.trim(),
        address: values.address.trim(),
        phone: values.phone.trim(),
        status: values.status,
      },
      {
        onSuccess: () => {
          push('Branch updated');
          navigate(LIST_PATH);
        },
        onError: (error) => {
          setErrors(fieldErrorsFromApi(error));
          push(error.message || 'Unable to update this branch.', 'warning');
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
      {sessionLoading ? <LoadingSpinner label="Loading branch form" /> : null}
      {sessionError ? <p className="mt-4 text-sm text-warning">{sessionError.message}</p> : null}
      {!ready && !sessionLoading ? <p className="mt-4 text-sm text-muted">{tenantUnavailableMessage()}</p> : null}
      {ready && !selectedId ? <p className="mt-4 text-sm text-muted">Open a branch from the branch list to update it.</p> : null}
      {ready && selectedId && branchQuery.isLoading ? <LoadingSpinner label="Loading branch form" /> : null}
      {branchQuery.error ? <p className="mt-4 text-sm text-warning">{branchQuery.error.message}</p> : null}
      {errors.branch ? <p className="mt-4 text-xs text-warning">{errors.branch}</p> : null}
      {ready && selectedId && record ? (
        <form
          className="mt-5"
          onSubmit={(event) => {
            event.preventDefault();
            handleSubmit();
          }}
        >
          <div className="grid gap-x-6 gap-y-4 md:grid-cols-2">
            <div>
              <Input label="Name" value={values.name} onChange={(event) => update('name', event.target.value)} />
              {errors.name ? <p className="mt-1 text-xs text-warning">{errors.name}</p> : null}
            </div>
            <div>
              <Input label="Code" value={values.code} onChange={(event) => update('code', event.target.value)} />
            </div>
            <div>
              <Input label="Address" value={values.address} onChange={(event) => update('address', event.target.value)} />
            </div>
            <div>
              <Input label="Phone" value={values.phone} onChange={(event) => update('phone', event.target.value)} />
            </div>
            <div>
              <Select
                label="Status"
                options={STATUS_OPTIONS}
                value={values.status || null}
                onChange={(event) => update('status', event.target.value ?? '')}
              />
            </div>
          </div>
          <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <button type="button" className="self-start text-sm font-medium text-[#7d91a8] transition hover:text-brand" onClick={() => navigate(LIST_PATH)}>
              Back to branch list
            </button>
            <Button type="submit" disabled={updateMutation.isPending || branchQuery.isLoading}>
              {updateMutation.isPending ? 'Saving…' : 'Save changes →'}
            </Button>
          </div>
        </form>
      ) : null}
      {ready && selectedId && !branchQuery.isLoading && !record && !branchQuery.error ? (
        <p className="mt-4 text-sm text-muted">No matching branch was found.</p>
      ) : null}
    </section>
  );
}
