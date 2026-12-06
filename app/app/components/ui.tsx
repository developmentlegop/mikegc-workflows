'use client';

import { ButtonHTMLAttributes, forwardRef, ReactNode } from 'react';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'ghost' | 'quiet';
  size?: 'sm' | 'md';
  loading?: boolean;
  children: ReactNode;
}

/** Three small windows lighting in turn: the house's "working" mark, used instead of a spinner. */
export function Working({ className = '' }: { className?: string }) {
  return (
    <span className={`inline-flex items-end gap-[3px] ${className}`} aria-hidden="true">
      {[0, 1, 2].map(i => <span key={i} className="block h-[9px] w-[7px] animate-pulse rounded-[2px] bg-current" style={{ animationDelay: `${i * 180}ms` }} />)}
    </span>
  );
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ variant = 'primary', size = 'md', loading, children, disabled, className = '', ...props }, ref) => {
    const v = { primary: 'btn', ghost: 'btn-ghost', quiet: 'btn-quiet' }[variant];
    const s = variant === 'primary' && size === 'sm' ? 'btn-sm' : '';
    return (
      <button ref={ref} disabled={disabled || loading} className={`${v} ${s} ${className}`} {...props}>
        {loading && <Working />}
        {children}
      </button>
    );
  }
);
Button.displayName = 'Button';

export function Card({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <div className={`card ${className}`}>{children}</div>;
}

/** A notice: a lamp colour, a short tag, the message and what to do next. */
export function Alert({ children, variant = 'info', title, action, className = '' }: {
  children?: ReactNode; variant?: 'info' | 'warning' | 'error' | 'success'; title?: string; action?: ReactNode; className?: string;
}) {
  const dot = { info: 'low', warning: 'mid', error: 'high', success: 'favor' }[variant];
  const tag = { info: 'Nota', warning: 'Revisa esto', error: 'No se completó', success: 'Listo' }[variant];
  return (
    <div role={variant === 'error' ? 'alert' : 'status'} className={`card px-5 py-4 ${variant === 'error' ? 'border-lamp-high/60' : ''} ${className}`}>
      <span className="flex items-center gap-2 text-[.8125rem] font-semibold text-cream-soft"><span className={`lamp-dot ${dot}`} />{tag}</span>
      {title && <p className="mt-2 font-semibold text-cream">{title}</p>}
      {children && <div className={`text-[.95rem] text-cream-soft ${title ? 'mt-1' : 'mt-2'}`}>{children}</div>}
      {action && <div className="mt-3.5">{action}</div>}
    </div>
  );
}

/** A pill switch: one option lit at a time. */
export function Segmented<T extends string>({ value, options, onChange, name, className = '' }: {
  value: T; options: { value: T; label: string; hint?: string }[]; onChange: (v: T) => void; name: string; className?: string;
}) {
  const hint = options.find(o => o.value === value)?.hint;
  return (
    <div>
    <div role="radiogroup" aria-label={name} className={`seg ${className}`} style={{ gridTemplateColumns: `repeat(${options.length}, minmax(0, 1fr))` }}
      onKeyDown={e => {
        if (!['ArrowLeft', 'ArrowRight'].includes(e.key)) return;
        e.preventDefault();
        const i = options.findIndex(o => o.value === value);
        const n = options[(i + (e.key === 'ArrowRight' ? 1 : options.length - 1)) % options.length];
        onChange(n.value);
        requestAnimationFrame(() => (e.currentTarget.querySelector('[aria-checked="true"]') as HTMLElement | null)?.focus());
      }}>
      {options.map(o => (
        <button key={o.value} type="button" role="radio" aria-checked={value === o.value} tabIndex={value === o.value ? 0 : -1}
          title={o.hint} onClick={() => onChange(o.value)}>
          {o.label}
        </button>
      ))}
    </div>
    {options.some(o => o.hint) && <p className="mt-1.5 min-h-[1.2em] t-micro text-mute">{hint}</p>}
    </div>
  );
}

/** Small numbered heading for a step in a form. */
export function StepHead({ n, title, children }: { n: number; title: string; children?: ReactNode }) {
  return (
    <div>
      <div className="flex items-baseline gap-3">
        <span className="t-ref text-glow">{String(n).padStart(2, '0')}</span>
        <h2 className="t-h4 text-cream">{title}</h2>
      </div>
      {children && <p className="mt-1 pl-8 text-[.9375rem] text-mute">{children}</p>}
    </div>
  );
}
