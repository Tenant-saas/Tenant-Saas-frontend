import { Label, ListBox, Select as HeroSelect } from '@heroui/react';
import { cn } from '../utils/cn.js';

function normalizeOption(option) {
  return {
    id: String(option.value ?? option),
    label: String(option.label ?? option),
  };
}

export default function Select({
  label,
  options = [],
  className = '',
  value,
  onChange,
  placeholder = 'Select',
  variant = 'secondary',
}) {
  const items = options.map(normalizeOption);

  return (
    <HeroSelect
      className={cn('w-full', className)}
      placeholder={placeholder}
      value={value}
      variant={variant}
      onChange={(next) => onChange?.({ target: { value: next } })}
    >
      {label ? <Label className="text-sm font-medium text-ink">{label}</Label> : null}
      <HeroSelect.Trigger className="w-full">
        <HeroSelect.Value />
        <HeroSelect.Indicator />
      </HeroSelect.Trigger>
      <HeroSelect.Popover>
        <ListBox>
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
