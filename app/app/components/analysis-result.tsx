'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { Button } from './ui';
import { useProfile } from './use-profile';

// ---------- parsing the Markdown the model returns ----------

type Decision = 'Aceptar' | 'Negociar' | 'No firmar así';
const DECISIONS: Decision[] = ['Aceptar', 'Negociar', 'No firmar así'];

interface Finding { clause: string; finding: string; rule: string; level: string; proposal: Decision | ''; affects: string; }
interface Section { title: string; body: string; before?: string; findings?: Finding[]; after?: string; }

const norm = (s: string) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim();
const clean = (s: string) => s.replace(/\*\*/g, '').replace(/^\s*_|_\s*$/g, '').trim();

function splitRow(line: string): string[] {
  return line.trim().replace(/^\|/, '').replace(/\|$/, '').split(/(?<!\\)\|/).map(c => c.replace(/\\\|/g, '|').trim());
}

const ORDINALS = ['primera', 'segunda', 'tercera', 'cuarta', 'quinta', 'sexta', 'septima', 'octava', 'novena', 'decima',
  'decima primera', 'decima segunda', 'decima tercera', 'decima cuarta', 'decima quinta'];

/** "Cláusula Séptima" or "SEXTA.b" -> "7", "6.b": the short reference a lawyer writes in the margin. */
function shortClause(raw: string): string {
  const c = clean(raw).replace(/^cl[aá]usulas?\s+/i, '').replace(/^cl\.\s*/i, '');
  const n = norm(c).replace(/[ée]/g, 'e');
  for (let i = ORDINALS.length - 1; i >= 0; i--) {
    const m = n.match(new RegExp(`^${ORDINALS[i].replace(' ', '[\\s-]?')}\\b[\\s.,]*(?:(?:literal|inciso)\\s*)?([a-z])?\\)?$`));
    if (m) return m[1] ? `${i + 1}.${m[1]}` : String(i + 1);
  }
  return c || '—';
}

function asDecision(raw: string): Decision | '' {
  const n = norm(clean(raw));
  if (n.startsWith('acept')) return 'Aceptar';
  if (n.startsWith('negoc')) return 'Negociar';
  if (n.startsWith('no firmar') || n.startsWith('rechaz')) return 'No firmar así';
  return '';
}

/** Turns a risk table (one with a finding column and a level column) into findings; returns null for any other table. */
function parseFindings(body: string): { findings: Finding[]; before: string; after: string } | null {
  const lines = body.split('\n');
  const start = lines.findIndex((l, i) => l.trim().startsWith('|') && /^\s*\|?\s*:?-{3,}/.test(lines[i + 1] || ''));
  if (start < 0) return null;
  const head = splitRow(lines[start]).map(norm);
  const col = (re: RegExp) => head.findIndex(h => re.test(h));
  const iLevel = col(/^nivel/), iFind = col(/hallazgo|^riesgo/), iClause = col(/clausula/);
  if (iLevel < 0 || iFind < 0) return null;
  const iRule = col(/^regla|por que/), iProp = col(/propuesta|decision/), iAff = col(/afecta a/);
  let end = start + 2;
  const findings: Finding[] = [];
  for (; end < lines.length && lines[end].trim().startsWith('|'); end++) {
    const c = splitRow(lines[end]);
    if (!c[iFind]) continue;
    findings.push({
      clause: iClause >= 0 ? shortClause(c[iClause] || '') : '—',
      finding: clean(c[iFind] || ''),
      rule: iRule >= 0 ? clean(c[iRule] || '') : '',
      level: clean(c[iLevel] || ''),
      proposal: iProp >= 0 ? asDecision(c[iProp] || '') : '',
      affects: iAff >= 0 ? clean(c[iAff] || '') : '',
    });
  }
  if (!findings.length) return null;
  return { findings, before: lines.slice(0, start).join('\n').trim(), after: lines.slice(end).join('\n').trim() };
}

function parseReport(md: string): { intro: string; sections: Section[] } {
  const parts = md.split(/^##\s+/m);
  const intro = parts.shift()?.trim() || '';
  const sections = parts.map(p => {
    const nl = p.indexOf('\n');
    const title = (nl < 0 ? p : p.slice(0, nl)).trim();
    const body = nl < 0 ? '' : p.slice(nl + 1).trim();
    const f = parseFindings(body);
    return f ? { title, body: '', before: f.before, findings: f.findings, after: f.after } : { title, body };
  });
  return { intro, sections };
}
// ---------- the contract's own text, by clause ----------

const ORD_WORDS = '(PRIMERA|SEGUNDA|TERCERA|CUARTA|QUINTA|SEXTA|S[ÉE]PTIMA|OCTAVA|NOVENA|D[ÉE]CIMA(?:[\\s-]+(?:PRIMERA|SEGUNDA|TERCERA|CUARTA|QUINTA))?)';
const HEAD_RE = new RegExp(`^(?:CL[ÁA]USULA\\s+)?${ORD_WORDS}\\s*[:.\\-–—]`, 'i');
const NUM_HEAD_RE = /^(?:CL[ÁA]USULA\s+)?(\d{1,2})[.):\-–]\s+\S/i;

