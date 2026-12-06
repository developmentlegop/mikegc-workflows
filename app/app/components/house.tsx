'use client';

import { KeyboardEvent, ReactNode, useRef } from 'react';
import { CounselMark } from './brand';

export type Lamp = 'high' | 'mid' | 'low' | 'favor' | 'off' | 'done' | 'reading' | 'idle';

export interface RoomView {
  id: string;
  name: string;
  /** Short line under the name: counts, or what the room holds. */
  sub: string;
  lamp: Lamp;
  /** Big number in the corner (findings left, clauses read…). */
  count?: number;
  /** Lit for the first time just now: plays the switch-on flicker. */
  fresh?: boolean;
  /** Warming up while the reading reaches it. */
  warming?: boolean;
}

const LAMP_CLASS: Record<Lamp, string> = {
  high: 'lamp-high', mid: 'lamp-mid', low: 'lamp-low', favor: 'lamp-favor', off: 'lamp-off', done: 'lamp-done', reading: 'lamp-reading', idle: 'lamp-off',
};
const LAMP_WORD: Record<Lamp, string> = {
  high: 'luz roja', mid: 'luz ámbar', low: 'luz tenue', favor: 'a tu favor', off: 'apagado', done: 'atendido', reading: 'leyendo', idle: 'por leer',
};

/** The gable roof, in the brand colour. */
export function Roof({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 600 132" preserveAspectRatio="none" className={`block h-auto w-full ${className}`} aria-hidden="true">
      <path d="M300 0 L600 120 V132 H0 V120 Z" fill="rgb(var(--brand-500))" />
      <path d="M300 30 L540 126 H60 Z" fill="rgb(var(--night) / .55)" />
      <rect x="276" y="64" width="48" height="48" rx="24" fill="rgb(var(--night-2))" stroke="rgb(var(--brand-300))" strokeWidth="3" />
    </svg>
  );
}

function RoomInner({ r, size }: { r: RoomView; size: 'lg' | 'md' | 'sm' }) {
  const name = size === 'sm' ? 'text-[.95rem]' : size === 'md' ? 'text-[1.4rem]' : 'text-[1.85rem]';
  const corner = r.lamp === 'done' ? (
    <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true"><circle cx="9" cy="9" r="8" fill="none" stroke="currentColor" strokeWidth="1.5" /><path d="M5 9.3l2.6 2.5L13 6.4" fill="none" stroke="currentColor" strokeWidth="1.8" /></svg>
  ) : r.count ? <span className={`room-name tabular-nums ${size === 'sm' ? 'text-[.9rem]' : 'text-[1.35rem]'}`}>{r.count}</span> : null;
  return (
    <>
      {corner && <span className={`absolute ${size === 'sm' ? 'right-2 top-2' : 'right-3.5 top-3.5'}`}>{corner}</span>}
      <span className={`room-name ${name} block ${corner ? (size === 'sm' ? 'pr-5' : 'pr-8') : ''}`} lang="es">{r.name}</span>
      {size !== 'sm' && <span className="room-sub mt-2 block truncate">{r.sub}</span>}
    </>
  );
}

/**
 * The house: a roof, two floors of three rooms, and a ground floor with two rooms around the door.
 * With `onSelect` the rooms are a tab list (arrow keys move, Home/End jump); without it they are a picture.
 */
