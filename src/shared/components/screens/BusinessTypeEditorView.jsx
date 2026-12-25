import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import Button from '../Button.jsx';
import Input from '../Input.jsx';
import Select from '../Select.jsx';
import { useToast } from '../../hooks/useToast.jsx';
import { getCollection } from '../../mock-data/index.js';
import { formatDisplayDate } from '../../utils/dates.js';

const DESCRIPTIONS = [
  'Retail storefront',
  'Solar installation',
  'Factory production',
  'Tailoring workshop',
  'Field services',
];

const MODULE_PACKAGES = [
  'POS, Inventory, Sales',
  'Projects, Inventory, Sales',
  'MRP, Quality, Costing',
  'Measurements, Orders',
  'Work orders, Scheduling',
];

const STATUSES = ['Active', 'Inactive'];

const FIELDS = [
  { name: 'name', label: 'Name', type: 'text', placeholder: 'Enter business type name', focused: true },
  { name: 'code', label: 'Code', type: 'text', placeholder: 'REF-1042' },
  { name: 'description', label: 'Description', type: 'select', placeholder: 'Select description', options: DESCRIPTIONS },
  { name: 'defaultModules', label: 'Default modules', type: 'select', placeholder: 'Select default modules', options: MODULE_PACKAGES },
  { name: 'status', label: 'Status', type: 'select', placeholder: 'Select status', options: STATUSES },
];

function emptyValues() {
  return {
    name: 'Retail',
    code: 'REF-1042',
    description: '',
    defaultModules: '',
    status: 'Active',
  };
}

function valuesFromRecord(record) {
  if (!record) return emptyValues();
  return {
    name: record.name || 'Retail',
    code: record.code || `REF-${1041 + Number(record.id || 1)}`,
    description: record.description || '',
    defaultModules: record.modules || '',
    status: record.status || 'Active',
  };
}

function optionsFor(field, value) {
  const options = [...(field.options || [])];
  if (value && !options.includes(value)) options.unshift(value);
  return options;
}

export default function BusinessTypeEditorView({ screen }) {
  const navigate = useNavigate();
  const { push } = useToast();
  const [params] = useSearchParams();
  const records = getCollection(screen.data || 'businessTypes');
  const recordId = params.get('id');
  const record = records.find((item) => String(item.id) === String(recordId)) || null;
  const initial = useMemo(() => valuesFromRecord(record), [record]);
  const [values, setValues] = useState(initial);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    setValues(initial);
    setErrors({});
  }, [initial]);

  function update(name, value) {
    setValues((current) => ({ ...current, [name]: value }));
    setErrors((current) => ({ ...current, [name]: '' }));
  }

  function handleSubmit() {
    const nextErrors = {};
    FIELDS.forEach((field) => {
      if (!String(values[field.name] || '').trim()) nextErrors[field.name] = 'This field is required';
    });
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) {
      push('Please complete the business type fields.', 'warning');
      return;
    }
    push('Business type saved in demo state.');
    navigate(screen.ctaTo || '/super-admin/business-types/default-module-assignment');
  }

  return (
    <section className="rounded-[22px] border border-[#e6edf6] bg-white px-5 py-5 shadow-[0_12px_32px_rgba(20,40,80,0.04)] md:px-7 md:py-6">
      <div className="flex items-start justify-between gap-3 border-b border-[#eef2f7] pb-4">
        <h2 className="min-w-0 text-lg font-semibold tracking-tight text-ink md:text-[22px]">Editor</h2>
        <p className="shrink-0 whitespace-nowrap pt-1 text-sm text-[#8aa0b8]">{formatDisplayDate()}</p>
      </div>
      <form
        className="mt-5"
        onSubmit={(event) => {
          event.preventDefault();
          handleSubmit();
        }}
      >
        <div className="grid gap-x-6 gap-y-4 md:grid-cols-2">
          {FIELDS.map((field) => (
            <div key={field.name}>
              {field.type === 'select' ? (
                <Select
                  label={field.label}
                  placeholder={field.placeholder}
                  options={optionsFor(field, values[field.name])}
                  value={values[field.name] || null}
                  onChange={(event) => update(field.name, event.target.value ?? '')}
                />
              ) : (
                <Input
                  label={field.label}
                  name={field.name}
                  value={values[field.name] ?? ''}
                  placeholder={field.placeholder}
                  autoFocus={field.focused}
                  onChange={(event) => update(field.name, event.target.value)}
                />
              )}
              {errors[field.name] ? <p className="mt-1 text-xs text-warning">{errors[field.name]}</p> : null}
            </div>
          ))}
        </div>
        <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <button
            type="button"
            className="self-start text-sm font-medium text-[#7d91a8] transition hover:text-brand"
            onClick={() => navigate('/super-admin/business-types/business-type-list')}
          >
            Preview / Sample record
          </button>
          <Button type="submit" className="min-w-[148px] self-stretch sm:w-auto sm:self-auto">
            Continue →
          </Button>
        </div>
      </form>
    </section>
  );
}
