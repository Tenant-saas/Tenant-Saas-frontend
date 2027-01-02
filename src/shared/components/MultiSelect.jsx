import { Label, ListBox, Select as HeroSelect } from '@heroui/react';
import { cn } from '../utils/cn.js';

function normalizeOption(option) {
  return {
    id: String(option.value ?? option),
    label: String(option.label ?? option),
  };
}

function selectedIds(value) {
  if (Array.isArray(value)) return value.map((item) => String(item));
  if (value instanceof Set) return [...value].map((item) => String(item));
  if (value == null || value === '') return [];
  return [String(value)];
}

export default function MultiSelect({
  label,
  options = [],
  className = '',
  value = [],
  onChange,
  placeholder = 'Select',
  variant = 'secondary',
  isDisabled = false,
}) {
  const items = options.map(normalizeOption);
  const selected = selectedIds(value);

  return (
    <HeroSelect
      className={cn('w-full', className)}
      placeholder={placeholder}
      selectionMode="multiple"
      value={selected}
      variant={variant}
      isDisabled={isDisabled}
      onChange={(next) => onChange?.(selectedIds(next))}
    >
      {label ? <Label className="text-sm font-medium text-ink">{label}</Label> : null}
      <HeroSelect.Trigger className="w-full">
        <HeroSelect.Value />
        <HeroSelect.Indicator />
      </HeroSelect.Trigger>
      <HeroSelect.Popover>
        <ListBox selectionMode="multiple">
          {items.map((item) => (
            <ListBox.Item key={item.id} id={item.id} textValue={item.label}>
              {item.label}
              <ListBox.ItemIndicator />
            </ListBox.Item>
          ))}
        </ListBox>
      </HeroSelect.Popover>
    </HeroSelect>
  );
}
