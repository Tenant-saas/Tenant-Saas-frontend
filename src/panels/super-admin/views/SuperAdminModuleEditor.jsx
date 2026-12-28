import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import Button from '../../../shared/components/Button.jsx';
import Input from '../../../shared/components/Input.jsx';
import LoadingSpinner from '../../../shared/components/LoadingSpinner.jsx';
import Select from '../../../shared/components/Select.jsx';
import { useToast } from '../../../shared/hooks/useToast.jsx';
import { formatDisplayDate } from '../../../shared/utils/dates.js';
import { fieldErrorsFromApi, recordId, splitCsv } from '../../../shared/utils/platformRecords.js';
import { useModules, useUpdateModule } from '../../../queries/platform/platform.queries.js';
import IdCheckboxList from '../components/IdCheckboxList.jsx';

const LIST_PATH = '/super-admin/module-management/module-catalogue';

function emptyValues() {
  return { name: '', code: '', permissions: '' };
}

function permissionText(record) {
  if (Array.isArray(record?.permissions)) return record.permissions.filter(Boolean).join(', ');
  return record?.permissions ? String(record.permissions) : '';
}

function dependencyIdsFrom(record) {
  if (!Array.isArray(record?.dependencyIds)) return [];
  return record.dependencyIds.map((item) => (typeof item === 'object' ? recordId(item) : String(item))).filter(Boolean);
}

export default function SuperAdminModuleEditor({ screen }) {
  const navigate = useNavigate();
  const { push } = useToast();
  const [params, setParams] = useSearchParams();
  const selectedId = params.get('id') || '';
  const modulesQuery = useModules({ limit: 100 });
  const updateMutation = useUpdateModule();
  const modules = modulesQuery.data?.items || [];
  const record = modules.find((item) => recordId(item) === selectedId) || null;
  const [values, setValues] = useState(emptyValues);
  const [dependencyIds, setDependencyIds] = useState([]);
  const [errors, setErrors] = useState({});

  const moduleOptions = useMemo(
    () => modules.map((item) => ({ value: recordId(item), label: item.name || item.code || recordId(item) })),
    [modules],
  );
  const dependencyOptions = useMemo(
    () =>
      modules
        .filter((item) => recordId(item) !== selectedId)
        .map((item) => ({ id: recordId(item), name: item.name || item.code, code: item.code })),
    [modules, selectedId],
  );

  useEffect(() => {
    if (!record) {
      setValues(emptyValues());
      setDependencyIds([]);
      return;
    }
    setValues({
      name: record.name || '',
      code: record.code || '',
      permissions: permissionText(record),
    });
    setDependencyIds(dependencyIdsFrom(record));
  }, [record]);

  function update(name, value) {
    setValues((current) => ({ ...current, [name]: value }));
    setErrors((current) => ({ ...current, [name]: '' }));
  }

  function selectModule(id) {
    const next = new URLSearchParams(params);
    if (id) next.set('id', id);
    else next.delete('id');
    setParams(next, { replace: true });
  }

  function handleSubmit() {
    const nextErrors = {};
    if (!values.name.trim()) nextErrors.name = 'This field is required';
    if (!values.code.trim()) nextErrors.code = 'This field is required';
    if (!record) nextErrors.module = 'Select a module to update';
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) {
      push('Please complete the module fields before updating.', 'warning');
      return;
    }

    updateMutation.mutate(
      {
        id: recordId(record),
        name: values.name.trim(),
        code: values.code.trim(),
        permissions: splitCsv(values.permissions),
        dependencyIds,
      },
      {
        onSuccess: () => {
          push('Module updated');
          navigate(LIST_PATH);
        },
        onError: (error) => {
          setErrors(fieldErrorsFromApi(error));
          push(error.message || 'Unable to update this module.', 'warning');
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
      {modulesQuery.isLoading ? <LoadingSpinner label="Loading module form" /> : null}
      {modulesQuery.error ? <p className="mt-4 text-sm text-warning">{modulesQuery.error.message}</p> : null}
      {!modulesQuery.isLoading && selectedId && !record && !modulesQuery.error ? (
        <p className="mt-4 text-sm text-muted">No matching module was found.</p>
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
              label="Module"
              placeholder="Select module"
              options={moduleOptions}
              value={selectedId || null}
              onChange={(event) => selectModule(event.target.value ?? '')}
            />
            {errors.module ? <p className="mt-1 text-xs text-warning">{errors.module}</p> : null}
          </div>
          <div>
            <Input
              label="Name"
              value={values.name}
              placeholder="Enter module name"
              onChange={(event) => update('name', event.target.value)}
            />
            {errors.name ? <p className="mt-1 text-xs text-warning">{errors.name}</p> : null}
          </div>
          <div>
            <Input
              label="Code"
              value={values.code}
              placeholder="inventory"
              onChange={(event) => update('code', event.target.value)}
            />
            {errors.code ? <p className="mt-1 text-xs text-warning">{errors.code}</p> : null}
          </div>
          <div className="md:col-span-2">
            <Input
              label="Permissions"
              value={values.permissions}
              placeholder="inventory.read, inventory.write"
              onChange={(event) => update('permissions', event.target.value)}
            />
          </div>
          <div className="md:col-span-2">
            <IdCheckboxList
              label="Dependencies"
              items={dependencyOptions}
              value={dependencyIds}
              onChange={setDependencyIds}
              emptyLabel="No other modules to depend on."
            />
          </div>
        </div>
        <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <button
            type="button"
            className="self-start text-sm font-medium text-[#7d91a8] transition hover:text-brand"
            onClick={() => navigate(LIST_PATH)}
          >
            Back to module catalogue
          </button>
          <Button type="submit" className="min-w-37 self-stretch sm:w-auto sm:self-auto" disabled={updateMutation.isPending || modulesQuery.isLoading}>
            {updateMutation.isPending ? 'Saving…' : 'Save changes →'}
          </Button>
        </div>
      </form>
    </section>
  );
}
