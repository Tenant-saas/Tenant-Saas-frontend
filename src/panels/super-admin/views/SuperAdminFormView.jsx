import { useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { createIdempotencyKey } from '../../../api/platform.api.js';
import Button from '../../../shared/components/Button.jsx';
import DashboardCard from '../../../shared/components/DashboardCard.jsx';
import Input from '../../../shared/components/Input.jsx';
import Select from '../../../shared/components/Select.jsx';
import { useToast } from '../../../shared/hooks/useToast.jsx';
import { nextScreenPath } from '../../../shared/utils/screens.js';
import { fieldErrorsFromApi, recordId, slugifyCode, splitCsv } from '../../../shared/utils/platformRecords.js';
import {
  useBusinessTypes,
  useCreateAdmin,
  useCreateModule,
  useModules,
  useOnboardTenant,
} from '../../../queries/platform/platform.queries.js';
import IdCheckboxList from '../components/IdCheckboxList.jsx';
import { unavailableMessage } from '../utils/mapPlatformRows.js';

function workflowSteps(screen) {
  return (screen.workflow || '')
    .split('→')
    .map((step) => step.trim())
    .filter(Boolean);
}

function initialValues(fields) {
  return fields.reduce((values, field) => {
    values[field.label] = field.value ?? '';
    return values;
  }, {});
}

export default function SuperAdminFormView({ screen }) {
  const navigate = useNavigate();
  const { push } = useToast();
  const fields = screen.fields?.length ? screen.fields : [{ label: 'Name', value: '' }];
  const [values, setValues] = useState(() => initialValues(fields));
  const [errors, setErrors] = useState({});
  const [moduleIds, setModuleIds] = useState([]);
  const [dependencyIds, setDependencyIds] = useState([]);
  const [invitationToken, setInvitationToken] = useState('');
  const idempotencyRef = useRef({ key: createIdempotencyKey(), fingerprint: '' });
  const typesQuery = useBusinessTypes({ limit: 100 }, { enabled: screen.screen === 'Create tenant' });
  const modulesQuery = useModules({ limit: 100 }, { enabled: screen.screen === 'Create tenant' || screen.screen === 'Create module' });
  const onboardMutation = useOnboardTenant();
  const createModuleMutation = useCreateModule();
  const createAdminMutation = useCreateAdmin();
  const steps = workflowSteps(screen);
  const pending = onboardMutation.isPending || createModuleMutation.isPending || createAdminMutation.isPending;

  const typeOptions = useMemo(
    () =>
      (typesQuery.data?.items || [])
        .filter((item) => String(item.status || 'active').toLowerCase() !== 'disabled')
        .map((item) => ({ value: recordId(item), label: item.name || item.code || recordId(item) })),
    [typesQuery.data],
  );
  const moduleOptions = useMemo(
    () => (modulesQuery.data?.items || []).map((item) => ({ id: recordId(item), name: item.name || item.code, code: item.code })),
    [modulesQuery.data],
  );

  const liveForm = ['Create tenant', 'Create module', 'Create admin', 'Invitation', 'Filter'].includes(screen.screen);

  function update(label, value) {
    setValues((current) => {
      const next = { ...current, [label]: value };
      if (screen.screen === 'Create tenant' && label === 'Name') {
        next.Slug = slugifyCode(value);
        next.Code = next.Slug.replace(/-/g, '_');
      }
      return next;
    });
    setErrors((current) => ({ ...current, [label]: '' }));
  }

  function requireFields(labels) {
    const nextErrors = {};
    labels.forEach((label) => {
      if (!String(values[label] || '').trim()) nextErrors[label] = 'This field is required';
    });
    setErrors(nextErrors);
    return !Object.keys(nextErrors).length;
  }

  function handleSubmit(event) {
    event.preventDefault();

    if (screen.screen === 'Create tenant') {
      if (!requireFields(['Name', 'Business type', 'Owner', 'Owner email'])) {
        push('Please complete the required fields.', 'warning');
        return;
      }
      const slug = slugifyCode(values.Name);
      const payload = {
        name: values.Name.trim(),
        code: slug.replace(/-/g, '_'),
        slug,
        businessTypeId: String(values['Business type'] || '').trim(),
        owner: {
          name: values.Owner.trim(),
          email: values['Owner email'].trim(),
          ...(values['Owner phone']?.trim() ? { phone: values['Owner phone'].trim() } : {}),
        },
        branch: {
          name: String(values['Branch name'] || 'Main Branch').trim() || 'Main Branch',
          code: String(values['Branch code'] || 'main').trim().toLowerCase() || 'main',
        },
        ...(moduleIds.length ? { moduleIds } : {}),
      };
      const fingerprint = JSON.stringify(payload);
      if (idempotencyRef.current.fingerprint && idempotencyRef.current.fingerprint !== fingerprint) {
        idempotencyRef.current.key = createIdempotencyKey();
      }
      idempotencyRef.current.fingerprint = fingerprint;
      onboardMutation.mutate(
        {
          idempotencyKey: idempotencyRef.current.key,
          payload,
        },
        {
          onSuccess: (data) => {
            const token = data?.invitationToken || data?.owner?.invitationToken || data?.invitation?.token || '';
            setInvitationToken(token);
            push('Tenant onboarded');
          },
          onError: (error) => {
            setErrors(fieldErrorsFromApi(error));
            push(error.message || 'Unable to onboard this tenant.', 'warning');
          },
        },
      );
      return;
    }

    if (screen.screen === 'Create module') {
      if (!requireFields(['Name', 'Code'])) {
        push('Please complete the required fields.', 'warning');
        return;
      }
      createModuleMutation.mutate(
        {
          name: values.Name.trim(),
          code: values.Code.trim(),
          ...(splitCsv(values.Permissions).length ? { permissions: splitCsv(values.Permissions) } : {}),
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
      return;
    }

    if (screen.screen === 'Create admin' || screen.screen === 'Invitation') {
      if (!requireFields(screen.screen === 'Invitation' ? ['Email', 'Password'] : ['Email', 'Password'])) {
        push('Please complete the required fields.', 'warning');
        return;
      }
      if (String(values.Password || '').length < 10) {
        setErrors((current) => ({ ...current, Password: 'Use at least 10 characters' }));
        push('Password must be at least 10 characters.', 'warning');
        return;
      }
      createAdminMutation.mutate(
        {
          email: values.Email.trim(),
          password: values.Password,
          ...(values.Name?.trim() ? { name: values.Name.trim() } : {}),
        },
        {
          onSuccess: () => {
            push('Platform administrator created');
            navigate('/super-admin/platform-administrators-and-roles/platform-accounts');
          },
          onError: (error) => {
            setErrors(fieldErrorsFromApi(error));
            push(error.message || 'Unable to create this administrator.', 'warning');
          },
        },
      );
      return;
    }

    if (screen.screen === 'Filter') {
      const search = [values.Actor, values.Event].filter(Boolean).join(' ').trim();
      navigate(`/super-admin/audit-logs/audit-list${search ? `?search=${encodeURIComponent(search)}` : ''}`);
      return;
    }

    push(unavailableMessage(screen), 'warning');
  }

  const hiddenTenantFields = new Set(['Code', 'Slug', 'Branch name', 'Branch code']);
  const visibleFields =
    screen.screen === 'Invitation'
      ? [
          { label: 'Name', value: '' },
          { label: 'Email', value: '' },
          { label: 'Password', value: '' },
          { label: 'Role', value: 'Platform owner' },
        ]
      : screen.screen === 'Create tenant'
        ? fields.filter((field) => !hiddenTenantFields.has(field.label))
        : fields;

  return (
    <div className="grid gap-4 xl:grid-cols-[1.5fr_0.8fr]">
      <DashboardCard title={screen.screen}>
        <form className="grid gap-4 md:grid-cols-2" onSubmit={handleSubmit}>
          {visibleFields.map((field) => (
            <div key={field.label}>
              {screen.screen === 'Create tenant' && field.label === 'Business type' ? (
                <Select
                  label="Business type"
                  placeholder="Select business type"
                  options={typeOptions}
                  value={values['Business type'] || null}
                  onChange={(event) => update('Business type', event.target.value ?? '')}
                />
              ) : (
                <Input
                  label={screen.screen === 'Create tenant' && field.label === 'Owner' ? 'Owner Name' : field.label}
                  type={field.label === 'Password' ? 'password' : field.label.toLowerCase().includes('email') ? 'email' : 'text'}
                  value={values[field.label] ?? ''}
                  onChange={(event) => update(field.label, event.target.value)}
                />
              )}
              {errors[field.label] ? <p className="mt-1 text-xs text-warning">{errors[field.label]}</p> : null}
            </div>
          ))}
          {screen.screen === 'Create tenant' ? (
            <div className="md:col-span-2">
              <IdCheckboxList label="Extra modules" items={moduleOptions} value={moduleIds} onChange={setModuleIds} />
            </div>
          ) : null}
          {screen.screen === 'Create module' ? (
            <div className="md:col-span-2">
              <IdCheckboxList label="Dependencies" items={moduleOptions} value={dependencyIds} onChange={setDependencyIds} />
            </div>
          ) : null}
          {invitationToken ? (
            <div className="md:col-span-2 rounded-xl bg-canvas px-4 py-3">
              <p className="text-sm font-medium text-ink">Owner invitation token</p>
              <code className="mt-2 block break-all text-xs text-muted">{invitationToken}</code>
            </div>
          ) : null}
          <div className="md:col-span-2">
            <Button type="submit" disabled={pending}>
              {pending ? 'Saving…' : 'Continue →'}
            </Button>
          </div>
        </form>
        {!liveForm ? <p className="mt-3 text-xs text-muted">{unavailableMessage(screen)}</p> : null}
      </DashboardCard>
      <DashboardCard title="Workflow">
        <ol className="space-y-4">
          {steps.map((step, index) => (
            <li key={step} className="flex items-center gap-3 text-sm text-ink">
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-brand-soft text-sm font-semibold text-brand">
                {index + 1}
              </span>
              {step}
            </li>
          ))}
        </ol>
      </DashboardCard>
    </div>
  );
}
