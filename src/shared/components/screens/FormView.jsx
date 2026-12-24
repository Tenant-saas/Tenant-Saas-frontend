import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import Button from '../Button.jsx';
import DashboardCard from '../DashboardCard.jsx';
import Input from '../Input.jsx';
import { useToast } from '../../hooks/useToast.jsx';
import { getCollection } from '../../mock-data/index.js';
import { nextScreenPath } from '../../utils/screens.js';

function workflowSteps(screen) {
  return (screen.workflow || '')
    .split('→')
    .map((step) => step.trim())
    .filter(Boolean);
}

export default function FormView({ screen }) {
  const navigate = useNavigate();
  const { push } = useToast();
  const [params] = useSearchParams();
  const recordId = params.get('id');
  const fields = screen.fields?.length
    ? screen.fields
    : [
        { label: 'Name', value: '' },
        { label: 'Status', value: 'Active' },
      ];
  const initial = useMemo(() => {
    const values = {};
    const record = getCollection(screen.data || screen.listData).find(
      (item) => String(item.id ?? item.name) === String(recordId),
    );
    fields.forEach((field) => {
      const recordValue = record?.[field.label] ?? record?.[field.label.toLowerCase()];
      values[field.label] = recordValue ?? field.value;
    });
    if (record?.name && values.Name !== undefined) values.Name = record.name;
    if (record?.status && values.Status !== undefined) values.Status = record.status;
    return values;
  }, [screen, recordId]);
  const [values, setValues] = useState(initial);
  const [errors, setErrors] = useState({});
  const steps = workflowSteps(screen);

  useEffect(() => {
    setValues(initial);
    setErrors({});
  }, [initial]);

  function handleSubmit(event) {
    event.preventDefault();
    const nextErrors = {};
    fields.forEach((field) => {
      if (!String(values[field.label] || '').trim()) nextErrors[field.label] = 'This field is required';
    });
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) {
      push('Please complete the required fields.', 'warning');
      return;
    }
    push(`${screen.screen} saved in demo state.`);
    navigate(nextScreenPath(screen));
  }

  return (
    <div className="grid gap-4 xl:grid-cols-[1.5fr_0.8fr]">
      <DashboardCard title={screen.screen}>
        <form className="grid gap-4 md:grid-cols-2" onSubmit={handleSubmit}>
          {fields.map((field) => (
            <div key={field.label}>
              <Input
                label={field.label}
                value={values[field.label] ?? ''}
                onChange={(event) => setValues((current) => ({ ...current, [field.label]: event.target.value }))}
              />
              {errors[field.label] ? <p className="mt-1 text-xs text-warning">{errors[field.label]}</p> : null}
            </div>
          ))}
          <div className="md:col-span-2">
            <Button type="submit">Continue →</Button>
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