export function House({ rooms, ground = [], selected, onSelect, size = 'md', door, label, panelId, decorative, className = '' }: {
  rooms: RoomView[]; ground?: (RoomView | undefined)[]; selected?: string; onSelect?: (id: string) => void; size?: 'lg' | 'md' | 'sm';
  door?: ReactNode; label: string; panelId?: string; decorative?: boolean; className?: string;
}) {
  const refs = useRef<Record<string, HTMLButtonElement | null>>({});
  const order = [...rooms, ...ground.filter((r): r is RoomView => !!r)].map(r => r.id);
  const interactive = !!onSelect && !decorative;
  const onKey = (e: KeyboardEvent, id: string) => {
    const i = order.indexOf(id);
    const go = (j: number) => { const n = order[(j + order.length) % order.length]; onSelect?.(n); refs.current[n]?.focus(); };
    if (e.key === 'ArrowRight') { e.preventDefault(); go(i + 1); }
    else if (e.key === 'ArrowLeft') { e.preventDefault(); go(i - 1); }
    else if (e.key === 'ArrowDown') { e.preventDefault(); go(Math.min(order.length - 1, i + 3)); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); go(Math.max(0, i - 3)); }
    else if (e.key === 'Home') { e.preventDefault(); go(0); }
    else if (e.key === 'End') { e.preventDefault(); go(order.length - 1); }
  };
  const h = size === 'sm' ? 'min-h-[64px] p-2.5' : size === 'md' ? 'min-h-[118px] p-3.5' : 'min-h-[150px] p-4';
  const gap = size === 'sm' ? 'gap-1.5 p-1.5' : 'gap-2 p-2';

  const cell = (r: RoomView) => {
    const cls = `room ${LAMP_CLASS[r.lamp]} ${r.warming ? 'is-warming' : ''} ${r.fresh ? 'is-new' : ''} ${h} rounded-[6px]`;
    const aria = `${r.name}: ${r.sub}, ${LAMP_WORD[r.lamp]}`;
    if (onSelect) {
      return (
        <button key={r.id} ref={el => { refs.current[r.id] = el; }} type="button" className={cls}
          {...(interactive
            ? { role: 'tab', id: `room-${r.id}`, 'aria-selected': selected === r.id, 'aria-controls': panelId, tabIndex: selected === r.id ? 0 : -1, 'aria-label': aria, onKeyDown: (e: KeyboardEvent) => onKey(e, r.id) }
            : { tabIndex: -1, 'aria-hidden': true, 'data-selected': selected === r.id || undefined })}
          data-lamp={r.lamp} data-room={r.id}
          onClick={() => onSelect(r.id)}>
          <RoomInner r={r} size={size} />
        </button>
      );
    }
    return <div key={r.id} className={cls} data-lamp={r.lamp} data-room={r.id} aria-label={decorative ? undefined : aria} role={decorative ? undefined : 'img'}><RoomInner r={r} size={size} /></div>;
  };

  return (
    <div className={`house ${className}`}>
      <Roof className={size === 'sm' ? 'mb-[-2px] px-1' : 'mb-[-2px] px-2'} />
      <div className={`house-body rounded-b-[10px] ${gap}`}>
        <div {...(interactive ? { role: 'tablist', 'aria-label': label, 'aria-orientation': 'horizontal' as const } : { 'aria-label': decorative ? undefined : label })}
          className={`grid grid-cols-3 ${size === 'sm' ? 'gap-1.5' : 'gap-2'}`}>
          {rooms.map(cell)}
          {(ground.some(Boolean) || door) && (
            <>
              {ground[0] ? cell(ground[0]) : <span role="presentation" />}
              <div role="presentation" className={`relative flex items-end justify-center ${size === 'sm' ? 'min-h-[64px]' : 'min-h-[118px]'}`}>
                {door ?? <Door size={size} />}
              </div>
              {ground[1] ? cell(ground[1]) : <span role="presentation" />}
            </>
          )}
        </div>
      </div>
    </div>
  );
}

/** The door with the Counsel standing in it: "you" are at the entrance of the house. */
export function Door({ size = 'md', label = 'Tú' }: { size?: 'lg' | 'md' | 'sm'; label?: string }) {
  const w = size === 'sm' ? 'w-[46px]' : 'w-[78px]';
  return (
    <span className="flex flex-col items-center" aria-hidden="true">
      <span className={`relative flex ${w} aspect-[3/4] items-end justify-center rounded-t-full border-2 border-cream/80 bg-night`}>
        <CounselMark className={size === 'sm' ? 'mb-0.5 h-6 w-auto' : 'mb-1 h-11 w-auto'} color="rgb(var(--brand-500))" door="rgb(var(--night))" />
      </span>
      {size !== 'sm' && <span className="t-ref mt-1 text-cream-soft">{label}</span>}
    </span>
  );
}

/** A small house for the street of examples; the lit windows hint at how much is inside. */
export function MiniHouse({ lit, className = '' }: { lit: Lamp[]; className?: string }) {
  const fill: Record<string, string> = { high: '#FF6A2B', mid: '#F3B35B', low: '#6C5847', favor: '#3C6A55', off: 'rgb(var(--night-2))' };
  return (
    <svg viewBox="0 0 120 112" className={`h-auto w-full ${className}`} aria-hidden="true">
      <path d="M60 2 L118 34 H2 Z" fill="rgb(var(--brand-500))" />
      <rect x="6" y="34" width="108" height="76" rx="3" fill="rgb(var(--night-3))" stroke="#EFE8DA" strokeOpacity=".7" strokeWidth="2" />
      {[0, 1, 2, 3, 4, 5].map(i => (
        <rect key={i} x={12 + (i % 3) * 33} y={i < 3 ? 40 : 72} width="30" height="28" rx="2" fill={fill[lit[i] || 'off'] || fill.off} />
      ))}
    </svg>
  );
}
