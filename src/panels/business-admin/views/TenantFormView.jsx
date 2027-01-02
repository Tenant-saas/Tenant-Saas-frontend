import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { createIdempotencyKey } from '../../../api/tenant.api.js';
import Button from '../../../shared/components/Button.jsx';
import DashboardCard from '../../../shared/components/DashboardCard.jsx';
import Input from '../../../shared/components/Input.jsx';
import MultiSelect from '../../../shared/components/MultiSelect.jsx';
import Select from '../../../shared/components/Select.jsx';
import { useToast } from '../../../shared/hooks/useToast.jsx';
import { fieldErrorsFromApi, recordId, slugifyCode, splitCsv } from '../../../shared/utils/platformRecords.js';
import { nextScreenPath } from '../../../shared/utils/screens.js';
import { useTenantSession } from '../../../shared/hooks/useTenantSession.jsx';
import { useBranches, useCreateBranch, useCreateRole, useInviteMembership, useRoles } from '../../../queries/tenant/tenant.queries.js';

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

export default function TenantFormView({ screen }) {
  const navigate = useNavigate();
  const { push } = useToast();
  useTenantSession();
  const fields = screen.fields?.length ? screen.fields : [{ label: 'Name', value: '' }];
  const [values, setValues] = useState(() => initialValues(fields));
  const [errors, setErrors] = useState({});
  const [invitationToken, setInvitationToken] = useState('');
  const [allBranches, setAllBranches] = useState(true);
  const [branchIds, setBranchIds] = useState([]);
  const [idempotencyKey] = useState(() => createIdempotencyKey(screen.screen === 'Invitation' ? 'invite' : 'tenant'));
  const rolesQuery = useRoles({ limit: 100 }, { enabled: screen.screen === 'Invitation' });
  const branchesQuery = useBranches({ limit: 100 }, { enabled: screen.screen === 'Invitation' });
  const createBranchMutation = useCreateBranch();
  const createRoleMutation = useCreateRole();
  const inviteMutation = useInviteMembership();
  const pending = createBranchMutation.isPending || createRoleMutation.isPending || inviteMutation.isPending;
  const steps = workflowSteps(screen);

  const roleOptions = useMemo(
    () => (rolesQuery.data?.items || []).map((item) => ({ value: recordId(item), label: item.name || item.code || recordId(item) })),
    [rolesQuery.data],
  );
  const branchOptions = useMemo(
    () =>
      (branchesQuery.data?.items || []).map((item) => ({
        value: recordId(item),
        label: item.name || item.code || recordId(item),
      })),
    [branchesQuery.data],
  );
  const allBranchIds = useMemo(() => branchOptions.map((item) => item.value).filter(Boolean), [branchOptions]);
  const allBranchKey = allBranchIds.join(',');

  useEffect(() => {
    if (screen.screen !== 'Invitation' || !allBranches) return;
    setBranchIds(allBranchIds);
  }, [allBranchIds, allBranches, allBranchKey, screen.screen]);

  function update(label, value) {
    setValues((current) => {
      const next = { ...current, [label]: value };
      if ((screen.screen === 'Create branch' || screen.screen === 'Create role') && label === 'Name' && !current.Code) {
        next.Code = slugifyCode(value).replace(/-/g, '_').toUpperCase();
      }
      return next;
    });
    setErrors((current) => ({ ...current, [label]: '' }));
  }

  function toggleAllBranches(checked) {
    setAllBranches(checked);
    setBranchIds(checked ? allBranchIds : branchIds);
    setErrors((current) => ({ ...current, Branch: '' }));
  }

  function updateBranches(nextIds) {
    const ids = Array.isArray(nextIds) ? nextIds.map(String).filter(Boolean) : [];
    setBranchIds(ids);
    setAllBranches(allBranchIds.length > 0 && ids.length === allBranchIds.length);
    setErrors((current) => ({ ...current, Branch: '' }));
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

    if (screen.screen === 'Create branch') {
      if (!requireFields(['Name', 'Code'])) {
        push('Please complete the required fields.', 'warning');
        return;
      }
      createBranchMutation.mutate(
        {
          idempotencyKey,
          payload: {
            name: values.Name.trim(),
            code: values.Code.trim(),
            ...(values.Address?.trim() ? { address: values.Address.trim() } : {}),
            ...(values.Phone?.trim() ? { phone: values.Phone.trim() } : {}),
          },
        },
        {
          onSuccess: () => {
            push('Branch created');
            navigate('/business-admin/branches-and-warehouses/branch-list');
          },
          onError: (error) => {
            setErrors(fieldErrorsFromApi(error));
            push(error.message || 'Unable to create this branch.', 'warning');
          },
        },
      );
      return;
    }

    if (screen.screen === 'Create role') {
      if (!requireFields(['Name', 'Code', 'Permissions'])) {
        push('Please complete the required fields.', 'warning');
        return;
      }
      createRoleMutation.mutate(
        {
          idempotencyKey,
          payload: {
            name: values.Name.trim(),
            code: values.Code.trim(),
            permissions: splitCsv(values.Permissions),
          },
        },
        {
          onSuccess: () => {
            push('Role created');
            navigate('/business-admin/users-employees-and-roles/role-list');
          },
          onError: (error) => {
            setErrors(fieldErrorsFromApi(error));
            push(error.message || 'Unable to create this role.', 'warning');
          },
        },
      );
      return;
    }

    if (screen.screen === 'Invitation') {
      const nextErrors = {};
      if (!String(values.Email || '').trim()) nextErrors.Email = 'This field is required';
      if (!String(values.Role || '').trim()) nextErrors.Role = 'This field is required';
      if (!allBranches && !branchIds.length) nextErrors.Branch = 'Select at least one branch';
      setErrors(nextErrors);
      if (Object.keys(nextErrors).length) {
        push('Please complete the required fields.', 'warning');
        return;
      }
      inviteMutation.mutate(
        {
          idempotencyKey,
          payload: {
            email: values.Email.trim(),
            roleId: values.Role,
            allBranches,
            branchIds: allBranches ? allBranchIds : branchIds,
          },
        },
        {
          onSuccess: (data) => {
            const token = data?.invitationToken || data?.invitation?.token || data?.token || '';
            setInvitationToken(token);
            push('Invitation sent');
          },
          onError: (error) => {
            setErrors(fieldErrorsFromApi(error));
            push(error.message || 'Unable to invite this member.', 'warning');
          },
        },
      );
      return;
    }

    if (screen.screen === 'Filter') {
      const search = [values.Actor, values.Event, values.Date].filter(Boolean).join(' ').trim();
      navigate(`/business-admin/business-audit-and-activity/audit-list${search ? `?search=${encodeURIComponent(search)}` : ''}`);
      return;
    }

    push(`${screen.screen} saved.`);
    navigate(nextScreenPath(screen));
  }

  return (
    <div className="grid gap-4 xl:grid-cols-[1.5fr_0.8fr]">
      <DashboardCard title={screen.screen}>
        <form className="grid gap-4 md:grid-cols-2" onSubmit={handleSubmit}>
          {fields.map((field) => (
            <div key={field.label}>
              {screen.screen === 'Invitation' && field.label === 'Role' ? (
                <Select
                  label="Role"
                  placeholder="Select role"
                  options={roleOptions}
                  value={values.Role || null}
                  onChange={(event) => update('Role', event.target.value ?? '')}
                />
              ) : (
                <Input
                  label={field.label}
                  type={field.label.toLowerCase().includes('email') ? 'email' : 'text'}
                  value={values[field.label] ?? ''}
                  onChange={(event) => update(field.label, event.target.value)}
                />
              )}
              {errors[field.label] ? <p className="mt-1 text-xs text-warning">{errors[field.label]}</p> : null}
            </div>
          ))}
          {screen.screen === 'Invitation' ? (
            <div className="md:col-span-2">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
                <div className="min-w-0 flex-1">
                  <MultiSelect
                    label="Branch"
                    placeholder="Select branches"
                    options={branchOptions}
                    value={branchIds}
                    onChange={updateBranches}
                  />
                </div>
                <label className="flex h-11 shrink-0 items-center gap-2 rounded-xl border border-line bg-canvas px-3 text-sm font-medium text-ink">
                  <input
                    type="checkbox"
                    className="h-4 w-4 rounded border-line accent-brand"
                    checked={allBranches}
                    onChange={(event) => toggleAllBranches(event.target.checked)}
                  />
                  All Branch
                </label>
              </div>
              {errors.Branch ? <p className="mt-1 text-xs text-warning">{errors.Branch}</p> : null}
            </div>
          ) : null}
          {invitationToken ? (
            <div className="md:col-span-2 rounded-xl bg-canvas px-4 py-3">
              <p className="text-sm font-medium text-ink">Invitation token</p>
              <code className="mt-2 block break-all text-xs text-muted">{invitationToken}</code>
            </div>
          ) : null}
          <div className="md:col-span-2">
            <Button type="submit" disabled={pending}>
              {pending ? 'Saving…' : 'Continue →'}
            </Button>
          </div>
        </form>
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
