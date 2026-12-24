import { ArrowRight, Plus } from 'lucide-react';
import { cn } from '../utils/cn.js';

const VARIANTS = {
  primary:
    'bg-[linear-gradient(180deg,#5b69ee_0%,#4654d9_100%)] text-white shadow-[0_8px_18px_rgba(70,84,217,0.24)] hover:brightness-105',
  secondary: 'bg-brand-soft text-brand hover:bg-[#e4e8ff]',
  ghost: 'bg-transparent text-muted hover:bg-brand-soft hover:text-brand',
  outline: 'border border-line bg-white text-ink shadow-[0_1px_2px_rgba(16,28,54,0.04)] hover:bg-canvas',
};

function renderLabel(children) {
  if (typeof children !== 'string') return children;

  const hasPlus = children.startsWith('+ ');
  const hasArrow = children.endsWith('→');
  const text = children.replace(/^\+\s*/, '').replace(/\s*→$/, '');

  return (
    <>
      {hasPlus ? <Plus className="h-4 w-4" strokeWidth={2.2} aria-hidden="true" /> : null}
      <span>{text}</span>
      {hasArrow ? <ArrowRight className="h-4 w-4" strokeWidth={2.2} aria-hidden="true" /> : null}
    </>
  );
}

export function buttonClass(variant = 'primary', className = '') {
  return cn(
    'inline-flex h-10 items-center justify-center gap-2 rounded-xl px-4 text-sm font-semibold tracking-[-0.01em] transition duration-150',
    'focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand/20',
    'active:scale-[0.98] disabled:pointer-events-none disabled:opacity-55 disabled:shadow-none',
    VARIANTS[variant] || VARIANTS.primary,
    className,
  );
}

export default function Button({
  children,
  variant = 'primary',
  className = '',
  type = 'button',
  ...props
}) {
  return (
    <button
      type={type}
      aria-label={typeof children === 'string' ? children : props['aria-label']}
      className={buttonClass(variant, className)}
      {...props}
    >
      {renderLabel(children)}
    </button>
  );
}
