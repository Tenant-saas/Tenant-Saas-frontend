import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import Button from '../../../shared/components/Button.jsx';
import Input from '../../../shared/components/Input.jsx';
import LoadingSpinner from '../../../shared/components/LoadingSpinner.jsx';
import Select from '../../../shared/components/Select.jsx';
import { useToast } from '../../../shared/hooks/useToast.jsx';
import { formatDisplayDate } from '../../../shared/utils/dates.js';
import { fieldErrorsFromApi, recordId, splitCsv } from '../../../shared/utils/platformRecords.js';
import { useTenantSession } from '../../../shared/hooks/useTenantSession.jsx';
import { useRoles, useUpdateRole } from '../../../queries/tenant/tenant.queries.js';

const LIST_PATH = '/business-admin/users-employees-and-roles/role-list';

function emptyValues() {
  return { name: '', code: '', permissions: '' };
}

function permissionText(record) {
  if (Array.isArray(record?.permissions)) return record.permissions.filter(Boolean).join(', ');
  return record?.permissions ? String(record.permissions) : '';
}

export default function TenantRoleEditor({ screen }) {
  const navigate = useNavigate();
  const { push } = useToast();
  useTenantSession();
  const [params, setParams] = useSearchParams();
  const selectedId = params.get('id') || '';
  const rolesQuery = useRoles({ limit: 100 });
  const updateMutation = useUpdateRole();
  const roles = rolesQuery.data?.items || [];
  const record = roles.find((item) => recordId(item) === selectedId) || null;
  const [values, setValues] = useState(emptyValues);
  const [errors, setErrors] = useState({});
  const roleOptions = useMemo(
    () => roles.map((item) => ({ value: recordId(item), label: item.name || item.code || recordId(item) })),
    [roles],
  );

  useEffect(() => {
    if (!record) {
      setValues(emptyValues());
      return;
    }
    setValues({
      name: record.name || '',
      code: record.code || '',
      permissions: permissionText(record),
    });
  }, [record]);

  function update(name, value) {
    setValues((current) => ({ ...current, [name]: value }));
    setErrors((current) => ({ ...current, [name]: '' }));
  }

  function selectRole(id) {
    const next = new URLSearchParams(params);
    if (id) next.set('id', id);
    else next.delete('id');
    setParams(next, { replace: true });
  }

  function handleSubmit() {
    const nextErrors = {};
    if (!values.name.trim()) nextErrors.name = 'This field is required';
    if (!record) nextErrors.role = 'Select a role to update';
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) {
      push('Please complete the role fields before updating.', 'warning');
      return;
    }
    updateMutation.mutate(
      {
        id: recordId(record),
        name: values.name.trim(),
        code: values.code.trim(),
        permissions: splitCsv(values.permissions),
      },
      {
        onSuccess: () => {
          push('Role updated');
          navigate(LIST_PATH);
        },
        onError: (error) => {
          setErrors(fieldErrorsFromApi(error));
          push(error.message || 'Unable to update this role.', 'warning');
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
      {rolesQuery.isLoading ? <LoadingSpinner label="Loading role form" /> : null}
      {rolesQuery.error ? <p className="mt-4 text-sm text-warning">{rolesQuery.error.message}</p> : null}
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
              label="Role"
              placeholder="Select role"
              options={roleOptions}
              value={selectedId || null}
              onChange={(event) => selectRole(event.target.value ?? '')}
            />
            {errors.role ? <p className="mt-1 text-xs text-warning">{errors.role}</p> : null}
          </div>
          <div>
            <Input label="Name" value={values.name} onChange={(event) => update('name', event.target.value)} />
            {errors.name ? <p className="mt-1 text-xs text-warning">{errors.name}</p> : null}
          </div>
          <div>
            <Input label="Code" value={values.code} onChange={(event) => update('code', event.target.value)} />
          </div>
          <div className="md:col-span-2">
            <Input
              label="Permissions"
              value={values.permissions}
              placeholder="branches.read, memberships.invite"
              onChange={(event) => update('permissions', event.target.value)}
            />
          </div>
        </div>
        <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <button type="button" className="self-start text-sm font-medium text-[#7d91a8] transition hover:text-brand" onClick={() => navigate(LIST_PATH)}>
            Back to role list
          </button>
          <Button type="submit" disabled={updateMutation.isPending || rolesQuery.isLoading}>
            {updateMutation.isPending ? 'Saving…' : 'Save changes →'}
          </Button>
        </div>
      </form>
    </section>
  );
}