/** Splits the document into its clauses, keyed by number ("7"), so a finding can show the words it is about. */
export function clauseIndex(text: string): Record<string, string> {
  const out: Record<string, string> = {};
  let key: string | null = null;
  let buf: string[] = [];
  const flush = () => { if (key && !out[key]) out[key] = buf.join(' ').replace(/\s+/g, ' ').trim(); };
  for (const raw of text.split(/\n/)) {
    const t = raw.trim();
    if (!t) continue;
    const m = t.match(HEAD_RE);
    const n = !m ? t.match(NUM_HEAD_RE) : null;
    if (m || n) {
      flush();
      key = m ? shortClause(m[1]) : String(Number(n![1]));
      buf = [t];
    } else if (key) buf.push(t);
  }
  flush();
  return out;
}

/** The passage for "7" or "6.b" (the b) item inside clause 6). */
function passageFor(index: Record<string, string>, ref: string): string {
  const m = ref.match(/^(\d{1,2})(?:\.([a-z]))?/i);
  if (!m) return '';
  const whole = index[m[1]];
  if (!whole) return '';
  if (!m[2]) return whole;
  const re = new RegExp(`(?:^|[\\s;:,.])${m[2]}\\)\\s*([\\s\\S]*?)(?=[\\s;:,.][a-z]\\)\\s|$)`, 'i');
  const sub = whole.match(re);
  return sub ? `${m[2]}) ${sub[1].trim()}` : whole;
}

// ---------- pieces ----------

type Tone = 'high' | 'mid' | 'low';
const toneOf = (level: string): Tone => (/^(alto|alta|critico)/.test(norm(level)) ? 'high' : /^(medio|media)/.test(norm(level)) ? 'mid' : 'low');
const TONE_BAR: Record<Tone, string> = { high: 'bg-alarm', mid: 'bg-clay', low: 'bg-mint' };
const TONE_PILL: Record<Tone, string> = { high: 'pill-high', mid: 'pill-mid', low: 'pill-neutral' };

function Md({ children }: { children: string }) {
  return (
    <ReactMarkdown
      remarkPlugins={[remarkGfm]}
      components={{
        table: ({ children }) => <div className="report-table not-prose"><table>{children}</table></div>,
        strong: ({ children }) => {
          const t = String(Array.isArray(children) ? children.join('') : children ?? '').trim();
          const lv = /^(alto|alta|medio|media|bajo|baja)$/.test(norm(t));
          return lv ? <span className={`pill ${TONE_PILL[toneOf(t)]}`}>{t}</span> : <strong>{children}</strong>;
        },
      }}
    >
      {children}
    </ReactMarkdown>
  );
}

