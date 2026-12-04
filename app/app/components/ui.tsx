'use client';

import { ButtonHTMLAttributes, forwardRef, ReactNode } from 'react';
import { Loader2 } from 'lucide-react';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'dark' | 'outline' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
  loading?: boolean;
  children: ReactNode;
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ variant = 'primary', size = 'md', loading, children, disabled, className = '', ...props }, ref) => {
    const base = 'inline-flex items-center justify-center gap-2 rounded-full font-semibold transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-2 disabled:opacity-45 disabled:cursor-not-allowed';
    const variants = {
      primary: 'bg-brand-500 text-white hover:bg-brand-600',
      dark: 'bg-ink-900 text-white hover:bg-ink-800',
      outline: 'border border-ink-200 bg-white text-ink-900 hover:border-ink-400',
      ghost: 'text-ink-700 hover:bg-paper',
    };
    const sizes = { sm: 'px-4 py-2 text-sm', md: 'px-5 py-2.5 text-sm', lg: 'px-7 py-3.5 text-base' };
    return (
      <button ref={ref} disabled={disabled || loading} className={`${base} ${variants[variant]} ${sizes[size]} ${className}`} {...props}>
        {loading && <Loader2 className="h-4 w-4 animate-spin" />}
        {children}
      </button>
    );
  }
);
Button.displayName = 'Button';

export function Card({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <div className={`rounded-2xl border border-ink-100 bg-white ${className}`}>{children}</div>;
}

export function Alert({ children, variant = 'info', title, action, className = '' }: {
  children?: ReactNode; variant?: 'info' | 'warning' | 'error' | 'success'; title?: string; action?: ReactNode; className?: string;
}) {
  const v = {
    info: 'bg-brand-50 border-brand-200 text-ink-900',
    warning: 'bg-amber-50 border-amber-200 text-amber-900',
    error: 'bg-red-50 border-red-200 text-red-900',
    success: 'bg-emerald-50 border-emerald-200 text-emerald-900',
  }[variant];
  return (
    <div role={variant === 'error' ? 'alert' : 'status'} className={`rounded-xl border px-4 py-3.5 ${v} ${className}`}>
      {title && <p className="font-semibold text-sm">{title}</p>}
      {children && <div className={`text-sm ${title ? 'mt-1' : ''} opacity-90`}>{children}</div>}
      {action && <div className="mt-3">{action}</div>}
    </div>
  );
}

export function Segmented<T extends string>({ value, options, onChange, name }: {
  value: T; options: { value: T; label: string; hint?: string }[]; onChange: (v: T) => void; name: string;
}) {
  return (
    <div role="radiogroup" aria-label={name} className="grid gap-2" style={{ gridTemplateColumns: `repeat(${options.length}, minmax(0, 1fr))` }}>
      {options.map(o => (
        <button key={o.value} type="button" role="radio" aria-checked={value === o.value} onClick={() => onChange(o.value)}
          className={`rounded-xl border px-3 py-2.5 text-left transition-colors ${value === o.value ? 'border-brand-500 bg-brand-50 ring-1 ring-brand-500' : 'border-ink-200 bg-white hover:border-ink-400'}`}>
          <span className="block text-sm font-semibold text-ink-900">{o.label}</span>
          {o.hint && <span className="block text-xs text-ink-500 mt-0.5">{o.hint}</span>}
        </button>
      ))}
    </div>
  );
}
