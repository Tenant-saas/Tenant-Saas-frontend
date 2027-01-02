import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { createIdempotencyKey } from '../../../api/platform.api.js';
import Button from '../../../shared/components/Button.jsx';
import DashboardCard from '../../../shared/components/DashboardCard.jsx';
import Input from '../../../shared/components/Input.jsx';
import PageHeader from '../../../shared/components/PageHeader.jsx';
import Select from '../../../shared/components/Select.jsx';
import WorkflowBanner from '../../../shared/components/WorkflowBanner.jsx';
import { useToast } from '../../../shared/hooks/useToast.jsx';
import { fieldErrorsFromApi, recordId, slugifyCode } from '../../../shared/utils/platformRecords.js';
import { useBusinessTypes, useModules, useOnboardTenant } from '../../../queries/platform/platform.queries.js';
import IdCheckboxList from '../components/IdCheckboxList.jsx';

const EMPTY = {
  name: '',
  code: '',
  slug: '',
  businessTypeId: '',
  ownerName: '',
  ownerEmail: '',
  ownerPhone: '',
  branchName: 'Main Branch',
  branchCode: 'main',
};

export default function CreateTenantPage() {
  const navigate = useNavigate();
  const { push } = useToast();
  const typesQuery = useBusinessTypes({ limit: 100 });
  const modulesQuery = useModules({ limit: 100 });
  const onboardMutation = useOnboardTenant();
  const [values, setValues] = useState(EMPTY);
  const [moduleIds, setModuleIds] = useState([]);
  const [errors, setErrors] = useState({});
  const [result, setResult] = useState(null);
  const [idempotencyKey] = useState(() => createIdempotencyKey());

  const typeOptions = useMemo(
    () =>
      (typesQuery.data?.items || [])
        .filter((item) => String(item.status || 'active').toLowerCase() !== 'disabled')
        .map((item) => ({
          value: recordId(item),
          label: item.name || item.code || recordId(item),
        })),
    [typesQuery.data],
  );
  const moduleOptions = useMemo(
    () =>
      (modulesQuery.data?.items || []).map((item) => ({
        id: recordId(item),
        name: item.name || item.code || recordId(item),
        code: item.code,
      })),
    [modulesQuery.data],
  );

  function update(name, value) {
    setValues((current) => {
      const next = { ...current, [name]: value };
      if (name === 'name') {
        next.slug = slugifyCode(value);
        next.code = next.slug.replace(/-/g, '_');
      }
      return next;
    });
    setErrors((current) => ({ ...current, [name]: '' }));
  }

  function handleSubmit(event) {
    event.preventDefault();
    const nextErrors = {};
    if (!values.name.trim()) nextErrors.name = 'Name is required';
    if (!values.businessTypeId) nextErrors.businessTypeId = 'Business type is required';
    if (!values.ownerName.trim()) nextErrors.ownerName = 'Owner name is required';
    if (!values.ownerEmail.trim()) nextErrors.ownerEmail = 'Owner email is required';
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) {
      push('Please complete the tenant onboarding fields.', 'warning');
      return;
    }

    onboardMutation.mutate(
      {
        idempotencyKey,
        payload: {
          name: values.name.trim(),
          code: slugifyCode(values.name).replace(/-/g, '_'),
          slug: slugifyCode(values.name),
          businessTypeId: values.businessTypeId,
          owner: {
            name: values.ownerName.trim(),
            email: values.ownerEmail.trim(),
            ...(values.ownerPhone.trim() ? { phone: values.ownerPhone.trim() } : {}),
          },
          branch: {
            name: values.branchName.trim() || 'Main Branch',
            code: values.branchCode.trim().toLowerCase() || 'main',
          },
          ...(moduleIds.length ? { moduleIds } : {}),
        },
      },
      {
        onSuccess: (data) => {
          setResult(data);
          push('Tenant onboarded');
        },
        onError: (error) => {
          setErrors(fieldErrorsFromApi(error));
          push(error.message || 'Unable to onboard this tenant.', 'warning');
        },
      },
    );
  }

  const invitationToken = result?.invitationToken || result?.owner?.invitationToken || result?.invitation?.token;

  return (
    <div className="space-y-5">
      <PageHeader
        title="Create tenant"
        subtitle="Onboard a business and invite its owner"
        cta="Back to tenant list"
        onCta={() => navigate('/super-admin/tenant-management/tenant-list')}
      />
      <div className="grid gap-4 xl:grid-cols-[1.5fr_0.8fr]">
        <DashboardCard title="Onboard tenant">
          <form className="grid gap-4 md:grid-cols-2" onSubmit={handleSubmit}>
            <div>
              <Input label="Name" value={values.name} onChange={(event) => update('name', event.target.value)} />
              {errors.name ? <p className="mt-1 text-xs text-warning">{errors.name}</p> : null}
            </div>
            <div>
              <Select
                label="Business type"
                placeholder="Select business type"
                options={typeOptions}
                value={values.businessTypeId || null}
                onChange={(event) => update('businessTypeId', event.target.value ?? '')}
              />
              {errors.businessTypeId ? <p className="mt-1 text-xs text-warning">{errors.businessTypeId}</p> : null}
              {typesQuery.isError ? <p className="mt-1 text-xs text-warning">{typesQuery.error.message}</p> : null}
            </div>
            <div>
              <Input label="Owner Name" value={values.ownerName} onChange={(event) => update('ownerName', event.target.value)} />
              {errors.ownerName || errors['owner.name'] ? (
                <p className="mt-1 text-xs text-warning">{errors.ownerName || errors['owner.name']}</p>
              ) : null}
            </div>
            <div>
              <Input
                label="Owner email"
                type="email"
                value={values.ownerEmail}
                onChange={(event) => update('ownerEmail', event.target.value)}
              />
              {errors.ownerEmail || errors['owner.email'] ? (
                <p className="mt-1 text-xs text-warning">{errors.ownerEmail || errors['owner.email']}</p>
              ) : null}
            </div>
            <div className="md:col-span-2">
              <Input
                label="Owner phone"
                value={values.ownerPhone}
                onChange={(event) => update('ownerPhone', event.target.value)}
              />
            </div>
            <div className="md:col-span-2">
              <IdCheckboxList
                label="Extra modules"
                items={moduleOptions}
                value={moduleIds}
                onChange={setModuleIds}
                emptyLabel="Create modules first if you want to assign extras during onboarding."
              />
            </div>
            <div className="md:col-span-2">
              <Button type="submit" disabled={onboardMutation.isPending}>
                {onboardMutation.isPending ? 'Onboarding…' : 'Onboard tenant →'}
              </Button>
            </div>
          </form>
        </DashboardCard>
        <DashboardCard title="Owner invitation">
          {invitationToken ? (
            <div className="space-y-3">
              <p className="text-sm text-muted">Copy this invitation token and send it to the owner. They can accept it, set a password, and sign in.</p>
              <code className="block break-all rounded-xl bg-canvas px-3 py-2 text-xs text-ink">{invitationToken}</code>
              <Button
                variant="secondary"
                onClick={() => {
                  navigator.clipboard?.writeText(invitationToken);
                  push('Invitation token copied');
                }}
              >
                Copy token
              </Button>
              <Button variant="outline" onClick={() => navigate(`/accept-invitation?token=${encodeURIComponent(invitationToken)}`)}>
                Open accept page →
              </Button>
            </div>
          ) : (
            <p className="text-sm text-muted">
              After onboarding, the API can return an invitation token for the owner. Tenant creation requires an Idempotency-Key header.
            </p>
          )}
        </DashboardCard>
      </div>
      <WorkflowBanner
        workflow="Choose business type → enter owner details → send onboardTenant with Idempotency-Key"
        constraint="The same Idempotency-Key and body replay the original result. A different body with the same key returns 409."
      />
    </div>
  );
}
