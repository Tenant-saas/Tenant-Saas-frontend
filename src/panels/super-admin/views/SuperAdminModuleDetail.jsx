import { useMemo } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Avatar, Chip } from '@heroui/react';
import Button from '../../../shared/components/Button.jsx';
import LoadingSpinner from '../../../shared/components/LoadingSpinner.jsx';
import Select from '../../../shared/components/Select.jsx';
import { formatDisplayDate } from '../../../shared/utils/dates.js';
import { recordId, titleCase } from '../../../shared/utils/platformRecords.js';
import { initials, statusTone } from '../../../shared/utils/status.js';
import { useBusinessTypes, useModules } from '../../../queries/platform/platform.queries.js';

const LIST_PATH = '/super-admin/module-management/module-catalogue';
const EDIT_PATH = '/super-admin/module-management/edit-module';
const DETAIL_PATH = '/super-admin/module-management/detail';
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

function asList(value) {
  if (Array.isArray(value)) return value.filter(Boolean);
  if (!value) return [];
  return [value];
}

export default function SuperAdminModuleDetail() {
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const selectedId = params.get('id') || '';
  const modulesQuery = useModules({ limit: 100 });
  const typesQuery = useBusinessTypes({ limit: 100 });
  const modules = modulesQuery.data?.items || [];
  const record = modules.find((item) => recordId(item) === selectedId) || null;
  const loading = modulesQuery.isLoading || typesQuery.isLoading;
  const error = modulesQuery.error || typesQuery.error;
  const status = titleCase(record?.status || 'Active');
  const permissions = asList(record?.permissions).map(String);
  const dependencyIds = asList(record?.dependencyIds).map((item) => (typeof item === 'object' ? recordId(item) : String(item)));

  const moduleOptions = useMemo(
    () => modules.map((item) => ({ value: recordId(item), label: item.name || item.code || recordId(item) })),
    [modules],
  );
  const dependencies = dependencyIds.map((id) => modules.find((item) => recordId(item) === id) || { id, name: id, code: '' });
  const usedBy = (typesQuery.data?.items || []).filter((item) =>
    asList(item.defaultModuleIds).map(String).includes(selectedId),
  );

  function selectModule(id) {
    const next = new URLSearchParams(params);
    if (id) next.set('id', id);
    else next.delete('id');
    setParams(next, { replace: true });
  }

  return (
    <section className="rounded-[22px] border border-[#e6edf6] bg-white px-5 py-5 shadow-[0_12px_32px_rgba(20,40,80,0.04)] md:px-7 md:py-6">
      <div className="flex items-start justify-between gap-3 border-b border-[#eef2f7] pb-4">
        <h2 className="min-w-0 text-lg font-semibold tracking-tight text-ink md:text-[22px]">Detail</h2>
        <p className="shrink-0 whitespace-nowrap pt-1 text-sm text-[#8aa0b8]">{formatDisplayDate()}</p>
      </div>

      {loading ? <LoadingSpinner label="Loading module" /> : null}
      {error ? <p className="mt-4 text-sm text-warning">{error.message}</p> : null}

      <div className="mt-5">
        <Select
          label="Module"
          placeholder="Select module"
          options={moduleOptions}
          value={selectedId || null}
          onChange={(event) => selectModule(event.target.value ?? '')}
        />
      </div>

      {!loading && selectedId && !record && !error ? (
        <p className="mt-4 text-sm text-muted">No matching module was found.</p>
      ) : null}

      {record ? (
        <div className="mt-6 space-y-6">
          <div className="flex flex-col gap-4 rounded-2xl border border-line bg-canvas/50 p-4 md:flex-row md:items-center md:justify-between">
            <div className="flex items-center gap-3">
              <Avatar size="lg" color="accent">
                <Avatar.Fallback>{initials(record.name || record.code || 'M')}</Avatar.Fallback>
              </Avatar>
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="text-xl font-semibold tracking-tight text-ink">{record.name}</h3>
                  <Chip color={CHIP_COLORS[statusTone(status)] || 'default'} size="sm" variant="soft">
                    {status}
                  </Chip>
                </div>
                <p className="mt-1 text-sm text-muted">{record.code}</p>
              </div>
            </div>
            <Button variant="outline" onClick={() => navigate(`${EDIT_PATH}?id=${encodeURIComponent(recordId(record))}`)}>
              Edit module
            </Button>
          </div>

          <div>
            <h3 className="mb-3 text-sm font-semibold text-ink">Catalogue record</h3>
            <div className="grid gap-3 md:grid-cols-3">
              <Fact label="Name" value={record.name} />
              <Fact label="Code" value={record.code} />
              <Fact label="Status" value={status} />
            </div>
          </div>

          <div>
            <h3 className="mb-3 text-sm font-semibold text-ink">Permissions</h3>
            {permissions.length ? (
              <div className="flex flex-wrap gap-2">
                {permissions.map((permission) => (
                  <Chip key={permission} color="accent" size="sm" variant="soft">
                    {permission}
                  </Chip>
                ))}
              </div>
            ) : (
              <p className="text-sm text-muted">No permissions published for this module.</p>
            )}
          </div>

          <div>
            <h3 className="mb-3 text-sm font-semibold text-ink">Dependencies</h3>
            {dependencies.length ? (
              <div className="grid gap-3 md:grid-cols-2">
                {dependencies.map((module) => (
                  <button
                    key={recordId(module) || module.name}
                    type="button"
                    className="rounded-xl border border-line bg-canvas px-4 py-3 text-left transition hover:border-brand/40 hover:bg-brand-soft"
                    onClick={() => navigate(`${DETAIL_PATH}?id=${encodeURIComponent(recordId(module) || module.id)}`)}
                  >
                    <p className="text-sm font-semibold text-ink">{module.name}</p>
                    <p className="mt-1 text-xs text-muted">{module.code || recordId(module)}</p>
                  </button>
                ))}
              </div>
            ) : (
              <p className="text-sm text-muted">This module has no catalogue dependencies.</p>
            )}
          </div>

          <div>
            <h3 className="mb-3 text-sm font-semibold text-ink">Used by business types</h3>
            {usedBy.length ? (
              <div className="flex flex-wrap gap-2">
                {usedBy.map((type) => (
                  <Chip key={recordId(type)} color="accent" size="sm" variant="soft">
                    {type.name}
                    {type.code ? ` · ${type.code}` : ''}
                  </Chip>
                ))}
              </div>
            ) : (
              <p className="text-sm text-muted">No business type currently uses this module as a default.</p>
            )}
          </div>

          <Fact label="Module ID" value={recordId(record)} />
        </div>
      ) : null}

      <div className="mt-7">
        <button
          type="button"
          className="text-sm font-medium text-[#7d91a8] transition hover:text-brand"
          onClick={() => navigate(LIST_PATH)}
        >
          Back to module catalogue
        </button>
      </div>
    </section>
  );
}
