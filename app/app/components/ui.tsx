'use client';

import { ButtonHTMLAttributes, forwardRef, ReactNode } from 'react';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'dark' | 'outline' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
  loading?: boolean;
  children: ReactNode;
}

/** Three short bars that fill in turn: HAUS's "working" mark, used instead of a spinner. */
export function Working({ className = '' }: { className?: string }) {
  return (
    <span className={`inline-flex items-end gap-[3px] ${className}`} aria-hidden="true">
      {[0, 1, 2].map(i => <span key={i} className="block w-[4px] animate-pulse bg-current" style={{ height: 6 + i * 4, animationDelay: `${i * 160}ms` }} />)}
    </span>
  );
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ variant = 'primary', size = 'md', loading, children, disabled, className = '', ...props }, ref) => {
    const v = {
      primary: 'btn',
      dark: 'btn btn-dark',
      outline: 'btn btn-outline',
      ghost: 'inline-flex items-center gap-2 rounded-full px-3 py-2 font-semibold text-ink-900 underline decoration-[1.5px] underline-offset-4 hover:text-signal-deep disabled:opacity-45',
    }[variant];
    const s = variant === 'ghost' ? '' : size === 'sm' ? 'btn-sm' : size === 'lg' ? 'text-[1.05rem]' : '';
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
  return <div className={`panel ${className}`}>{children}</div>;
}

/** A notice as a small document: a coloured edge, a tag, the message and what to do next. */
export function Alert({ children, variant = 'info', title, action, className = '' }: {
  children?: ReactNode; variant?: 'info' | 'warning' | 'error' | 'success'; title?: string; action?: ReactNode; className?: string;
}) {
  const edge = { info: 'before:bg-sky', warning: 'before:bg-clay', error: 'before:bg-signal', success: 'before:bg-mint' }[variant];
  const tag = { info: ['Nota', 'pill-neutral'], warning: ['Revisa esto', 'pill-mid'], error: ['No se completó', 'pill-risk'], success: ['Listo', 'pill-ok'] }[variant];
  return (
    <div role={variant === 'error' ? 'alert' : 'status'}
      className={`relative border border-line bg-paper py-4 pl-6 pr-5 before:absolute before:inset-y-0 before:left-0 before:w-[5px] ${edge} ${className}`}>
      <span className={`pill ${tag[1]}`}>{tag[0]}</span>
      {title && <p className="mt-2.5 font-semibold text-ink-900">{title}</p>}
      {children && <div className={`text-[.95rem] text-body ${title ? 'mt-1' : 'mt-2.5'}`}>{children}</div>}
      {action && <div className="mt-3.5">{action}</div>}
    </div>
  );
}

export function Segmented<T extends string>({ value, options, onChange, name }: {
  value: T; options: { value: T; label: string; hint?: string }[]; onChange: (v: T) => void; name: string;
}) {
  return (
    <div role="radiogroup" aria-label={name} className="grid gap-2" style={{ gridTemplateColumns: `repeat(${options.length}, minmax(0, 1fr))` }}>
      {options.map(o => (
        <button key={o.value} type="button" role="radio" aria-checked={value === o.value} onClick={() => onChange(o.value)} className="choice px-3 py-3">
          <span className="block text-[.95rem] font-semibold text-ink-900">{o.label}</span>
          {o.hint && <span className="mt-0.5 block text-[.8rem] leading-snug text-muted">{o.hint}</span>}
        </button>
      ))}
    </div>
  );
}

/** Section heading inside a panel, numbered like the steps on inhaustech.com. */
export function StepHead({ n, title, color = 'mint', children, done }: { n: number; title: string; color?: 'mint' | 'clay' | 'sky' | 'signal'; children?: ReactNode; done?: boolean }) {
  // The colour lives in the rule; the numeral stays walnut so it keeps AA contrast on paper.
  const c = { mint: 'border-mint', clay: 'border-clay', sky: 'border-sky', signal: 'border-signal' }[color];
  return (
    <div className={`border-t-[3px] pt-4 ${c}`}>
      <div className="flex items-baseline gap-3">
        <span className="text-xl font-semibold tabular-nums text-ink-900">{n}</span>
        <h2 className="text-[1.35rem] font-semibold leading-tight text-ink-900">{title}</h2>
        {done && <span className="pill pill-ok ml-auto">Listo</span>}
      </div>
      {children && <p className="mt-1.5 pl-7 text-[.95rem] text-muted">{children}</p>}
    </div>
  );
}
