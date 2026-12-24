import { Input as HeroInput, Label, TextField } from '@heroui/react';
import { cn } from '../utils/cn.js';

export default function Input({ label, className = '', variant = 'secondary', placeholder, ...props }) {
  return (
    <TextField className={cn('w-full', className)} fullWidth variant={variant} isDisabled={props.disabled}>
      {label ? <Label className="text-sm font-medium text-ink">{label}</Label> : null}
      <HeroInput className="w-full" placeholder={placeholder || label} variant={variant} {...props} />
    </TextField>
  );
}
