import Button from '../Button.jsx';
import { cn } from '../../utils/cn.js';

const FIELD_CLASS =
  'h-11 w-full rounded-xl border border-transparent bg-[#f4f7fb] px-3.5 text-sm text-ink outline-none transition placeholder:text-[#8aa0b8] focus:border-brand focus:bg-white focus:ring-4 focus:ring-brand/10';

function FinanceField({ field, value, error, onChange }) {
  const shared = {
    id: field.name,
    name: field.name,
    value: value ?? '',
    onChange: (event) => onChange(field.name, event.target.value),
    className: cn(
      FIELD_CLASS,
      field.type !== 'date' && 'appearance-none',
      field.focused && 'border-brand bg-white ring-4 ring-brand/10',
      error && 'border-warning',
    ),
  };

  return (
    <label className="block">
      <span className="mb-1.5 block text-[13px] font-medium text-[#6d8299]">{field.label}</span>
      {field.type === 'select' ? (
        <span className="relative block">
          <select {...shared} className={cn(shared.className, 'pr-9')}>
            <option value="">{field.placeholder || `Select ${field.label.toLowerCase()}`}</option>
            {field.options.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
          <span className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-[#8aa0b8]">▾</span>
        </span>
      ) : (
        <input
          {...shared}
          type={field.type === 'date' ? 'date' : 'text'}
          placeholder={field.placeholder || field.label}
          autoFocus={field.focused}
        />
      )}
      {error ? <p className="mt-1 text-xs text-warning">{error}</p> : null}
    </label>
  );
}

export default function FinanceFormCard({
  title,
  date,
  fields,
  values,
  errors,
  onChange,
  onPreview,
  onSubmit,
}) {
  return (
    <section className="rounded-[22px] border border-[#e6edf6] bg-white px-5 py-5 shadow-[0_12px_32px_rgba(20,40,80,0.04)] md:px-7 md:py-6">
      <div className="flex items-start justify-between gap-3 border-b border-[#eef2f7] pb-4">
        <h2 className="min-w-0 text-lg font-semibold tracking-tight text-ink md:text-[22px]">{title}</h2>
        <p className="shrink-0 whitespace-nowrap pt-1 text-sm text-[#8aa0b8]">{date}</p>
      </div>
      <form
        className="mt-5"
        onSubmit={(event) => {
          event.preventDefault();
          onSubmit();
        }}
      >
        <div className="grid gap-x-6 gap-y-4 md:grid-cols-2">
          {fields.map((field) => (
            <FinanceField
              key={field.name}
              field={field}
              value={values[field.name]}
              error={errors[field.name]}
              onChange={onChange}
            />
          ))}
        </div>
        <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <button
            type="button"
            className="self-start text-sm font-medium text-[#7d91a8] transition hover:text-brand"
            onClick={onPreview}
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
