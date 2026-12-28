import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Button from '../../../shared/components/Button.jsx';
import DashboardCard from '../../../shared/components/DashboardCard.jsx';
import Input from '../../../shared/components/Input.jsx';
import LoadingSpinner from '../../../shared/components/LoadingSpinner.jsx';
import { useToast } from '../../../shared/hooks/useToast.jsx';
import { fieldErrorsFromApi } from '../../../shared/utils/platformRecords.js';
import { useTenantSession } from '../../../shared/hooks/useTenantSession.jsx';
import { useTenantSettings, useUpdateSettings } from '../../../queries/tenant/tenant.queries.js';

function workflowSteps(screen) {
  return (screen.workflow || '')
    .split('→')
    .map((step) => step.trim())
    .filter(Boolean);
}

function fieldsForScreen(screen) {
  if (screen.screen === 'Currency') return [{ key: 'currency', label: 'Currency' }];
  if (screen.screen === 'Timezone') return [{ key: 'timezone', label: 'Timezone' }];
  if (screen.screen === 'Translation preferences') return [{ key: 'language', label: 'Language' }];
  return [
    { key: 'name', label: 'Business name' },
    { key: 'phone', label: 'Phone' },
    { key: 'email', label: 'Email' },
  ];
}

export default function TenantSettingsView({ screen }) {
  const navigate = useNavigate();
  const { push } = useToast();
  useTenantSession();
  const settingsQuery = useTenantSettings();
  const updateMutation = useUpdateSettings();
  const fields = fieldsForScreen(screen);
  const [values, setValues] = useState({});
  const [errors, setErrors] = useState({});
  const steps = workflowSteps(screen);
  const settings = settingsQuery.data || {};

  useEffect(() => {
    const next = {};
    fieldsForScreen(screen).forEach((field) => {
      next[field.key] = settings[field.key] ?? '';
    });
    setValues(next);
  }, [settings, screen]);

  function handleSubmit(event) {
    event.preventDefault();
    const payload = {
      ...(settings.version != null ? { version: settings.version } : {}),
    };
    fields.forEach((field) => {
      payload[field.key] = String(values[field.key] || '').trim();
    });
    updateMutation.mutate(payload, {
      onSuccess: () => {
        push('Settings updated');
        navigate(screen.ctaTo || screen.listTo);
      },
      onError: (error) => {
        setErrors(fieldErrorsFromApi(error));
        push(error.message || 'Unable to update settings.', 'warning');
      },
    });
  }

  return (
    <div className="grid gap-4 xl:grid-cols-[1.5fr_0.8fr]">
      <DashboardCard title={screen.screen}>
        {settingsQuery.isLoading ? <LoadingSpinner label="Loading settings" /> : null}
        {settingsQuery.error ? <p className="mb-3 text-sm text-warning">{settingsQuery.error.message}</p> : null}
        <form className="grid gap-4 md:grid-cols-2" onSubmit={handleSubmit}>
          {fields.map((field) => (
            <div key={field.key}>
              <Input
                label={field.label}
                type={field.key === 'email' ? 'email' : 'text'}
                value={values[field.key] ?? ''}
                onChange={(event) => {
                  setValues((current) => ({ ...current, [field.key]: event.target.value }));
                  setErrors((current) => ({ ...current, [field.label]: '' }));
                }}
              />
              {errors[field.label] || errors[field.key] ? (
                <p className="mt-1 text-xs text-warning">{errors[field.label] || errors[field.key]}</p>
              ) : null}
            </div>
          ))}
          <div className="md:col-span-2">
            <Button type="submit" disabled={updateMutation.isPending || settingsQuery.isLoading}>
              {updateMutation.isPending ? 'Saving…' : 'Continue →'}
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
