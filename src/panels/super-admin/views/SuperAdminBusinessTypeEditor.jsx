import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import Button from '../../../shared/components/Button.jsx';
import Input from '../../../shared/components/Input.jsx';
import LoadingSpinner from '../../../shared/components/LoadingSpinner.jsx';
import Select from '../../../shared/components/Select.jsx';
import { useToast } from '../../../shared/hooks/useToast.jsx';
import { formatDisplayDate } from '../../../shared/utils/dates.js';
import { fieldErrorsFromApi, recordId, slugifyCode } from '../../../shared/utils/platformRecords.js';
import {
  useBusinessTypes,
  useCreateBusinessType,
  useModules,
  useUpdateBusinessType,
} from '../../../queries/platform/platform.queries.js';
import IdCheckboxList from '../components/IdCheckboxList.jsx';

const LIST_PATH = '/super-admin/business-types/business-type-list';

function emptyValues() {
  return { name: '', code: '', description: '' };
}

export default function SuperAdminBusinessTypeEditor({ screen }) {
  const navigate = useNavigate();
  const { push } = useToast();
  const [params, setParams] = useSearchParams();
  const isCreate = screen.screen === 'Create business type';
  const selectedId = isCreate ? '' : params.get('id') || '';
  const typesQuery = useBusinessTypes({ limit: 100 });
  const modulesQuery = useModules({ limit: 100 });
  const createMutation = useCreateBusinessType();
  const updateMutation = useUpdateBusinessType();
  const types = typesQuery.data?.items || [];
  const record = types.find((item) => recordId(item) === selectedId) || null;
  const [values, setValues] = useState(emptyValues);
  const [defaultModuleIds, setDefaultModuleIds] = useState([]);
  const [errors, setErrors] = useState({});
  const [codeEdited, setCodeEdited] = useState(false);
  const pending = createMutation.isPending || updateMutation.isPending;
  const loading = typesQuery.isLoading || modulesQuery.isLoading;

  const moduleOptions = useMemo(
    () => (modulesQuery.data?.items || []).map((item) => ({ id: recordId(item), name: item.name || item.code, code: item.code })),
    [modulesQuery.data],
  );
  const typeOptions = useMemo(
    () => types.map((item) => ({ value: recordId(item), label: item.name || item.code || recordId(item) })),
    [types],
  );

  useEffect(() => {
    if (isCreate || !record) {
      setValues(emptyValues());
      setDefaultModuleIds([]);
      setCodeEdited(false);
      return;
    }
    setValues({
      name: record.name || '',
      code: record.code || '',
      description: record.description || '',
    });
    setDefaultModuleIds(Array.isArray(record.defaultModuleIds) ? record.defaultModuleIds.map(String) : []);
    setCodeEdited(true);
  }, [isCreate, record]);

  function update(name, value) {
    setValues((current) => {
      const next = { ...current, [name]: value };
      if (isCreate && name === 'name' && !codeEdited) next.code = slugifyCode(value);
      return next;
    });
    if (name === 'code') setCodeEdited(true);
    setErrors((current) => ({ ...current, [name]: '' }));
  }

  function selectType(id) {
    const next = new URLSearchParams(params);
    if (id) next.set('id', id);
    else next.delete('id');
    setParams(next, { replace: true });
  }

  function handleSubmit() {
    const nextErrors = {};
    if (!values.name.trim()) nextErrors.name = 'This field is required';
    if (!values.code.trim()) nextErrors.code = 'This field is required';
    if (!isCreate && !record) nextErrors.type = 'Select a business type to update';
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) {
      push(isCreate ? 'Please complete the business type fields.' : 'Please complete the business type fields before updating.', 'warning');
      return;
    }

    const payload = {
      name: values.name.trim(),
      code: values.code.trim(),
      description: values.description.trim(),
      defaultModuleIds,
    };

    if (isCreate) {
      createMutation.mutate(
        {
          name: payload.name,
          code: payload.code,
          ...(payload.description ? { description: payload.description } : {}),
          ...(payload.defaultModuleIds.length ? { defaultModuleIds: payload.defaultModuleIds } : {}),
        },
        {
          onSuccess: () => {
            push('Business type created');
            navigate(LIST_PATH);
          },
          onError: (error) => {
            setErrors(fieldErrorsFromApi(error));
            push(error.message || 'Unable to create this business type.', 'warning');
          },
        },
      );
      return;
    }

    updateMutation.mutate(
      { id: recordId(record), ...payload },
      {
        onSuccess: () => {
          push('Business type updated');
          navigate(LIST_PATH);
        },
        onError: (error) => {
          setErrors(fieldErrorsFromApi(error));
          push(error.message || 'Unable to update this business type.', 'warning');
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
      {loading ? <LoadingSpinner label="Loading business type form" /> : null}
      {typesQuery.error ? <p className="mt-4 text-sm text-warning">{typesQuery.error.message}</p> : null}
      {modulesQuery.error ? <p className="mt-4 text-sm text-warning">{modulesQuery.error.message}</p> : null}
      {!loading && !isCreate && selectedId && !record && !typesQuery.error ? (
        <p className="mt-4 text-sm text-muted">No matching business type was found.</p>
      ) : null}
      <form
        className="mt-5"
        onSubmit={(event) => {
          event.preventDefault();
          handleSubmit();
        }}
      >
        <div className="grid gap-x-6 gap-y-4 md:grid-cols-2">
          {!isCreate ? (
            <div className="md:col-span-2">
              <Select
                label="Business type"
                placeholder="Select business type"
                options={typeOptions}
                value={selectedId || null}
                onChange={(event) => selectType(event.target.value ?? '')}
              />
              {errors.type ? <p className="mt-1 text-xs text-warning">{errors.type}</p> : null}
            </div>
          ) : null}
          <div>
            <Input
              label="Name"
              value={values.name}
              placeholder="Enter business type name"
              autoFocus={isCreate}
              onChange={(event) => update('name', event.target.value)}
            />
            {errors.name ? <p className="mt-1 text-xs text-warning">{errors.name}</p> : null}
          </div>
          <div>
            <Input
              label="Code"
              value={values.code}
              placeholder="battery-shop"
              onChange={(event) => update('code', event.target.value)}
            />
            {errors.code ? <p className="mt-1 text-xs text-warning">{errors.code}</p> : null}
          </div>
          <div className="md:col-span-2">
            <Input
              label="Description"
              value={values.description}
              placeholder="Optional description"
              onChange={(event) => update('description', event.target.value)}
            />
          </div>
          <div className="md:col-span-2">
            <IdCheckboxList
              label="Default modules"
              items={moduleOptions}
              value={defaultModuleIds}
              onChange={setDefaultModuleIds}
              emptyLabel="Create modules first to attach them as defaults."
            />
          </div>
        </div>
        <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <button
            type="button"
            className="self-start text-sm font-medium text-[#7d91a8] transition hover:text-brand"
            onClick={() => navigate(LIST_PATH)}
          >
            Back to business type list
          </button>
          <Button type="submit" className="min-w-37 self-stretch sm:w-auto sm:self-auto" disabled={pending || loading}>
            {pending ? (isCreate ? 'Creating…' : 'Saving…') : isCreate ? 'Create business type →' : 'Save changes →'}
          </Button>
        </div>
      </form>
    </section>
  );
}
