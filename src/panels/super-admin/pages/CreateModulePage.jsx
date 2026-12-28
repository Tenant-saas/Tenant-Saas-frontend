import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Button from '../../../shared/components/Button.jsx';
import DashboardCard from '../../../shared/components/DashboardCard.jsx';
import Input from '../../../shared/components/Input.jsx';
import PageHeader from '../../../shared/components/PageHeader.jsx';
import WorkflowBanner from '../../../shared/components/WorkflowBanner.jsx';
import { useToast } from '../../../shared/hooks/useToast.jsx';
import { fieldErrorsFromApi, recordId, splitCsv } from '../../../shared/utils/platformRecords.js';
import { useCreateModule, useModules } from '../../../queries/platform/platform.queries.js';
import IdCheckboxList from '../components/IdCheckboxList.jsx';

export default function CreateModulePage() {
  const navigate = useNavigate();
  const { push } = useToast();
  const modulesQuery = useModules({ limit: 100 });
  const createMutation = useCreateModule();
  const [name, setName] = useState('');
  const [code, setCode] = useState('');
  const [permissions, setPermissions] = useState('');
  const [dependencyIds, setDependencyIds] = useState([]);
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
      push('Please complete the module fields.', 'warning');
      return;
    }
    const permissionList = splitCsv(permissions);
    createMutation.mutate(
      {
        name: name.trim(),
        code: code.trim(),
        ...(permissionList.length ? { permissions: permissionList } : {}),
        ...(dependencyIds.length ? { dependencyIds } : {}),
      },
      {
        onSuccess: () => {
          push('Module created');
          navigate('/super-admin/module-management/module-catalogue');
        },
        onError: (error) => {
          setErrors(fieldErrorsFromApi(error));
          push(error.message || 'Unable to create this module.', 'warning');
        },
      },
    );
  }

  return (
    <div className="space-y-5">
      <PageHeader
        title="Create module"
        subtitle="Add a catalogue module that business types can enable by default"
        cta="Back to module catalogue"
        onCta={() => navigate('/super-admin/module-management/module-catalogue')}
      />
      <DashboardCard title="New module">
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
            <Input
              label="Permissions"
              placeholder="inventory.read, inventory.write"
              value={permissions}
              onChange={(event) => setPermissions(event.target.value)}
            />
          </div>
          <div className="md:col-span-2">
            <IdCheckboxList
              label="Dependencies"
              items={moduleOptions}
              value={dependencyIds}
              onChange={setDependencyIds}
              emptyLabel="No existing modules to depend on."
            />
          </div>
          <div className="md:col-span-2">
            <Button type="submit" disabled={createMutation.isPending}>
              {createMutation.isPending ? 'Creating…' : 'Create module →'}
            </Button>
          </div>
        </form>
      </DashboardCard>
      <WorkflowBanner
        workflow="Create module → publish permissions → assign it to a business type"
        constraint="createModule accepts name, code, optional permissions, and dependencyIds."
      />
    </div>
  );
}
