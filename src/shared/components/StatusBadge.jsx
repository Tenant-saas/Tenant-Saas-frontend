import { cn } from '../utils/cn.js';
import { statusTone } from '../utils/status.js';

const TONES = {
  success: 'bg-success-soft text-success',
  warning: 'bg-warning-soft text-warning',
  brand: 'bg-brand-soft text-brand',
  purple: 'bg-purple-soft text-purple',
  muted: 'bg-canvas text-muted',
};

export default function StatusBadge({ children, tone }) {
  const resolved = tone || statusTone(children);
  return (
    <span className={cn('inline-flex rounded-full px-2.5 py-1 text-xs font-semibold', TONES[resolved] || TONES.muted)}>
      {children}
    </span>
  );
}
