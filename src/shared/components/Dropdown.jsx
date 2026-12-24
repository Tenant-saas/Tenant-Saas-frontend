import { Button, Dropdown as HeroDropdown, Label } from '@heroui/react';

export default function Dropdown({ label, items = [], variant = 'secondary' }) {
  return (
    <HeroDropdown>
      <Button variant={variant}>{label}</Button>
      <HeroDropdown.Popover>
        <HeroDropdown.Menu
          onAction={(key) => {
            const item = items.find((entry) => String(entry.id ?? entry.label) === String(key));
            item?.onClick?.();
          }}
        >
          {items.map((item) => (
            <HeroDropdown.Item
              key={item.id ?? item.label}
              id={String(item.id ?? item.label)}
              textValue={item.label}
              variant={item.variant}
            >
              <Label>{item.label}</Label>
            </HeroDropdown.Item>
          ))}
        </HeroDropdown.Menu>
      </HeroDropdown.Popover>
    </HeroDropdown>
  );
}
