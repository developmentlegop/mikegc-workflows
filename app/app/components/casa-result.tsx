'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { House, RoomView } from './house';
import { EXP_WORD_CSS, Expediente, ExpedienteMeta, PrintPortal } from './expediente';
import { Casa, Item, buildCasa, markSentence, roomLamp, verdict } from '../../lib/casa';
import { DECISIONS, Decision, Section, norm, toneOf } from '../../lib/report';
import { ROOM_IDS, RoomId, roomLabel } from '../../lib/rooms';

export interface ResultMeta {
  documentName: string;
  workflowName: string;
  workflowId: string;
  docTypeId: string;
  docTypeLabel: string;
  seat: string;
  style: string[];
  preparedFor?: string;
  brandName: string;
  seconds?: number;
  documentText: string;
}
export interface SeatOption { key: string; label: string; onPick: () => void; }

type RoomKey = RoomId | 'favor' | 'antes';
const TONE_WORD = { high: 'alto', mid: 'medio', low: 'bajo' } as const;

function useMedia(q: string) {
  const [on, setOn] = useState(false);
  useEffect(() => {
    const m = window.matchMedia(q);
    setOn(m.matches);
    const f = () => setOn(m.matches);
    m.addEventListener?.('change', f);
    return () => m.removeEventListener?.('change', f);
  }, [q]);
  return on;
}

const today = () => new Date().toLocaleDateString('es-GT', { day: 'numeric', month: 'long', year: 'numeric' });

function Md({ children }: { children: string }) {
  return (
    <ReactMarkdown
      remarkPlugins={[remarkGfm]}
      components={{
        table: ({ children }) => <div className="report-table"><table>{children}</table></div>,
        strong: ({ children }) => {
          const t = String(Array.isArray(children) ? children.join('') : children ?? '').trim();
          if (/^(alto|alta|medio|media|bajo|baja)$/.test(norm(t))) {
            const tone = toneOf(t);
            return <span className="inline-flex items-center gap-1.5 whitespace-nowrap font-semibold text-cream"><span className={`lamp-dot ${tone}`} aria-hidden="true" />{t}</span>;
          }
          return <strong>{children}</strong>;
        },
      }}
    >
      {children}
    </ReactMarkdown>
  );
}

