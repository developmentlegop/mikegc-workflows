'use client';

import { useEffect, useRef, useState } from 'react';

const ROOMS = ['Ventas', 'Compras', 'Finanzas', 'Personas', 'Tecnología', 'Legal'];

/** The Counsel figure placed in a room: the person who is also the house's door. */
function Counsel({ x, y, s = 0.3334, fill = '#2A1A14' }: { x: number; y: number; s?: number; fill?: string }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <circle cx="60" cy="26" r="22" fill={fill} />
      <path fillRule="evenodd" d="M8 150 V100 A52 52 0 0 1 112 100 V150 Z M44 150 V112 A16 16 0 0 1 76 112 V150 Z" fill={fill} />
    </g>
  );
}

/**
 * Home animation: the company as a house. A lease leaves Finanzas, reaches Legal, and HAUS lays out
 * three readings of it, one per party. Pausable; static under prefers-reduced-motion.
 */
export function HouseHero() {
  const [paused, setPaused] = useState(false);
  const [on, setOn] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => { const t = requestAnimationFrame(() => setOn(true)); return () => cancelAnimationFrame(t); }, []);
  const tags = [
    { y: 370, color: '#C4875A', label: 'Arrendatario' },
    { y: 400, color: '#86D3A3', label: 'Propietario' },
    { y: 430, color: '#EDE7DA', label: 'Inmobiliaria' },
  ];
  return (
    <div ref={ref} className={`hz flex flex-col gap-3.5 ${on ? 'is-on' : ''} ${paused ? 'is-paused' : ''}`}>
      <div role="img" aria-label="La casa de tu empresa, con sus áreas como cuartos. Un contrato de arrendamiento sale de Finanzas y llega a Legal, donde HAUS lo lee desde el lado de cada parte: arrendatario, propietario e inmobiliaria.">
        <svg viewBox="0 0 604 462" className="block h-auto w-full" aria-hidden="true" focusable="false">
          <path className="hz-roof" d="M302 0 L604 150 H534 L302 38 L70 150 H0 Z" fill="rgb(var(--brand-500))" />
          <rect x="0" y="150" width="604" height="312" fill="rgb(var(--ink-900))" />
          {ROOMS.map((r, i) => {
            const x = 4 + (i % 3) * 200, y = i < 3 ? 154 : 308;
            const legal = r === 'Legal';
            return (
              <g key={r} className="hz-room" style={{ animationDelay: `${0.1 + i * 0.08}s` }}>
                <rect x={x} y={y} width="196" height="150" fill={legal ? '#A8CBE3' : '#EDE7DA'} />
                <text x={x + 16} y={y + 30} style={{ font: '600 16px var(--font-haus), Helvetica Neue, Arial, sans-serif' }} fill="#2A1A14">{r}</text>
              </g>
            );
          })}
          <Counsel x={420} y={408} />
          {/* The lease, starting in Finanzas */}
          <g className="hz-doc" style={{ transformOrigin: 'center' }}>
            <g transform="translate(422 214)">
              <rect width="36" height="46" fill="#FFFFFF" stroke="#2A1A14" strokeWidth="1.5" />
              <rect x="8" y="10" width="20" height="3" fill="#2A1A14" />
              <rect x="8" y="18" width="20" height="3" fill="#2A1A14" />
              <rect x="8" y="26" width="12" height="3" fill="rgb(var(--brand-500))" />
            </g>
          </g>
          {tags.map((t, i) => (
            <g key={t.label} className={`hz-tag hz-t${i + 1}`}>
              <rect x="474" y={t.y - 17} width="114" height="23" rx="11.5" fill="#FFFFFF" stroke="#2A1A14" strokeWidth="1" />
              <rect x="483" y={t.y - 10} width="9" height="9" fill={t.color} stroke="#2A1A14" strokeWidth="1" />
              <text x="498" y={t.y - 1} style={{ font: '600 12.5px var(--font-haus), Helvetica Neue, Arial, sans-serif' }} fill="#2A1A14">{t.label}</text>
            </g>
          ))}
        </svg>
        <div className="flex flex-wrap justify-between gap-x-4 gap-y-2 bg-night px-[18px] py-3.5 text-[.95rem] leading-snug text-linen" aria-hidden="true">
          <span>Cada parte ve sus propios riesgos.</span>
          <span className="hz-count grid text-sand">
            <span className="hz-c0">Leyendo el contrato</span>
            <span className="hz-c1">1 lectura lista</span>
            <span className="hz-c2">2 lecturas listas</span>
            <span className="hz-c3">3 lecturas listas</span>
          </span>
        </div>
      </div>
      <button type="button" onClick={() => setPaused(p => !p)} aria-pressed={paused}
        className="hz-pause btn-outline inline-flex min-h-[44px] items-center gap-2 self-end rounded-full px-4 text-[.875rem] font-semibold">
        <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true">
          {paused ? <path d="M2 1l9 5-9 5z" fill="currentColor" /> : <><rect x="2" y="1" width="3" height="10" fill="currentColor" /><rect x="7" y="1" width="3" height="10" fill="currentColor" /></>}
        </svg>
        {paused ? 'Reanudar animación' : 'Pausar animación'}
      </button>
    </div>
  );
}

/** Small scenes at the foot of the cover cards (arches, people, a bar chart), as on inhaustech.com. */
export function CoverArt({ kind }: { kind: 'arch' | 'people' | 'bars' | 'door' | 'stack' }) {
  const W = '#2A1A14', L = '#EDE7DA';
  return (
    <svg viewBox="0 0 200 120" className="mt-auto block h-auto w-full" aria-hidden="true" focusable="false">
      {kind === 'arch' && <><path d="M0 120 V70 A65 65 0 0 1 130 70 V120 Z" fill={W} /><path d="M45 120 V96 A20 20 0 0 1 85 96 V120 Z" fill="#C4875A" /><path d="M140 120 V95 A30 30 0 0 1 200 95 V120 Z" fill={L} /></>}
      {kind === 'people' && <><circle cx="60" cy="28" r="20" fill={W} /><path d="M14 120 V96 A46 46 0 0 1 106 96 V120 Z" fill={W} /><circle cx="155" cy="40" r="18" fill={L} /><path d="M112 120 V102 A43 43 0 0 1 198 102 V120 Z" fill={L} /></>}
      {kind === 'bars' && <><rect x="100" y="78" width="24" height="42" fill={W} /><rect x="130" y="58" width="24" height="62" fill={W} /><rect x="160" y="36" width="24" height="84" fill={W} /><path d="M180 120 V104 A16 16 0 0 1 212 104 V120 Z" fill="#F0592A" /></>}
      {kind === 'door' && <><rect x="70" y="40" width="60" height="80" fill={W} /><path d="M86 120 V84 A14 14 0 0 1 114 84 V120 Z" fill="#A8CBE3" /><rect x="0" y="100" width="56" height="20" fill={L} /><rect x="144" y="88" width="56" height="32" fill={L} /></>}
      {kind === 'stack' && <><rect x="20" y="92" width="80" height="12" fill={W} /><rect x="28" y="80" width="80" height="12" fill={L} /><rect x="16" y="104" width="96" height="16" fill={W} /><circle cx="160" cy="58" r="16" fill={W} /><path d="M126 120 V104 A34 34 0 0 1 194 104 V120 Z" fill={W} /></>}
    </svg>
  );
}