/** Aceptar / Negociar / No firmar así as one radio group; arrow keys move, a second click clears. */
function DecisionGroup({ n, value, onChange }: { n: number; value?: Decision; onChange: (d: Decision | undefined) => void }) {
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const onKey = (e: React.KeyboardEvent, i: number) => {
    if (!['ArrowRight', 'ArrowLeft', 'ArrowDown', 'ArrowUp'].includes(e.key)) return;
    e.preventDefault();
    const j = (i + (e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : DECISIONS.length - 1)) % DECISIONS.length;
    refs.current[j]?.focus(); onChange(DECISIONS[j]);
  };
  return (
    <div role="radiogroup" aria-label={`Decisión sobre el punto ${n}`} className="grid grid-cols-3 border-[1.5px] border-ink-900 bg-white">
      {DECISIONS.map((d, i) => {
        const on = value === d;
        return (
          <button key={d} ref={el => { refs.current[i] = el; }} type="button" role="radio" aria-checked={on}
            tabIndex={on || (!value && i === 0) ? 0 : -1} onKeyDown={e => onKey(e, i)} onClick={() => onChange(on ? undefined : d)}
            className={`decide flex min-h-[46px] items-center justify-center gap-1.5 px-2 text-center t-small font-semibold transition-colors [&+&]:border-l-[1.5px] [&+&]:border-ink-900 ${on ? 'bg-ink-900 text-linen' : 'text-ink-900 hover:bg-paper'}`}>
            {on && <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true"><path d="M2 6.5l2.5 2.5L10 3.5" fill="none" stroke="currentColor" strokeWidth="2" /></svg>}
            {d}
          </button>
        );
      })}
    </div>
  );
}

function FindingCard({ f, n, passage, decision, onDecide, active, delay }: {
  f: Finding; n: number; passage: string; decision?: Decision; onDecide: (d: Decision | undefined) => void; active: boolean; delay: number;
}) {
  const [open, setOpen] = useState(false);
  const tone = toneOf(f.level);
  const long = passage.length > 340;
  const shown = open || !long ? passage : passage.slice(0, 320).replace(/\s+\S*$/, '') + '…';
  return (
    <article id={`punto-${n}`} tabIndex={-1} data-active={active || undefined} aria-labelledby={`punto-${n}-t`}
      className="finding reveal relative scroll-mt-28 border border-line bg-white outline-none transition-shadow data-[active]:shadow-[0_0_0_2px_rgb(var(--ink-900))] focus-visible:shadow-[0_0_0_3px_rgb(var(--ink-900))]"
      style={{ animationDelay: `${delay}ms` }}>
      <span className={`absolute inset-y-0 left-0 w-1 ${TONE_BAR[tone]}`} aria-hidden="true" />
      <header className="flex flex-wrap items-center gap-x-3 gap-y-2 border-b border-rule py-3 pl-6 pr-5">
        <span className="t-micro font-semibold tabular-nums text-muted">Punto {n}</span>
        <span className="clause font-semibold text-ink-900">{/^\d/.test(f.clause) ? `Cláusula ${f.clause}` : f.clause}</span>
        <span className="ml-auto flex flex-wrap items-center gap-2">
          <span className={`pill ${TONE_PILL[tone]}`}>{f.level ? `Riesgo ${f.level.toLowerCase()}` : 'Sin nivel'}</span>
          {f.proposal && <span className="pill pill-neutral">Propuesta: {f.proposal}</span>}
        </span>
      </header>
      <div className={`grid ${passage ? 'md:grid-cols-[minmax(0,.95fr)_minmax(0,1.05fr)]' : ''}`}>
        {passage && (
          <blockquote className="border-b border-rule bg-paper py-5 pl-6 pr-5 md:border-b-0 md:border-r">
            <p className="t-micro mb-2 font-semibold uppercase tracking-[.06em] text-muted">En el contrato</p>
            <p className="t-small whitespace-pre-line leading-relaxed text-body">{shown}</p>
            {long && <button type="button" onClick={() => setOpen(o => !o)} className="text-link no-print mt-2 inline-flex min-h-[28px] items-center t-small">{open ? 'Ver menos' : 'Ver la cláusula completa'}</button>}
          </blockquote>
        )}
        <div className="flex flex-col gap-3 py-5 pl-6 pr-5">
          <h3 id={`punto-${n}-t`} className="t-h4 text-ink-900">{f.finding}</h3>
          {f.rule && <p className="t-body text-body"><span className="font-semibold text-ink-900">Regla. </span>{f.rule}</p>}
          {f.affects && <p className="t-body text-body"><span className="font-semibold text-ink-900">Afecta a. </span>{f.affects}</p>}
          <div className="no-print mt-auto pt-2">
            <p className="t-micro mb-1.5 font-semibold text-muted">Tu abogado decide{decision ? <span className="text-ink-900">: {decision}</span> : ''}</p>
            <DecisionGroup n={n} value={decision} onChange={onDecide} />
          </div>
          <p className="hidden t-small print:block"><strong>Decisión del abogado:</strong> {decision || 'Pendiente'}</p>
        </div>
      </div>
    </article>
  );
}

// ---------- the report ----------

export interface ReportMeta {
  documentName: string;
  workflowName: string;
  workflowId?: string;
  docTypeLabel?: string;
  seat: string;
  style: string[];
  preparedFor?: string;
  brandName: string;
  seconds?: number;
  documentText?: string;
}
export interface SeatOption { key: string; label: string; onPick: () => void; }

function today() {
  return new Date().toLocaleDateString('es-GT', { day: 'numeric', month: 'short', year: 'numeric' }).replace('.', '');
}

type Filter = 'todos' | 'alto' | 'pendientes';

export function AnalysisReport({ result, meta, seats = [] }: { result: string; meta: ReportMeta; seats?: SeatOption[] }) {
  const [copied, setCopied] = useState(false);
  const [decisions, setDecisions] = useState<Record<string, Decision>>({});
  // The verdict speaks the way the profile asks: usted when the tone is formal.
  const [profile] = useProfile();
  const formal = profile.tone === 'formal';
  const [filter, setFilter] = useState<Filter>('todos');
  const [active, setActive] = useState(0);
  const exportRef = useRef<HTMLDivElement>(null);
  const report = useMemo(() => parseReport(result), [result]);
  const clauses = useMemo(() => clauseIndex(meta.documentText || ''), [meta.documentText]);
  useEffect(() => { setDecisions({}); setActive(0); setFilter('todos'); }, [result]);

  // Label every cell with its column header so the remaining tables stack as cards on narrow screens.
  useEffect(() => {
    exportRef.current?.querySelectorAll('.report table').forEach(table => {
      const heads = Array.from(table.querySelectorAll('thead th')).map(th => th.textContent?.trim() || '');
      table.querySelectorAll('tbody tr').forEach(tr => tr.querySelectorAll('td').forEach((td, i) => {
        td.setAttribute('data-label', heads[i] || '');
        if (/cl[aá]usula/i.test(heads[i] || '')) td.classList.add('clause');
      }));
    });
  }, [result]);

  const all = report.sections.flatMap((s, si) => (s.findings || []).map((f, fi) => ({ key: `${si}-${fi}`, f, section: s.title })));
  const decided = all.filter(x => decisions[x.key]).length;
  const high = all.filter(x => toneOf(x.f.level) === 'high').length;
  const nNeg = all.filter(x => x.f.proposal === 'Negociar').length;
  const nNo = all.filter(x => x.f.proposal === 'No firmar así').length;
  const visible = all.map((x, i) => ({ ...x, n: i + 1 })).filter(x => filter === 'todos' || (filter === 'alto' ? toneOf(x.f.level) === 'high' : !decisions[x.key]));

  const posIdx = report.sections.findIndex(s => !s.findings && /posici[oó]n/i.test(s.title));
  const position = posIdx >= 0 ? report.sections[posIdx] : null;
  const findingSections = report.sections.filter(s => s.findings);
  const rest = report.sections.filter((s, i) => !s.findings && i !== posIdx);

  const verdict = !all.length ? null
    : nNo > 0 ? { line: formal ? 'No lo firme así.' : 'No lo firmes así.', sub: `Hay ${nNo === 1 ? 'un punto' : `${nNo} puntos`} que conviene resolver antes de firmar.` }
    : nNeg > 0 ? { line: formal ? 'Negócielo antes de firmar.' : 'Negócialo antes de firmar.', sub: `${nNeg === 1 ? 'Un punto merece' : `${nNeg} puntos merecen`} una contrapropuesta.` }
    : { line: 'Se puede firmar, con atención.', sub: 'No encontramos puntos que pidan negociar.' };

  const setDecision = (key: string, d: Decision | undefined) => setDecisions(prev => { const next = { ...prev }; if (d) next[key] = d; else delete next[key]; return next; });

  const focusPoint = (n: number, smooth = true) => {
    const el = document.getElementById(`punto-${n}`);
    if (!el) return;
    setActive(n - 1);
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    el.scrollIntoView({ behavior: smooth && !reduce ? 'smooth' : 'auto', block: 'start' });
    el.focus({ preventScroll: true });
  };
  const nextPending = () => {
    const after = all.findIndex((x, i) => i > active && !decisions[x.key]);
    const any = after >= 0 ? after : all.findIndex(x => !decisions[x.key]);
    if (any >= 0) focusPoint(any + 1);
  };

  // J/K move between points; 1, 2, 3 decide the current one (ignored while typing).
  useEffect(() => {
    if (!all.length) return;
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement;
      if (e.metaKey || e.ctrlKey || e.altKey || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName) || t.isContentEditable) return;
      if (e.key === 'j' || e.key === 'k') { e.preventDefault(); focusPoint(Math.min(all.length, Math.max(1, active + 1 + (e.key === 'j' ? 1 : -1)))); }
      if (['1', '2', '3'].includes(e.key) && all[active]) { e.preventDefault(); setDecision(all[active].key, DECISIONS[Number(e.key) - 1]); }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active, all.length]);

  const decisionsMd = all.length
    ? '\n\n## Decisiones del abogado\n\n| # | Cláusula | Hallazgo | Propuesta | Decisión |\n|---|---|---|---|---|\n' +
      all.map((x, i) => `| ${i + 1} | ${x.f.clause} | ${x.f.finding.replace(/\|/g, '/')} | ${x.f.proposal || '—'} | ${decisions[x.key] || 'Pendiente'} |`).join('\n')
    : '';
  const header = `# ${meta.workflowName}: ${meta.documentName}\n\n- Leído como: ${meta.seat}\n- Preparado por: ${meta.brandName}${meta.preparedFor ? ` para ${meta.preparedFor}` : ''}\n- Fecha: ${new Date().toLocaleDateString('es-GT')}\n${verdict ? `- Propuesta general: ${verdict.line}\n` : ''}\n`;
  const full = header + result + decisionsMd + `\n\n---\n${meta.brandName} prepara el primer análisis. La decisión final es de tu abogado.\n`;

  const copy = async () => {
    try { await navigator.clipboard.writeText(full); } catch {
      const ta = document.createElement('textarea'); ta.value = full; document.body.appendChild(ta); ta.select(); document.execCommand('copy'); ta.remove();
    }
    setCopied(true); setTimeout(() => setCopied(false), 2000);
  };

  const slug = meta.documentName.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'documento';
  const save = (blob: Blob, name: string) => {
    const url = URL.createObjectURL(blob); const a = document.createElement('a');
    a.href = url; a.download = name; document.body.appendChild(a); a.click(); a.remove(); URL.revokeObjectURL(url);
  };
  const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
  /** A Word document built from the rendered report: the points become one table that includes the lawyer's decisions. */
  const downloadWord = () => {
    const node = exportRef.current?.cloneNode(true) as HTMLElement | undefined;
    if (!node) return;
    node.querySelectorAll('.no-print, .no-export').forEach(n => n.remove());
    node.querySelectorAll('[data-findings]').forEach(el => {
      const rows = all.map((x, i) => `<tr><td>${i + 1}</td><td>${esc(x.f.clause)}</td><td><b>${esc(x.f.finding)}</b>${x.f.rule ? `<br/><i>Regla:</i> ${esc(x.f.rule)}` : ''}</td><td>${esc(x.f.level)}</td><td>${x.f.proposal || '—'}</td><td>${decisions[x.key] || 'Pendiente'}</td></tr>`).join('');
      const t = document.createElement('div');
      t.innerHTML = `<h2>Puntos para tu abogado</h2><table><thead><tr><th>#</th><th>Cláusula</th><th>Hallazgo y regla</th><th>Nivel</th><th>Propuesta</th><th>Decisión del abogado</th></tr></thead><tbody>${rows}</tbody></table>`;
      el.replaceWith(t);
    });
    const html = `<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word"><head><meta charset="utf-8"><title>${esc(meta.documentName)}</title>
<style>body{font-family:'Helvetica Neue',Arial,sans-serif;font-size:10.5pt;color:#2A1A14}h1{font-size:18pt}h2{font-size:13pt;border-top:2px solid #2A1A14;padding-top:6pt;margin-top:18pt}table{border-collapse:collapse;width:100%}th,td{border:1px solid #CDBFAE;padding:5pt;vertical-align:top;text-align:left}th{background:#F6F2EA;font-size:9pt}</style></head><body>${node.innerHTML}</body></html>`;
    save(new Blob(['\ufeff', html], { type: 'application/msword' }), `revision-${slug}-${new Date().toISOString().slice(0, 10)}.doc`);
  };
  const downloadMd = () => save(new Blob([full], { type: 'text/markdown;charset=utf-8' }), `revision-${slug}-${new Date().toISOString().slice(0, 10)}.md`);

  const label = meta.workflowId === 'obligaciones' ? 'Obligaciones y plazos' : meta.workflowId === 'riesgos' ? 'Evaluación de riesgos' : 'Revisión de contrato';
  const ROOM: Record<string, string> = { revision: 'bg-clay', obligaciones: 'bg-mint', riesgos: 'bg-sky' };

  return (
    <article className="report-sheet" ref={exportRef}>
      {/* Header: what, for whom, and the answer */}
      <header className="border-b-2 border-ink-900 pb-6">
        <p className="t-small flex flex-wrap items-center gap-x-3 gap-y-1 font-semibold text-ink-900">
          <span className={`inline-block h-3 w-3 ${ROOM[meta.workflowId || 'revision'] || 'bg-clay'}`} aria-hidden="true" />
          <span>{label}</span><span className="hidden text-muted sm:inline">·</span><span className="basis-full font-normal text-muted sm:basis-auto">{meta.docTypeLabel}</span>
          <span className="hidden text-muted sm:inline">·</span><span className="hidden font-normal text-muted sm:inline">{today()}</span>
        </p>
        <div className="mt-3 grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:gap-14">
          <div className="min-w-0">
            <h1 className="t-h1 text-ink-900">{meta.documentName}</h1>
            <dl className="t-small mt-3 grid grid-cols-[auto_minmax(0,1fr)] gap-x-5 gap-y-1">
              <dt className="text-muted">Leído como</dt><dd className="font-semibold text-ink-900">{meta.seat}</dd>
              {meta.preparedFor && <><dt className="text-muted">Para</dt><dd className="font-semibold text-ink-900">{meta.preparedFor}</dd></>}
              <dt className="hidden text-muted sm:block">Estilo</dt><dd className="hidden text-ink-900 sm:block">{meta.style.join(' · ')}</dd>
            </dl>
          </div>
          {verdict && (
            <div className="reveal min-w-0 border-t-2 border-ink-900 pt-4 lg:border-l-2 lg:border-t-0 lg:pl-8 lg:pt-1" aria-label="Resumen" role="group">
              <p className="t-small font-semibold text-muted">Propuesta de {meta.brandName}</p>
              <p className="t-h2 mt-1 text-ink-900">{verdict.line}</p>
              <p className="t-small mt-2 text-body">{verdict.sub} La decisión final es de tu abogado.</p>
              <ul className="mt-4 grid grid-cols-3 border-t border-line">
                {[{ n: high, l: 'de riesgo alto', c: 'bg-alarm' }, { n: nNeg, l: 'para negociar', c: 'bg-clay' }, { n: nNo, l: 'no firmar así', c: 'bg-ink-900' }].map(c => (
                  <li key={c.l} className="border-r border-line py-3 pr-3 last:border-r-0 [&+&]:pl-4">
                    <span className="flex items-center gap-2 t-h3 tabular-nums text-ink-900"><span className={`h-2.5 w-2.5 ${c.c}`} aria-hidden="true" />{c.n}</span>
                    <span className="t-micro mt-0.5 block text-muted">{c.l}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        <div className="no-print mt-6 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between lg:gap-8">
          {seats.length > 0 ? (
            <div className="-mx-5 flex min-w-0 items-center gap-2 overflow-x-auto px-5 pb-1 sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0 sm:pb-0" role="group" aria-label="Leer desde otra posición">
              <span className="t-small mr-1 shrink-0 font-semibold text-ink-900">Léelo como</span>
              <span className="inline-flex min-h-[40px] shrink-0 items-center rounded-full bg-ink-900 px-4 t-small font-semibold text-linen" aria-current="true">{meta.seat.split(' · ')[0]}</span>
              {seats.map(s => (
                <button key={s.key} type="button" onClick={s.onPick}
                  className="inline-flex min-h-[40px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border-[1.5px] border-ink-900 bg-transparent px-4 t-small font-semibold text-ink-900 transition-colors hover:bg-white">
                  {s.label.replace(/^Inmobiliaria, corredor o administrador$/, 'Inmobiliaria')}
                </button>
              ))}
            </div>
          ) : <span />}
          <div className="flex shrink-0 flex-wrap items-center gap-2">
            <Button variant="dark" size="sm" onClick={downloadWord}>Descargar Word</Button>
            <Button variant="outline" size="sm" onClick={copy} aria-live="polite">{copied ? 'Copiado' : 'Copiar'}</Button>
            <Button variant="outline" size="sm" onClick={() => window.print()}>Imprimir</Button>
            <Button variant="ghost" size="sm" onClick={downloadMd} aria-label="Descargar en Markdown">Markdown</Button>
          </div>
        </div>
      </header>

      {/* Points: index + cards */}
      {all.length > 0 && (
        <section className="grid gap-6 pt-8 lg:grid-cols-[264px_minmax(0,1fr)] lg:gap-10" aria-labelledby="puntos-t">
          <nav className="no-print min-w-0 lg:sticky lg:top-4 lg:self-start" aria-label="Índice de puntos">
            <div className="flex items-baseline justify-between gap-3">
              <h2 id="puntos-t" className="t-h3 text-ink-900">{findingSections[0]?.title || 'Puntos'}</h2>
              <span className="t-small tabular-nums text-muted">{all.length}</span>
            </div>
            <div className="mt-3" aria-live="polite">
              <div className="h-1.5 w-full bg-rule" aria-hidden="true"><div className="h-full bg-ink-900 transition-[width] duration-500" style={{ width: `${(decided / all.length) * 100}%` }} /></div>
              <p className="t-micro mt-1.5 tabular-nums text-muted">Decididos {decided} de {all.length}</p>
            </div>
            <div className="mt-4 flex gap-1.5" role="tablist" aria-label="Filtrar puntos">
              {([['todos', 'Todos'], ['alto', 'Riesgo alto'], ['pendientes', 'Sin decidir']] as [Filter, string][]).map(([id, l]) => (
                <button key={id} role="tab" aria-selected={filter === id} onClick={() => setFilter(id)}
                  className={`min-h-[34px] rounded-full px-3 t-micro font-semibold transition-colors ${filter === id ? 'bg-ink-900 text-linen' : 'text-ink-900 hover:bg-white'}`}>{l}</button>
              ))}
            </div>
            <ol className="-mx-5 mt-3 flex gap-2 overflow-x-auto px-5 pb-1 lg:mx-0 lg:block lg:overflow-visible lg:px-0">
              {visible.map(x => {
                const d = decisions[x.key];
                return (
                  <li key={x.key} className="shrink-0 lg:border-t lg:border-rule">
                    <a href={`#punto-${x.n}`} onClick={e => { e.preventDefault(); focusPoint(x.n); }} aria-current={active === x.n - 1 ? 'true' : undefined}
                      className={`group flex min-h-[44px] items-start gap-2.5 border border-line bg-white px-3 py-2 transition-colors lg:border-0 lg:bg-transparent lg:px-1 lg:py-2.5 ${active === x.n - 1 ? 'lg:bg-white' : 'hover:lg:bg-white/60'}`}>
                      <span className={`mt-[5px] h-2.5 w-2.5 shrink-0 ${TONE_BAR[toneOf(x.f.level)]}`} aria-hidden="true" />
                      <span className="clause shrink-0 pt-px font-semibold text-ink-900">{x.f.clause.length > 6 ? x.f.clause.slice(0, 6) + '…' : x.f.clause}</span>
                      <span className="t-micro hidden min-w-0 flex-1 text-body lg:line-clamp-2">{x.f.finding}</span>
                      <span className={`t-micro shrink-0 pt-px font-semibold ${d ? 'text-ink-900' : 'text-muted'}`}>{d ? (d === 'No firmar así' ? 'No' : d) : '·'}</span>
                    </a>
                  </li>
                );
              })}
              {!visible.length && <li className="t-small py-3 text-muted">{filter === 'pendientes' ? 'Ya decidiste todos los puntos.' : 'Ningún punto con este filtro.'}</li>}
            </ol>
            <p className="t-micro mt-4 hidden text-muted lg:block"><kbd className="kbd">J</kbd> <kbd className="kbd">K</kbd> para moverte · <kbd className="kbd">1</kbd> <kbd className="kbd">2</kbd> <kbd className="kbd">3</kbd> para decidir</p>
          </nav>

          <div className="flex min-w-0 flex-col gap-4" data-findings>
            {findingSections.map(s => s.before ? <div key={`b-${s.title}`} className="report"><Md>{s.before}</Md></div> : null)}
            {all.map((x, i) => (
              <div key={x.key} hidden={!visible.some(v => v.key === x.key)}>
                <FindingCard f={x.f} n={i + 1} passage={passageFor(clauses, x.f.clause)} decision={decisions[x.key]} active={active === i}
                  onDecide={d => { setActive(i); setDecision(x.key, d); }} delay={Math.min(i, 8) * 70} />
              </div>
            ))}
            {findingSections.map(s => s.after ? <div key={`a-${s.title}`} className="report"><Md>{s.after}</Md></div> : null)}
          </div>
        </section>
      )}

      {/* Everything else in the review */}
      {(rest.length > 0 || position || (!all.length && report.intro)) && (
        <section className={`report mt-12 border-t-2 border-ink-900 pt-2 ${rest.length + (position ? 1 : 0) > 1 ? 'lg:columns-2 lg:gap-14' : ''}`}>
          {report.intro && <div className="break-inside-avoid"><Md>{report.intro}</Md></div>}
          {position && (
            <div className="break-inside-avoid">
              <h2>{position.title}</h2>
              <Md>{position.body}</Md>
            </div>
          )}
          {rest.map((s, i) => (
            <div key={i} className="break-inside-avoid">
              <h2>{s.title}</h2>
              <Md>{s.body}</Md>
            </div>
          ))}
        </section>
      )}

      <footer className="t-small mt-12 flex flex-col gap-2 border-t border-line pt-5 text-muted sm:flex-row sm:items-center sm:justify-between">
        <span>{meta.brandName} prepara el primer análisis. La decisión final es de tu abogado, y no sustituye su opinión sobre tu caso.</span>
        {meta.seconds ? <span className="no-print shrink-0 tabular-nums">Listo en {meta.seconds} s</span> : null}
      </footer>

      {/* Mobile: progress and the next undecided point, always at hand */}
      {all.length > 0 && (
        <div className="no-print fixed inset-x-0 bottom-0 z-30 flex items-center gap-3 border-t border-line bg-linen/95 px-5 py-3 backdrop-blur lg:hidden">
          <div className="min-w-0 flex-1">
            <p className="t-small font-semibold tabular-nums text-ink-900">Decididos {decided} de {all.length}</p>
            <div className="mt-1 h-1 w-full bg-rule" aria-hidden="true"><div className="h-full bg-ink-900 transition-[width] duration-500" style={{ width: `${(decided / all.length) * 100}%` }} /></div>
          </div>
          <button type="button" onClick={nextPending} disabled={decided === all.length} className="btn btn-sm rounded-full disabled:opacity-50">
            {decided === all.length ? 'Todo decidido' : 'Siguiente punto'}
          </button>
        </div>
      )}
    </article>
  );
}

// ---------- the reading screen: the report's frame, filling in ----------

const STAGES = ['Leyendo el documento', 'Ubicando las cláusulas', 'Midiendo cada una desde tu posición', 'Escribiendo los puntos para tu abogado'];

/** Up to seven of the document's own clause openings, to show what is being read. */
function clauseLines(text: string): string[] {
  const lines = text.split(/\n+/).map(l => l.trim()).filter(l => l.length > 25);
  const clauses = lines.filter(l => /^(PRIMER|SEGUND|TERCER|CUART|QUINT|SEXT|S[ÉE]PTIM|OCTAV|NOVEN|D[ÉE]CIM|CL[ÁA]USULA|\d+[.)-])/i.test(l));
  const pick = (clauses.length >= 3 ? clauses : lines).slice(0, 7);
  return pick.map(l => (l.length > 130 ? l.slice(0, 127).replace(/\s+\S*$/, '') + '…' : l));
}

export function AnalysisLoading({ seat, onCancel, text = '', documentName = '', brandName = 'HAUS', workflowLabel = 'Revisión de contrato' }: {
  seat: string; onCancel: () => void; text?: string; documentName?: string; brandName?: string; workflowLabel?: string;
}) {
  const [ms, setMs] = useState(0);
  useEffect(() => { const t0 = Date.now(); const t = setInterval(() => setMs(Date.now() - t0), 200); return () => clearInterval(t); }, []);
  const seconds = Math.floor(ms / 1000);
  const stage = seconds < 2 ? 0 : seconds < 5 ? 1 : seconds < 10 ? 2 : 3;
  // Fills fast, then slows: most reviews land between 5 and 30 s, and the bar never claims to be done.
  const pct = Math.min(94, Math.round(100 * (1 - Math.exp(-ms / 9000))));
  const lines = useMemo(() => clauseLines(text), [text]);
  const marked = Math.min(lines.length, Math.floor(ms / 1500));
  return (
    <div className="report-sheet">
      <header className="border-b-2 border-ink-900 pb-8">
        <p className="t-small flex items-center gap-3 font-semibold text-ink-900"><span className="inline-block h-3 w-3 animate-pulse bg-signal" aria-hidden="true" />{workflowLabel} · en curso</p>
        <div className="mt-4 grid gap-6 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)] lg:items-end">
          <div className="min-w-0">
            <h1 className="t-h1 text-ink-900">{documentName || 'Documento'}</h1>
            <p className="t-small mt-4"><span className="text-muted">Desde el lado de </span><span className="font-semibold text-ink-900">{seat}</span></p>
          </div>
          <div className="lg:text-right">
            <button onClick={onCancel} className="text-link t-body">Cancelar</button>
          </div>
        </div>
        <div className="mt-8">
          <div className="flex items-baseline justify-between gap-4">
            <p className="t-body font-semibold text-ink-900" aria-live="polite">{STAGES[stage]}…</p>
            <p className="t-small shrink-0 tabular-nums text-muted">{seconds} s · suele tardar de 5 a 30 s</p>
          </div>
          <div className="mt-3 h-1.5 w-full bg-rule" role="progressbar" aria-label="Avance de la revisión" aria-valuemin={0} aria-valuemax={100} aria-valuenow={pct}>
            <div className="h-full bg-signal transition-[width] duration-200 ease-linear" style={{ width: `${pct}%` }} />
          </div>
          <ol className="mt-4 hidden gap-6 sm:flex" aria-hidden="true">
            {STAGES.map((s, i) => (
              <li key={s} className={`t-micro flex items-center gap-2 ${i <= stage ? 'text-ink-900' : 'text-muted'}`}>
                <span className={`h-2 w-2 ${i < stage ? 'bg-mint' : i === stage ? 'bg-signal' : 'border border-line'}`} />{s}
              </li>
            ))}
          </ol>
        </div>
      </header>

      <div className="grid gap-8 pt-10 lg:grid-cols-[264px_minmax(0,1fr)] lg:gap-10">
        <div className="hidden flex-col gap-3 lg:flex" aria-hidden="true">
          <p className="t-h3 text-ink-900">Puntos</p>
          {[0, 1, 2, 3, 4].map(i => <span key={i} className="skel h-9" style={{ animationDelay: `${i * 120}ms` }} />)}
        </div>
        <div className="grid min-w-0 gap-4 md:grid-cols-[minmax(0,.95fr)_minmax(0,1.05fr)]">
          <div className="relative overflow-hidden border border-line bg-paper px-5 pb-5 pt-4">
            <p className="t-micro mb-3 font-semibold uppercase tracking-[.06em] text-muted">En el contrato</p>
            <ul className="flex flex-col gap-1.5">
              {(lines.length ? lines : ['', '', '', '', '']).map((l, i) => (
                <li key={i} className={`read-line t-micro px-2 py-1.5 leading-snug text-body ${i < marked ? (i % 3 === 1 ? 'bg-[#CDEBD7] text-ink-900' : 'bg-[#F8D3C3] text-ink-900') : ''}`}>
                  {l || <span className="block h-3 bg-rule" />}
                </li>
              ))}
            </ul>
            <span className="read-scan pointer-events-none absolute inset-x-0 top-10 h-[2px] bg-signal" style={{ ['--scan' as any]: `${Math.max(120, lines.length * 42)}px` }} aria-hidden="true" />
          </div>
          <div className="flex flex-col gap-3" aria-hidden="true">
            {[0, 1, 2].map(i => (
              <div key={i} className="border border-line bg-white p-5">
                <span className="skel block h-3 w-24" style={{ animationDelay: `${i * 160}ms` }} />
                <span className="skel mt-4 block h-5 w-11/12" style={{ animationDelay: `${i * 160 + 80}ms` }} />
                <span className="skel mt-2 block h-5 w-3/4" style={{ animationDelay: `${i * 160 + 120}ms` }} />
                <span className="skel mt-5 block h-10 w-full" style={{ animationDelay: `${i * 160 + 160}ms` }} />
              </div>
            ))}
            <p className="t-small text-muted">{brandName} escribe cada punto con la cláusula, la regla y una propuesta. Tu abogado decide después.</p>
          </div>
        </div>
      </div>
    </div>
  );
}
