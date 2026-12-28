import { useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import Button from '../../../shared/components/Button.jsx';
import DashboardCard from '../../../shared/components/DashboardCard.jsx';
import Input from '../../../shared/components/Input.jsx';
import PageHeader from '../../../shared/components/PageHeader.jsx';
import WorkflowBanner from '../../../shared/components/WorkflowBanner.jsx';
import { useToast } from '../../../shared/hooks/useToast.jsx';
import { fieldErrorsFromApi, pick, recordId } from '../../../shared/utils/platformRecords.js';
import { useBusinessTypes, useCreateBusinessType, useModules } from '../../../queries/platform/platform.queries.js';
import IdCheckboxList from '../components/IdCheckboxList.jsx';

export default function CreateBusinessTypePage() {
  const navigate = useNavigate();
  const { push } = useToast();
  const [params] = useSearchParams();
  const selectedId = params.get('id') || '';
  const typesQuery = useBusinessTypes({ limit: 100 });
  const modulesQuery = useModules({ limit: 100 });
  const createMutation = useCreateBusinessType();
  const selected = (typesQuery.data?.items || []).find((item) => recordId(item) === selectedId);
  const [name, setName] = useState('');
  const [code, setCode] = useState('');
  const [description, setDescription] = useState('');
  const [defaultModuleIds, setDefaultModuleIds] = useState([]);
  const [errors, setErrors] = useState({});

  const moduleOptions = useMemo(
    () =>
      (modulesQuery.data?.items || []).map((item) => ({
        id: recordId(item),
        name: item.name || item.code || recordId(item),
        code: item.code,
      })),
    [modulesQuery.data],
  );

  function handleSubmit(event) {
    event.preventDefault();
    const nextErrors = {};
    if (!name.trim()) nextErrors.name = 'Name is required';
    if (!code.trim()) nextErrors.code = 'Code is required';
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) {
      push('Please complete the business type fields.', 'warning');
      return;
    }
    createMutation.mutate(
      {
        name: name.trim(),
        code: code.trim(),
        ...(description.trim() ? { description: description.trim() } : {}),
        ...(defaultModuleIds.length ? { defaultModuleIds } : {}),
      },
      {
        onSuccess: () => {
          push('Business type created');
          navigate('/super-admin/business-types/business-type-list');
        },
        onError: (error) => {
          setErrors(fieldErrorsFromApi(error));
          push(error.message || 'Unable to create this business type.', 'warning');
        },
      },
    );
  }

  return (
    <div className="space-y-5">
      <PageHeader
        title={selected ? pick(selected, ['name']) : 'Create business type'}
        subtitle="Name the type, then attach the default module catalogue"
        cta="Back to business types"
        onCta={() => navigate('/super-admin/business-types/business-type-list')}
      />
      {selected ? (
        <DashboardCard title="Selected business type">
          <dl className="grid gap-4 md:grid-cols-2">
            <div className="rounded-xl bg-canvas px-4 py-3">
              <dt className="text-xs uppercase tracking-wide text-muted">Name</dt>
              <dd className="mt-1 text-sm font-medium text-ink">{pick(selected, ['name'])}</dd>
            </div>
            <div className="rounded-xl bg-canvas px-4 py-3">
              <dt className="text-xs uppercase tracking-wide text-muted">Code</dt>
              <dd className="mt-1 text-sm font-medium text-ink">{pick(selected, ['code'])}</dd>
            </div>
            <div className="rounded-xl bg-canvas px-4 py-3 md:col-span-2">
              <dt className="text-xs uppercase tracking-wide text-muted">Description</dt>
              <dd className="mt-1 text-sm font-medium text-ink">{pick(selected, ['description'])}</dd>
            </div>
            <div className="rounded-xl bg-canvas px-4 py-3 md:col-span-2">
              <dt className="text-xs uppercase tracking-wide text-muted">Default modules</dt>
              <dd className="mt-1 text-sm font-medium text-ink">
                {Array.isArray(selected.defaultModuleIds) && selected.defaultModuleIds.length
                  ? selected.defaultModuleIds
                      .map((id) => {
                        const match = (modulesQuery.data?.items || []).find((item) => recordId(item) === id);
                        return match?.name || match?.code || id;
                      })
                      .join(', ')
                  : pick(selected, ['defaultModules', 'modules'])}
              </dd>
            </div>
          </dl>
        </DashboardCard>
      ) : (
        <DashboardCard title="New business type">
          <form className="grid gap-4 md:grid-cols-2" onSubmit={handleSubmit}>
            <div>
              <Input label="Name" value={name} onChange={(event) => setName(event.target.value)} />
              {errors.name ? <p className="mt-1 text-xs text-warning">{errors.name}</p> : null}
            </div>
            <div>
              <Input label="Code" value={code} onChange={(event) => setCode(event.target.value)} />
              {errors.code ? <p className="mt-1 text-xs text-warning">{errors.code}</p> : null}
            </div>
            <div className="md:col-span-2">
              <Input label="Description" value={description} onChange={(event) => setDescription(event.target.value)} />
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
            <div className="md:col-span-2">
              <Button type="submit" disabled={createMutation.isPending}>
                {createMutation.isPending ? 'Creating…' : 'Create business type →'}
              </Button>
            </div>
          </form>
        </DashboardCard>
      )}
      <WorkflowBanner
        workflow="Create catalogue modules → create a business type → onboard a tenant with that type"
        constraint="createBusinessType accepts name, code, optional description, and defaultModuleIds."
      />
    </div>
  );
}
