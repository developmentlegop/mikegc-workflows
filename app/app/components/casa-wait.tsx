'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { House, RoomView } from './house';
import { clauseRooms } from '../../lib/casa';
import { ROOM_IDS, roomLabel } from '../../lib/rooms';

const STAGES = ['Abriendo el documento', 'Ubicando cada cláusula en su cuarto', 'Midiendo cada cuarto desde tu posición', 'Escribiendo los puntos para tu abogado'];

function useReducedMotion() {
  const [reduce, setReduce] = useState(false);
  useEffect(() => {
    const m = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReduce(m.matches);
    const on = () => setReduce(m.matches);
    m.addEventListener?.('change', on);
    return () => m.removeEventListener?.('change', on);
  }, []);
  return reduce;
}

/**
 * While the review runs: the document's own clauses go to their rooms and the rooms warm up one by one.
 * Nothing here claims a result; the lights only turn red or amber once the review is back.
 */
export function CasaWait({ seat, onCancel, text, documentName, docTypeId, workflowLabel }: {
  seat: string; onCancel: () => void; text: string; documentName: string; docTypeId: string; workflowLabel: string;
}) {
  const [ms, setMs] = useState(0);
  const reduce = useReducedMotion();
  const [wide, setWide] = useState(true);
  useEffect(() => { setWide(window.matchMedia('(min-width: 640px)').matches); }, []);
  const cancelRef = useRef<HTMLButtonElement>(null);
  useEffect(() => { const t0 = Date.now(); const t = setInterval(() => setMs(Date.now() - t0), 250); return () => clearInterval(t); }, []);
  useEffect(() => { cancelRef.current?.focus({ preventScroll: true }); }, []);
  const seconds = Math.floor(ms / 1000);
  const stage = seconds < 2 ? 0 : seconds < 6 ? 1 : seconds < 14 ? 2 : 3;

  const placed = useMemo(() => clauseRooms(text), [text]);
  const withClauses = ROOM_IDS.filter(r => placed[r].length);
  // One room every 1.8 s, in the house's order; the room being read warms up, the ones read stay softly lit.
  const step = Math.floor(ms / 1800);
  const total = Object.values(placed).reduce((s, l) => s + l.length, 0);
  const rooms: RoomView[] = ROOM_IDS.map(r => {
    const i = withClauses.indexOf(r);
    const n = placed[r].length;
    const label = roomLabel(docTypeId, r).name;
    if (!n) return { id: r, name: label, sub: stage >= 2 ? 'sin cláusulas' : 'por leer', lamp: 'idle' };
    const read = stage >= 2 || i < step;
    const reading = i === step % withClauses.length && stage < 3;
    return {
      id: r, name: label, count: read || reading ? n : undefined,
      sub: read || reading ? `${n} ${n === 1 ? 'cláusula' : 'cláusulas'}` : 'por leer',
      lamp: read || reading ? 'reading' : 'idle', warming: reading && !reduce,
    };
  });
  const current = withClauses.length ? withClauses[step % withClauses.length] : null;
  const ticker = current ? placed[current].slice(0, 3) : [];

  return (
    <div className="grid gap-10 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)] lg:items-center lg:gap-16" aria-busy="true">
      <div className="order-1">
        <House rooms={rooms} label="Cuartos del documento" decorative={false} size={wide ? 'md' : 'sm'} className="mx-auto max-w-[560px]" />
        <p className="t-ref mt-4 text-center text-mute">
          {total ? `${total} cláusulas ubicadas en ${withClauses.length} ${withClauses.length === 1 ? 'cuarto' : 'cuartos'}` : 'Leyendo el documento completo'}
        </p>
      </div>
      <div className="order-2 flex flex-col gap-5 sm:gap-6">
        <p className="t-ref flex items-center gap-2.5 text-cream-soft"><span className="lamp-dot mid animate-pulse" aria-hidden="true" />{workflowLabel} · en curso</p>
        <h1 className="t-verdict text-cream">Encendiendo la casa<span className="text-glow">.</span></h1>
        <div>
          <p className="t-small text-mute">{documentName}</p>
          <p className="t-small mt-1 text-cream-soft">Leído como <span className="font-semibold text-cream">{seat}</span></p>
        </div>
        <ol className="flex flex-col gap-2.5" aria-label="Avance">
          {STAGES.map((s, i) => (
            <li key={s} className={`flex items-center gap-3 t-small ${i < stage ? 'text-cream-soft' : i === stage ? 'font-semibold text-cream' : 'text-mute'}`}>
              <span aria-hidden="true" className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border ${i < stage ? 'border-lamp-favor bg-lamp-favor text-night' : i === stage ? 'border-lamp-mid' : 'border-edge'}`}>
                {i < stage ? <svg width="10" height="10" viewBox="0 0 10 10"><path d="M1.5 5.3l2.2 2.2L8.5 2.5" fill="none" stroke="currentColor" strokeWidth="1.8" /></svg>
                  : i === stage ? <span className="lamp-dot mid !h-2 !w-2" /> : null}
              </span>
              {s}
            </li>
          ))}
        </ol>
        <p className="sr-only" aria-live="polite">{STAGES[stage]}</p>
        {ticker.length > 0 && (
          <div className="well px-4 py-3" aria-hidden="true">
            <p className="t-ref text-mute">Ahora en {current ? roomLabel(docTypeId, current).name.toLowerCase() : ''}</p>
            <ul className="mt-1.5 flex flex-col gap-1">
              {ticker.map(t => <li key={t} className="truncate t-small text-cream-soft">{t}</li>)}
            </ul>
          </div>
        )}
        <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
          <button ref={cancelRef} onClick={onCancel} className="btn-ghost">Cancelar</button>
          <span className="t-small tabular-nums text-mute">{seconds} s · suele tardar entre 10 y 40 s</span>
        </div>
      </div>
    </div>
  );
}