/** Aceptar / Negociar / No firmar así. The house's proposal is outlined; a second click clears. Arrows move. */
function DecisionSeg({ n, value, proposal, onChange }: { n: number; value?: Decision; proposal: string; onChange: (d: Decision | undefined) => void }) {
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  return (
    <div role="radiogroup" aria-label={`Decisión sobre el punto ${n}`} className="seg grid-cols-3">
      {DECISIONS.map((d, i) => {
        const on = value === d;
        return (
          <button key={d} ref={el => { refs.current[i] = el; }} type="button" role="radio" aria-checked={on}
            className={`decide ${proposal === d ? 'is-proposal' : ''} !px-1.5 !text-[.8125rem] leading-tight sm:!px-2 sm:!text-[.9375rem]`}
            tabIndex={on || (!value && i === 0) ? 0 : -1}
            onKeyDown={e => {
              if (!['ArrowRight', 'ArrowLeft', 'ArrowDown', 'ArrowUp'].includes(e.key)) return;
              e.preventDefault(); e.stopPropagation();
              const j = (i + (e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : DECISIONS.length - 1)) % DECISIONS.length;
              refs.current[j]?.focus(); onChange(DECISIONS[j]);
            }}
            onClick={() => onChange(on ? undefined : d)}>
            {on && <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true" className="mr-1 shrink-0"><path d="M2 6.5l2.5 2.5L10 3.5" fill="none" stroke="currentColor" strokeWidth="2" /></svg>}
            <span>{d}</span>
          </button>
        );
      })}
    </div>
  );
}

function Passage({ x }: { x: Item }) {
  const [open, setOpen] = useState(false);
  if (!x.passage) return <p className="t-small italic text-mute">El documento no trae esta cláusula como texto separado; el punto se refiere a {/^\d/.test(x.ref) ? `la cláusula ${x.ref}` : x.ref.toLowerCase()}.</p>;
  const long = x.passage.length > 420;
  const m = markSentence(x.passage, x.f.finding);
  const cut = (s: string, keepEnd: boolean) => (s.length > 160 ? (keepEnd ? '…' + s.slice(-150).replace(/^\S*\s/, '') : s.slice(0, 150).replace(/\s+\S*$/, '') + '…') : s);
  return (
    <div>
      <p className="font-mono text-[.8125rem] leading-[1.7] text-cream-soft">
        {open || !long ? m.before : cut(m.before, true)}
        <mark className="hl">{m.mark}</mark>
        {open || !long ? m.after : cut(m.after, false)}
      </p>
      {long && <button type="button" className="text-link mt-2 t-micro" aria-expanded={open} onClick={() => setOpen(o => !o)}>{open ? 'Ver menos' : 'Ver la cláusula completa'}</button>}
    </div>
  );
}

/** One light, read in detail: the contract's words on one side, what it means and the decision on the other. */
function FindingCard({ x, total, decision, onDecide, active, brandName, onFocus }: {
  x: Item; total: number; decision?: Decision; onDecide: (d: Decision | undefined) => void; active: boolean; brandName: string; onFocus: () => void;
}) {
  const ref = /^\d/.test(x.ref) ? `Cláusula ${x.ref}` : x.ref;
  return (
    <article id={`punto-${x.n}`} tabIndex={-1} data-active={active || undefined} data-decided={decision || undefined} aria-labelledby={`punto-${x.n}-t`} onFocus={onFocus}
      className={`finding reveal card scroll-mt-28 overflow-hidden outline-none transition-[box-shadow,border-color,opacity] focus-visible:shadow-[0_0_0_3px_rgb(var(--glow))] data-[active]:border-cream/50 ${decision ? 'opacity-[.82]' : ''}`}>
      <header className="flex flex-wrap items-center gap-x-3 gap-y-2 border-b border-edge px-5 py-3.5">
        <span className={`lamp-dot ${decision ? 'off' : x.tone}`} aria-hidden="true" />
        <h3 id={`punto-${x.n}-t`} className="min-w-0 flex-1 text-[.9375rem] font-semibold text-cream">
          <span className="t-ref mr-2 whitespace-nowrap text-glow">{ref}</span>{x.title || x.section}
        </h3>
        <span className="flex items-center gap-2">
          {decision
            ? <span className="pill !py-1 text-[.8125rem]"><svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true"><path d="M2 6.5l2.5 2.5L10 3.5" fill="none" stroke="#8FD3B0" strokeWidth="2" /></svg>Atendido · {decision}</span>
            : <span className="pill !py-1 text-[.8125rem]"><span className={`lamp-dot ${x.tone} !h-2 !w-2`} aria-hidden="true" />Riesgo {x.f.level ? x.f.level.toLowerCase() : TONE_WORD[x.tone]}</span>}
          <span className="t-ref hidden text-mute sm:inline">{x.n}/{total}</span>
        </span>
      </header>
      <div className="grid md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <div className="flex flex-col gap-4 border-b border-edge px-5 py-4 md:border-b-0 md:border-r">
          <div>
            <p className="t-ref mb-2 text-mute">En el contrato</p>
            <Passage x={x} />
          </div>
          {x.wording && (
            <div className="rounded-xl border border-glow/60 bg-brand-500/[.07] px-4 py-3">
              <p className="t-ref mb-1.5 text-glow">Redacción propuesta</p>
              <p className="text-[.9375rem] leading-relaxed text-cream">“{x.wording}”</p>
            </div>
          )}
        </div>
        <div className="flex flex-col gap-3 px-5 py-4">
          <p className="t-h4 !font-medium leading-snug text-cream">{x.f.finding}</p>
          {x.f.rule && <p className="t-small text-cream-soft"><span className="font-semibold text-cream">Regla.</span> {x.f.rule}</p>}
          {x.f.affects && <p className="t-small text-cream-soft"><span className="font-semibold text-cream">Afecta a.</span> {x.f.affects}</p>}
          <div className="mt-auto pt-2">
            <div className="mb-2 flex flex-wrap items-baseline justify-between gap-2">
              <span className="t-ref text-mute">Tu decisión</span>
              {x.f.proposal && <span className="t-micro text-mute">Propuesta de {brandName}: <span className="font-semibold text-glow">{x.f.proposal}</span></span>}
            </div>
            <DecisionSeg n={x.n} value={decision} proposal={x.f.proposal} onChange={onDecide} />
          </div>
        </div>
      </div>
    </article>
  );
}

/** "Léelo como": the same document, read from another seat. Picking one runs the review again. */
function SeatMenu({ seats, onChange }: { seats: SeatOption[]; onChange: () => void }) {
  const [open, setOpen] = useState(false);
  const wrap = useRef<HTMLDivElement>(null);
  const btn = useRef<HTMLButtonElement>(null);
  const items = useRef<(HTMLButtonElement | null)[]>([]);
  useEffect(() => {
    if (!open) return;
    items.current[0]?.focus();
    const close = (e: MouseEvent) => { if (!wrap.current?.contains(e.target as Node)) setOpen(false); };
    document.addEventListener('mousedown', close);
    return () => document.removeEventListener('mousedown', close);
  }, [open]);
  const all = seats.length + 1;
  return (
    <div ref={wrap} className="relative">
      <button ref={btn} type="button" className="btn-quiet" aria-haspopup="menu" aria-expanded={open} aria-controls="leelo-como" onClick={() => setOpen(o => !o)}>
        <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="M2 5h9l-2.5-2.5M14 11H5l2.5 2.5" fill="none" stroke="currentColor" strokeWidth="1.6" /></svg>
        Léelo como
        <svg width="10" height="6" viewBox="0 0 10 6" aria-hidden="true"><path d="M1 1l4 4 4-4" fill="none" stroke="currentColor" strokeWidth="1.6" /></svg>
      </button>
      {open && (
        <div id="leelo-como" role="menu" aria-label="Léelo como" className="absolute right-0 top-full z-50 mt-2 w-[min(340px,86vw)] rounded-2xl border border-edge bg-night-2 p-1.5 shadow-[0_20px_60px_rgba(0,0,0,.5)]"
          onKeyDown={e => {
            const i = items.current.findIndex(b => b === document.activeElement);
            if (e.key === 'Escape') { e.preventDefault(); setOpen(false); btn.current?.focus(); }
            if (e.key === 'ArrowDown') { e.preventDefault(); items.current[(i + 1) % all]?.focus(); }
            if (e.key === 'ArrowUp') { e.preventDefault(); items.current[(i - 1 + all) % all]?.focus(); }
            if (e.key === 'Tab') setOpen(false);
          }}>
          <p className="t-ref px-3 pb-1.5 pt-2 text-mute">Volver a revisar desde otra posición</p>
          {seats.map((s, i) => (
            <button key={s.key} ref={el => { items.current[i] = el; }} role="menuitem" type="button" tabIndex={-1}
              className="flex w-full items-center justify-between gap-3 rounded-xl px-3 py-2.5 text-left t-small text-cream hover:bg-night-3 focus:bg-night-3 focus-visible:outline-none"
              onClick={() => { setOpen(false); s.onPick(); }}>
              {s.label}<span aria-hidden="true" className="text-mute">↻</span>
            </button>
          ))}
          <div className="my-1 border-t border-edge" />
          <button ref={el => { items.current[seats.length] = el; }} role="menuitem" type="button" tabIndex={-1}
            className="flex w-full items-center rounded-xl px-3 py-2.5 text-left t-small text-cream-soft hover:bg-night-3 focus:bg-night-3 focus-visible:outline-none"
            onClick={() => { setOpen(false); onChange(); }}>
            Cambiar documento o posición…
          </button>
        </div>
      )}
    </div>
  );
}

function SectionCard({ s }: { s: Section }) {
  return (
    <section className="card px-5 py-5 sm:px-6" aria-label={s.title}>
      <h2 className="t-h3 mb-3 text-cream">{s.title}</h2>
      <div className="report"><Md>{s.findings ? [s.before, s.after].filter(Boolean).join('\n\n') : s.body}</Md></div>
    </section>
  );
}

const listCount = (s: Section | null) => (s ? (s.body.match(/^\s*(?:[-*]|\d+[.)])\s+/gm) || []).length : 0);

export function CasaResult({ result, meta, seats, onChangeSetup }: { result: string; meta: ResultMeta; seats: SeatOption[]; onChangeSetup: () => void }) {
  const casa: Casa = useMemo(() => buildCasa(result, meta.documentText), [result, meta.documentText]);
  const [decisions, setDecisions] = useState<Record<string, Decision | undefined>>({});
  const [active, setActive] = useState(0);
  const firstRoom = (ROOM_IDS.find(r => casa.byRoom[r].some(x => x.tone === 'high')) || ROOM_IDS.find(r => casa.byRoom[r].length) || 'dinero') as RoomKey;
  const [room, setRoom] = useState<RoomKey>(firstRoom);
  const [copied, setCopied] = useState(false);
  const [exportOpen, setExportOpen] = useState(false);
  const [posOpen, setPosOpen] = useState(false);
  const wide = useMedia('(min-width: 1024px)');
  const wordRef = useRef<HTMLDivElement>(null);
  const bodyRef = useRef<HTMLDivElement>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const pendingFocus = useRef<number | null>(null);

  useEffect(() => {
    setDecisions({}); setActive(0); setRoom(firstRoom);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [result]);

  // Label every table cell with its column header so tables stack as cards on phones.
  useEffect(() => {
    bodyRef.current?.querySelectorAll('.report table').forEach(table => {
      const heads = Array.from(table.querySelectorAll('thead th')).map(th => th.textContent?.trim() || '');
      table.querySelectorAll('tbody tr').forEach(tr => tr.querySelectorAll('td').forEach((td, i) => td.setAttribute('data-label', heads[i] || '')));
    });
  });

  const items = casa.items;
  const decided = items.filter(x => decisions[x.key]).length;
  const v = verdict(casa.counts);
  const setDecision = useCallback((key: string, d: Decision | undefined) => setDecisions(prev => ({ ...prev, [key]: d })), []);

  const focusItem = useCallback((i: number) => {
    const x = items[i];
    if (!x) return;
    setActive(i);
    if (room !== x.room) { setRoom(x.room); pendingFocus.current = x.n; return; }
    const el = document.getElementById(`punto-${x.n}`);
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    el?.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
    el?.focus({ preventScroll: true });
  }, [items, room]);
  useEffect(() => {
    if (pendingFocus.current == null) return;
    const el = document.getElementById(`punto-${pendingFocus.current}`);
    pendingFocus.current = null;
    el?.scrollIntoView({ block: 'start' });
    el?.focus({ preventScroll: true });
  }, [room]);

  const nextPending = () => {
    const after = items.findIndex((x, i) => i > active && !decisions[x.key]);
    const any = after >= 0 ? after : items.findIndex(x => !decisions[x.key]);
    if (any >= 0) focusItem(any);
  };

  // J/K move between lights, 1/2/3 decide the current one (ignored while typing or in a menu).
  useEffect(() => {
    if (!items.length) return;
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement;
      if (e.metaKey || e.ctrlKey || e.altKey || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName) || t.isContentEditable || t.closest('[role="menu"], dialog')) return;
      if (e.key === 'j' || e.key === 'k') { e.preventDefault(); focusItem(Math.min(items.length - 1, Math.max(0, active + (e.key === 'j' ? 1 : -1)))); }
      if (['1', '2', '3'].includes(e.key) && items[active]) { e.preventDefault(); setDecision(items[active].key, DECISIONS[Number(e.key) - 1]); }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [active, items, focusItem, setDecision]);

  // Rooms and their lights
  const roomViews: RoomView[] = ROOM_IDS.map(r => {
    const list = casa.byRoom[r];
    const lamp = roomLamp(list, decisions);
    const open = list.filter(x => !decisions[x.key]).length;
    const sub = !list.length ? 'sin puntos' : lamp === 'done' ? `${list.length} ${list.length === 1 ? 'atendido' : 'atendidos'}` : `${open} ${open === 1 ? 'punto' : 'puntos'}${list.length - open ? ` · ${list.length - open} listo${list.length - open === 1 ? '' : 's'}` : ''}`;
    return { id: r, name: roomLabel(meta.docTypeId, r).name, sub, lamp, count: lamp === 'done' || !list.length ? undefined : open };
  });
  const favorView: RoomView | undefined = casa.favor ? { id: 'favor', name: 'A favor', sub: `${listCount(casa.favor) || ''} a tu favor`.trim(), lamp: 'favor', count: listCount(casa.favor) || undefined } : undefined;
  const antesView: RoomView | undefined = casa.checklist ? { id: 'antes', name: 'Antes de firmar', sub: `${listCount(casa.checklist) || ''} pasos`.trim(), lamp: 'low', count: listCount(casa.checklist) || undefined } : undefined;
  const groundSlots = [favorView, antesView];
  const ground = groundSlots.filter((r): r is RoomView => !!r);
  const allRooms = [...roomViews, ...ground];
  const sel = allRooms.find(r => r.id === room) || roomViews[0];

  // Export: the Markdown, and the expediente as Word or print.
  const decisionsMd = items.length
    ? '\n\n## Decisiones del abogado\n\n| # | Cuarto | Cláusula | Hallazgo | Propuesta | Decisión |\n|---|---|---|---|---|---|\n' +
      items.map(x => `| ${x.n} | ${roomLabel(meta.docTypeId, x.room).name} | ${x.f.clause} | ${x.f.finding.replace(/\|/g, '/')} | ${x.f.proposal || '—'} | ${decisions[x.key] || 'Pendiente'} |`).join('\n')
    : '';
  const header = `# ${meta.workflowName}: ${meta.documentName}\n\n- Leído como: ${meta.seat}\n- Preparado por: ${meta.brandName}${meta.preparedFor ? ` para ${meta.preparedFor}` : ''}\n- Fecha: ${new Date().toLocaleDateString('es-GT')}\n${v ? `- Propuesta general: ${v.line}\n` : ''}\n`;
  const full = header + result + decisionsMd + `\n\n---\n${meta.brandName} prepara el primer análisis; la decisión final es de tu abogado.\n`;
  const slug = meta.documentName.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'documento';
  const stamp = new Date().toISOString().slice(0, 10);
  const save = (blob: Blob, name: string) => {
    const url = URL.createObjectURL(blob); const a = document.createElement('a');
    a.href = url; a.download = name; document.body.appendChild(a); a.click(); a.remove(); URL.revokeObjectURL(url);
  };
  const copy = async () => {
    try { await navigator.clipboard.writeText(full); } catch {
      const ta = document.createElement('textarea'); ta.value = full; document.body.appendChild(ta); ta.select(); document.execCommand('copy'); ta.remove();
    }
    setCopied(true); setTimeout(() => setCopied(false), 2000);
  };
  const downloadWord = () => {
    const node = wordRef.current;
    if (!node) return;
    const html = `<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word"><head><meta charset="utf-8"><title>${meta.documentName.replace(/</g, '&lt;')}</title><style>${EXP_WORD_CSS}</style></head><body>${node.outerHTML}</body></html>`;
    save(new Blob(['\ufeff', html], { type: 'application/msword' }), `expediente-${slug}-${stamp}.doc`);
  };
  const downloadMd = () => save(new Blob([full], { type: 'text/markdown;charset=utf-8' }), `revision-${slug}-${stamp}.md`);
  const openExport = () => { setExportOpen(true); requestAnimationFrame(() => dialogRef.current?.showModal()); };
  const closeExport = () => { dialogRef.current?.close(); setExportOpen(false); };

  const expMeta: ExpedienteMeta = {
    documentName: meta.documentName, workflowName: meta.workflowName, docTypeId: meta.docTypeId, docTypeLabel: meta.docTypeLabel,
    seat: meta.seat, preparedFor: meta.preparedFor, brandName: meta.brandName, verdict: v?.line, date: today(),
  };

  const roomItems = room === 'favor' || room === 'antes' ? [] : casa.byRoom[room as RoomId];
  const positionLead = casa.position ? casa.position.body.split(/\n\s*\n/)[0].replace(/\|[\s\S]*$/, '').trim() : casa.intro;
  const positionRest = casa.position ? casa.position.body.slice(casa.position.body.indexOf(positionLead) + positionLead.length).trim() : '';

  const roomTabs = !wide && (items.length > 0 || ground.length > 0);
  const panel = (
    <div id="room-panel" role={items.length || ground.length ? 'tabpanel' : undefined} aria-labelledby={wide ? `room-${sel.id}` : `chip-${sel.id}`} tabIndex={-1} className="flex flex-col gap-4 outline-none">
      <div className="flex flex-wrap items-end justify-between gap-x-4 gap-y-1">
        <div>
          <p className="t-ref flex items-center gap-2 text-mute"><span className={`lamp-dot ${sel.lamp === 'done' || sel.lamp === 'off' ? 'off' : sel.lamp === 'favor' ? 'favor' : sel.lamp}`} aria-hidden="true" />Cuarto</p>
          <h2 className="t-h2 mt-1 text-cream">{sel.name}</h2>
        </div>
        <p className="t-small text-mute">
          {room === 'favor' ? 'Lo que el contrato hace a tu favor' : room === 'antes' ? 'Pasos antes de firmar' : roomLabel(meta.docTypeId, room as RoomId).hint}
        </p>
      </div>
      {room === 'favor' && casa.favor && <div className="card px-5 py-5"><div className="report"><Md>{casa.favor.body}</Md></div></div>}
      {room === 'antes' && casa.checklist && <div className="card px-5 py-5"><div className="report"><Md>{casa.checklist.body}</Md></div></div>}
      {room !== 'favor' && room !== 'antes' && (roomItems.length ? roomItems.map(x => (
        <FindingCard key={x.key} x={x} total={items.length} decision={decisions[x.key]} active={items[active]?.key === x.key}
          onDecide={d => setDecision(x.key, d)} brandName={meta.brandName} onFocus={() => setActive(x.n - 1)} />
      )) : (
        <div className="card flex items-center gap-4 px-5 py-6">
          <span className="lamp-dot off" aria-hidden="true" />
          <p className="t-small text-cream-soft">Este cuarto está apagado: no encontramos puntos sobre {roomLabel(meta.docTypeId, room as RoomId).hint}.</p>
        </div>
      ))}
    </div>
  );

  return (
    <div ref={bodyRef} data-result className={items.length ? "pb-28" : ""}>
      {/* Toolbar */}
      <div className="no-print mb-6 flex flex-wrap items-center gap-x-3 gap-y-3">
        <button onClick={onChangeSetup} className="text-link mr-auto t-small"><span aria-hidden="true">← </span><span className="sm:hidden">Cambiar</span><span className="hidden sm:inline">Cambiar documento o posición</span></button>
        {seats.length > 0 && <SeatMenu seats={seats} onChange={onChangeSetup} />}
        <button type="button" className="btn btn-sm !px-3 sm:!px-4" onClick={openExport} aria-haspopup="dialog" aria-label="Exportar expediente">
          <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="M8 2v8m0 0l-3-3m3 3l3-3M3 12v2h10v-2" fill="none" stroke="currentColor" strokeWidth="1.8" /></svg>
          <span className="hidden sm:inline">Exportar expediente</span>
        </button>
      </div>

      <div className="grid gap-8 lg:grid-cols-[minmax(0,540px)_minmax(0,1fr)] lg:gap-12 xl:gap-16">
        {/* The verdict and the house */}
        <div className="flex flex-col gap-6 lg:sticky lg:top-4 lg:self-start">
          <div>
            <p className="t-ref flex flex-wrap gap-x-2 text-mute"><span>{meta.workflowName}</span><span aria-hidden="true">·</span><span>{meta.docTypeLabel}</span><span aria-hidden="true">·</span><span>{today()}</span></p>
            <h1 className="t-verdict mt-3 text-cream">
              {v ? (<>{v.lights}<span className={`block ${v.tone === 'calm' ? 'text-lamp-favor' : v.tone === 'mid' ? 'text-lamp-mid' : 'text-glow'}`}>{v.line}</span></>)
                : meta.workflowId === 'obligaciones' ? <>Lo que te toca cumplir<span className="text-glow">.</span></>
                : <>Sin luces encendidas<span className="text-glow">.</span></>}
            </h1>
            <p className="t-body mt-4 max-w-[46ch] text-cream-soft">
              {v ? v.sub : meta.workflowId === 'obligaciones' ? 'Esta revisión no mide riesgos: ordena lo que debes cumplir, lo que te deben y las fechas.' : 'La revisión no trajo puntos de riesgo para esta posición.'}
            </p>
            <p className="t-small mt-3 text-mute">Leído como <span className="font-semibold text-cream">{meta.seat}</span>{meta.seconds ? ` · ${meta.seconds} s` : ''}</p>
          </div>
          <House rooms={roomViews} ground={groundSlots}
            selected={sel.id} onSelect={items.length || ground.length ? id => setRoom(id as RoomKey) : undefined} decorative={!wide}
            size={wide ? 'md' : 'sm'} label="Cuartos de la casa" panelId="room-panel" className="w-full" />
          {items.length > 0 && (
            <ul className="t-micro flex flex-wrap gap-x-4 gap-y-1.5 text-cream-soft" aria-label="Qué significa cada luz">
              <li className="flex items-center gap-1.5"><span className="lamp-dot high" aria-hidden="true" />Riesgo alto</li>
              <li className="flex items-center gap-1.5"><span className="lamp-dot mid" aria-hidden="true" />Medio</li>
              <li className="flex items-center gap-1.5"><span className="lamp-dot low" aria-hidden="true" />Bajo</li>
              {casa.favor && <li className="flex items-center gap-1.5"><span className="lamp-dot favor" aria-hidden="true" />A tu favor</li>}
              <li className="flex items-center gap-1.5"><span className="lamp-dot off" aria-hidden="true" />Atendido o sin puntos</li>
            </ul>
          )}
          {items.length > 0 && wide && (
            <p className="t-micro text-mute">
              <span className="kbd">←</span> <span className="kbd">→</span> cambia de cuarto · <span className="kbd">J</span> <span className="kbd">K</span> recorre las luces · <span className="kbd">1</span> <span className="kbd">2</span> <span className="kbd">3</span> decide
            </p>
          )}
        </div>

        {/* The selected room, read in detail */}
        <div className="flex min-w-0 flex-col gap-6">
          {(casa.position || casa.intro) && (
            <section className="card px-5 py-5 sm:px-6" aria-label={casa.position?.title || 'Resumen'}>
              <p className="t-ref mb-2 text-mute">{casa.position?.title || 'Resumen'}</p>
              <div className={`report ${posOpen ? '' : 'line-clamp-3'}`}><Md>{positionLead}</Md></div>
              {posOpen && positionRest && <div className="report mt-3"><Md>{positionRest}</Md></div>}
              <button type="button" className="text-link mt-3 t-small" aria-expanded={posOpen} onClick={() => setPosOpen(o => !o)}>
                {posOpen ? 'Ocultar' : positionRest ? 'Ver más y la ficha del contrato' : 'Ver más'}
              </button>
            </section>
          )}

          {roomTabs && (
            <div className="no-print sticky top-0 z-20 -mx-4 bg-night/95 px-4 py-2.5 backdrop-blur" >
              <div role="tablist" aria-label="Cuartos de la casa" className="flex gap-2 overflow-x-auto pb-0.5 [scrollbar-width:none]"
                onKeyDown={e => {
                  if (!['ArrowRight', 'ArrowLeft'].includes(e.key)) return;
                  e.preventDefault();
                  const i = allRooms.findIndex(r => r.id === sel.id);
                  const n = allRooms[(i + (e.key === 'ArrowRight' ? 1 : allRooms.length - 1)) % allRooms.length];
                  setRoom(n.id as RoomKey);
                  requestAnimationFrame(() => document.getElementById(`chip-${n.id}`)?.focus());
                }}>
                {allRooms.map(r => (
                  <button key={r.id} id={`chip-${r.id}`} role="tab" type="button" aria-selected={sel.id === r.id} aria-controls="room-panel" tabIndex={sel.id === r.id ? 0 : -1}
                    onClick={() => setRoom(r.id as RoomKey)}
                    className={`flex min-h-[40px] shrink-0 items-center gap-2 rounded-full border px-3.5 text-[.875rem] font-semibold ${sel.id === r.id ? 'border-cream bg-cream text-night' : 'border-edge text-cream'}`}>
                    <span className={`lamp-dot ${r.lamp === 'done' || r.lamp === 'off' || r.lamp === 'idle' ? 'off' : r.lamp === 'reading' ? 'mid' : r.lamp}`} aria-hidden="true" />
                    {r.name}{r.count ? <span className="tabular-nums opacity-70">{r.count}</span> : null}
                  </button>
                ))}
              </div>
            </div>
          )}

          {items.length > 0 || ground.length > 0 ? panel : null}

          {!items.length && !ground.length && casa.rest.map(s => <SectionCard key={s.title} s={s} />)}
        </div>
      </div>

      {(items.length > 0 || ground.length > 0) && casa.rest.length > 0 && (
        <section className="mt-16" aria-labelledby="resto">
          <h2 id="resto" className="t-h2 mb-5 text-cream">El resto del informe</h2>
          <div className="grid gap-4 lg:grid-cols-2">
            {casa.rest.map(s => <SectionCard key={s.title} s={s} />)}
          </div>
        </section>
      )}

      {/* Progress: how many lights are still on */}
      {items.length > 0 && (
        <div className="no-print pointer-events-none fixed inset-x-0 bottom-0 z-30 flex justify-center px-3 pb-[calc(12px+env(safe-area-inset-bottom))] lg:justify-end lg:px-9">
          <div className="pointer-events-auto flex w-full max-w-[600px] lg:max-w-[min(600px,calc(100vw-660px))] items-center gap-3 rounded-full border border-edge bg-night-2/95 py-2 pl-5 pr-2 shadow-[0_12px_40px_rgba(0,0,0,.5)] backdrop-blur">
            <div className="min-w-0 flex-1">
              <p className="t-small truncate text-cream" aria-live="polite">
                <span className="font-semibold tabular-nums">{decided} de {items.length}</span> {items.length === 1 ? 'luz atendida' : 'luces atendidas'}
              </p>
              <div className="mt-1 h-1 overflow-hidden rounded-full bg-cream/10" role="progressbar" aria-label="Luces atendidas" aria-valuemin={0} aria-valuemax={items.length} aria-valuenow={decided}>
                <div className="h-full rounded-full bg-lamp-favor transition-[width] duration-500" style={{ width: `${(100 * decided) / items.length}%` }} />
              </div>
            </div>
            {decided < items.length
              ? <button type="button" className="btn btn-sm shrink-0" onClick={nextPending}>Siguiente luz{wide && <span className="kbd !border-night/20 !bg-transparent !text-on-brand">J</span>}</button>
              : <button type="button" className="btn btn-sm shrink-0" onClick={openExport}>Exportar expediente</button>}
          </div>
        </div>
      )}

      {/* The expediente: shown in the export sheet, printed, and saved as Word */}
      <PrintPortal><Expediente ref={wordRef} casa={casa} decisions={decisions} meta={expMeta} /></PrintPortal>
      <dialog ref={dialogRef} aria-labelledby="exp-title" onClose={() => setExportOpen(false)}
        className="no-print m-auto w-[min(1040px,96vw)] max-w-none rounded-[22px] border border-edge bg-night-2 p-0 text-cream backdrop:bg-black/70">
        {exportOpen && (
          <div className="grid max-h-[90vh] grid-rows-[auto_minmax(0,1fr)] lg:grid-cols-[minmax(0,1fr)_300px] lg:grid-rows-1">
            <div className="overflow-auto bg-[#E9E1D2] p-3 sm:p-6 lg:max-h-[90vh]">
              <div className="mx-auto max-w-[760px] bg-paper p-6 shadow-[0_6px_30px_rgba(0,0,0,.25)] sm:p-10" aria-label="Vista previa del expediente">
                <Expediente casa={casa} decisions={decisions} meta={expMeta} />
              </div>
            </div>
            <div className="order-first flex flex-col gap-3 border-b border-edge p-5 lg:order-none lg:border-b-0 lg:border-l">
              <div className="flex items-start justify-between gap-3">
                <h2 id="exp-title" className="t-h3">El expediente</h2>
                <button type="button" onClick={closeExport} className="btn-quiet !min-h-[36px] !px-3" aria-label="Cerrar">✕</button>
              </div>
              <p className="t-small text-cream-soft">Cada punto con el texto tachado donde se propone un cambio, la redacción nueva subrayada y un sello con tu decisión{items.length ? ` (${decided} de ${items.length} tomadas)` : ''}.</p>
              <div className="mt-2 grid grid-cols-2 gap-2 lg:grid-cols-1">
                <button type="button" className="btn btn-sm" onClick={downloadWord}>Descargar Word</button>
                <button type="button" className="btn-ghost" onClick={() => window.print()}>Imprimir</button>
                <button type="button" className="btn-quiet" onClick={copy} aria-live="polite">{copied ? 'Copiado' : 'Copiar texto'}</button>
                <button type="button" className="btn-quiet" onClick={downloadMd}>Descargar .md</button>
              </div>
              {items.length > decided && <p className="t-micro text-mute">Los puntos sin decidir salen con el sello «Pendiente».</p>}
            </div>
          </div>
        )}
      </dialog>
    </div>
  );
}
