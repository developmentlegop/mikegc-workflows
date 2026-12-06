'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { Button, Working } from './ui';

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

// ---------- pieces ----------

const LEVEL_PILL: Record<string, string> = { alto: 'pill-high', alta: 'pill-high', critico: 'pill-high', medio: 'pill-mid', media: 'pill-mid', bajo: 'pill-neutral', baja: 'pill-neutral' };
const PROPOSAL_PILL: Record<Decision, string> = { Aceptar: 'pill-ok', Negociar: 'pill-risk', 'No firmar así': 'bg-ink-900 text-linen' };

function LevelPill({ level }: { level: string }) {
  const cls = LEVEL_PILL[norm(level)] || 'pill-neutral';
  return <span className={`pill ${cls}`}>{level ? `Riesgo ${level.toLowerCase()}` : 'Sin nivel'}</span>;
}

function Md({ children }: { children: string }) {
  return (
    <ReactMarkdown
      remarkPlugins={[remarkGfm]}
      components={{
        table: ({ children }) => <div className="report-table not-prose"><table>{children}</table></div>,
        strong: ({ children }) => {
          const t = String(Array.isArray(children) ? children.join('') : children ?? '').trim();
          const cls = LEVEL_PILL[norm(t)];
          return cls ? <span className={`pill ${cls}`}>{t}</span> : <strong>{children}</strong>;
        },
      }}
    >
      {children}
    </ReactMarkdown>
  );
}

function FindingItem({ f, n, decision, onDecide }: { f: Finding; n: number; decision?: Decision; onDecide: (d: Decision | undefined) => void }) {
  return (
    <li className="finding grid grid-cols-[3.25rem_minmax(0,1fr)] gap-x-4 border-t border-line py-5 first:border-t-0 sm:grid-cols-[4.5rem_minmax(0,1fr)]">
      <div className="flex flex-col gap-1 pt-0.5">
        <span className="clause font-semibold text-ink-900" title="Cláusula">{f.clause.length > 9 ? f.clause.slice(0, 9) + '…' : f.clause}</span>
        <span className="text-[.7rem] tabular-nums text-muted">#{n}</span>
      </div>
      <div className="min-w-0">
        <p className="font-semibold leading-snug text-ink-900">{f.finding}</p>
        {f.rule && (
          <p className="mt-1.5 text-[.92rem] leading-relaxed text-body"><span className="font-semibold text-ink-900">Regla. </span>{f.rule}</p>
        )}
        {f.affects && <p className="mt-1 text-[.92rem] text-body"><span className="font-semibold text-ink-900">Afecta a. </span>{f.affects}</p>}
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <LevelPill level={f.level} />
          {f.proposal && <span className={`pill ${PROPOSAL_PILL[f.proposal]}`}>Propuesta: {f.proposal}</span>}
          {f.clause.length > 9 && <span className="text-[.8rem] text-muted">{f.clause}</span>}
        </div>
        <div className="no-print mt-4 flex flex-wrap items-center gap-x-3 gap-y-2 border-t border-dashed border-rule pt-3">
          <span className="text-[.8rem] font-semibold text-muted">Tu abogado decide</span>
          <div role="radiogroup" aria-label={`Decisión sobre el hallazgo ${n}`} className="inline-flex flex-wrap overflow-hidden rounded-full border-[1.5px] border-ink-900">
            {DECISIONS.map(d => (
              <button key={d} type="button" role="radio" aria-checked={decision === d} onClick={() => onDecide(decision === d ? undefined : d)}
                className={`min-h-[34px] px-3.5 text-[.82rem] font-semibold transition-colors first:pl-4 last:pr-4 ${decision === d ? 'bg-ink-900 text-linen' : 'text-ink-900 hover:bg-paper'} [&+&]:border-l [&+&]:border-ink-900`}>
                {d}
              </button>
            ))}
          </div>
        </div>
        {decision && <p className="hidden print:block mt-2 text-sm"><strong>Decisión del abogado:</strong> {decision}</p>}
      </div>
    </li>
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
}

const BAND: Record<string, string> = { revision: 'bg-clay', obligaciones: 'bg-mint', riesgos: 'bg-sky' };

function today() {
  return new Date().toLocaleDateString('es-GT', { day: 'numeric', month: 'short', year: 'numeric' }).replace('.', '');
}

export function AnalysisReport({ result, meta }: { result: string; meta: ReportMeta }) {
  const [copied, setCopied] = useState(false);
  const [decisions, setDecisions] = useState<Record<string, Decision>>({});
  const sheetRef = useRef<HTMLDivElement>(null);
  const report = useMemo(() => parseReport(result), [result]);
  useEffect(() => setDecisions({}), [result]);

  // Label every cell with its column header so the remaining tables stack as cards on narrow screens.
  useEffect(() => {
    sheetRef.current?.querySelectorAll('.report table').forEach(table => {
      const heads = Array.from(table.querySelectorAll('thead th')).map(th => th.textContent?.trim() || '');
      table.querySelectorAll('tbody tr').forEach(tr => tr.querySelectorAll('td').forEach((td, i) => {
        td.setAttribute('data-label', heads[i] || '');
        if (/cl[aá]usula/i.test(heads[i] || '')) td.classList.add('clause');
      }));
    });
  }, [result]);

  const all = report.sections.flatMap((s, si) => (s.findings || []).map((f, fi) => ({ key: `${si}-${fi}`, f })));
  const counts = DECISIONS.map(d => ({ d, n: all.filter(x => x.f.proposal === d).length }));
  const decided = all.filter(x => decisions[x.key]).length;
  const high = all.filter(x => LEVEL_PILL[norm(x.f.level)] === 'pill-high').length;

  const decisionsMd = all.length
    ? '\n\n## Decisiones del abogado\n\n| # | Cláusula | Hallazgo | Propuesta | Decisión |\n|---|---|---|---|---|\n' +
      all.map((x, i) => `| ${i + 1} | ${x.f.clause} | ${x.f.finding.replace(/\|/g, '/')} | ${x.f.proposal || '—'} | ${decisions[x.key] || 'Pendiente'} |`).join('\n')
    : '';
  const header = `# ${meta.workflowName}: ${meta.documentName}\n\n- Leído como: ${meta.seat}\n- Preparado por: ${meta.brandName}${meta.preparedFor ? ` para ${meta.preparedFor}` : ''}\n- Fecha: ${new Date().toLocaleDateString('es-GT')}\n\n`;
  const full = header + result + decisionsMd + `\n\n---\n${meta.brandName} prepara el primer análisis; la decisión final es de tu abogado.\n`;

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
  /** A Word document built from the rendered sheet: findings become a table that includes the lawyer's decisions. */
  const downloadWord = () => {
    const node = sheetRef.current?.cloneNode(true) as HTMLElement | undefined;
    if (!node) return;
    node.querySelectorAll('.no-print').forEach(n => n.remove());
    node.querySelectorAll('ol.findings').forEach(ol => {
      const keys = (ol.getAttribute('data-keys') || '').split(',');
      const rows = keys.map(k => all.find(x => x.key === k)).filter(Boolean).map((x, i) =>
        `<tr><td>${x!.f.clause}</td><td><b>${x!.f.finding}</b>${x!.f.rule ? `<br/><i>Regla:</i> ${x!.f.rule}` : ''}</td><td>${x!.f.level}</td><td>${x!.f.proposal || '—'}</td><td>${decisions[x!.key] || 'Pendiente'}</td></tr>`).join('');
      const t = document.createElement('table');
      t.innerHTML = `<thead><tr><th>Cláusula</th><th>Hallazgo y regla</th><th>Nivel</th><th>Propuesta</th><th>Decisión del abogado</th></tr></thead><tbody>${rows}</tbody>`;
      ol.replaceWith(t);
    });
    const html = `<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word"><head><meta charset="utf-8"><title>${meta.documentName}</title>
<style>body{font-family:'Helvetica Neue',Arial,sans-serif;font-size:10.5pt;color:#2A1A14}h1{font-size:18pt}h2{font-size:13pt;border-top:2px solid #2A1A14;padding-top:6pt;margin-top:18pt}table{border-collapse:collapse;width:100%}th,td{border:1px solid #CDBFAE;padding:5pt;vertical-align:top;text-align:left}th{background:#F6F2EA;font-size:9pt}</style></head><body>${node.innerHTML}</body></html>`;
    save(new Blob(['\ufeff', html], { type: 'application/msword' }), `revision-${slug}-${new Date().toISOString().slice(0, 10)}.doc`);
  };
  const downloadMd = () => save(new Blob([full], { type: 'text/markdown;charset=utf-8' }), `revision-${slug}-${new Date().toISOString().slice(0, 10)}.md`);

  const label = meta.workflowId === 'obligaciones' ? 'Obligaciones y plazos' : meta.workflowId === 'riesgos' ? 'Evaluación de riesgos' : 'Revisión de contrato';
  return (
    <article className={`report-sheet ${BAND[meta.workflowId || 'revision'] || 'bg-clay'} px-3 pb-3 pt-4 sm:px-6 sm:pb-6 sm:pt-5`}>
      <p className="flex justify-between gap-3 px-2 pb-3 text-sm font-semibold text-ink-900 sm:px-0 sm:pb-4"><span>{label}</span><span>{today()}</span></p>
      <div ref={sheetRef} className="bg-white">
        <header className="border-b border-line px-5 pb-6 pt-7 sm:px-10 sm:pt-9">
          <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
            <div className="min-w-0">
              <h1 className="text-[1.75rem] font-semibold leading-[1.1] tracking-tightish text-ink-900 sm:text-[2.1rem]">{meta.documentName}</h1>
              <p className="mt-2 text-[.95rem] text-muted">{meta.docTypeLabel ? `${meta.docTypeLabel}. ` : ''}Revisado desde el lado de quien firma.</p>
              <dl className="mt-5 grid gap-x-8 gap-y-2 text-[.92rem] sm:grid-cols-[auto_1fr]">
                <dt className="text-muted">Leído como</dt><dd className="font-semibold text-ink-900">{meta.seat}</dd>
                {meta.preparedFor && <><dt className="text-muted">Para</dt><dd className="font-semibold text-ink-900">{meta.preparedFor}</dd></>}
                <dt className="text-muted">Estilo</dt><dd className="text-ink-900">{meta.style.join(' · ')}</dd>
              </dl>
            </div>
            <div className="no-print flex shrink-0 flex-wrap gap-2">
              <Button variant="outline" size="sm" onClick={copy} aria-live="polite">{copied ? 'Copiado' : 'Copiar'}</Button>
              <Button variant="outline" size="sm" onClick={downloadWord}>Descargar Word</Button>
              <Button variant="outline" size="sm" onClick={downloadMd} aria-label="Descargar en Markdown">.md</Button>
              <Button variant="outline" size="sm" onClick={() => window.print()}>Imprimir</Button>
            </div>
          </div>
          {all.length > 0 && (
            <div className="mt-7 grid grid-cols-2 border-y border-line sm:grid-cols-4">
              {[
                { n: all.length, l: all.length === 1 ? 'hallazgo' : 'hallazgos' },
                { n: high, l: 'de riesgo alto' },
                ...counts.filter(c => c.d !== 'Aceptar').map(c => ({ n: c.n, l: c.d === 'Negociar' ? 'para negociar' : 'no firmar así' })),
              ].slice(0, 4).map((c, i) => (
                <div key={c.l} className={`px-0 py-4 sm:px-5 ${i % 2 ? 'pl-4' : ''} ${i > 0 ? 'sm:border-l sm:border-line' : 'sm:pl-0'} ${i > 1 ? 'border-t border-line sm:border-t-0' : ''}`}>
                  <span className="block text-[1.9rem] font-semibold leading-none tabular-nums text-ink-900">{c.n}</span>
                  <span className="mt-1 block text-[.85rem] text-muted">{c.l}</span>
                </div>
              ))}
            </div>
          )}
        </header>

        <div className="report px-5 py-8 sm:px-10 sm:py-10">
          {report.intro && <Md>{report.intro}</Md>}
          {report.sections.map((s, si) => (
            <section key={si}>
              <h2>{s.title}</h2>
              {s.findings ? (
                <>
                  {s.before && <Md>{s.before}</Md>}
                  <ol className="findings !my-0 !flex-none !gap-0 !pl-0" data-keys={s.findings.map((_, fi) => `${si}-${fi}`).join(',')}>
                    {s.findings.map((f, fi) => {
                      const key = `${si}-${fi}`;
                      return <FindingItem key={key} f={f} n={all.findIndex(x => x.key === key) + 1} decision={decisions[key]}
                        onDecide={d => setDecisions(prev => { const next = { ...prev }; if (d) next[key] = d; else delete next[key]; return next; })} />;
                    })}
                  </ol>
                  {s.after && <Md>{s.after}</Md>}
                </>
              ) : <Md>{s.body}</Md>}
            </section>
          ))}
        </div>

        <footer className="flex flex-col gap-3 border-t border-line px-5 py-5 text-[.85rem] text-muted sm:flex-row sm:items-center sm:justify-between sm:px-10">
          <span>{meta.brandName} prepara el primer análisis; la decisión final es de tu abogado. No sustituye su opinión sobre tu caso.</span>
          <span className="no-print shrink-0 tabular-nums">
            {all.length > 0 && <>Decididos {decided} de {all.length}</>}
            {all.length > 0 && meta.seconds ? ' · ' : ''}
            {meta.seconds ? `Listo en ${meta.seconds} s` : ''}
          </span>
        </footer>
      </div>
    </article>
  );
}

// ---------- the reading screen ----------

const STAGES = ['Leyendo el documento', 'Ubicando las cláusulas', 'Midiendo cada una desde tu posición', 'Escribiendo la revisión'];

/** Up to seven of the document's own clause openings, to show what is being read. */
function clauseLines(text: string): string[] {
  const lines = text.split(/\n+/).map(l => l.trim()).filter(l => l.length > 25);
  const clauses = lines.filter(l => /^(PRIMER|SEGUND|TERCER|CUART|QUINT|SEXT|S[ÉE]PTIM|OCTAV|NOVEN|D[ÉE]CIM|CL[ÁA]USULA|\d+[.)-])/i.test(l));
  const pick = (clauses.length >= 3 ? clauses : lines).slice(0, 7);
  return pick.map(l => (l.length > 150 ? l.slice(0, 147).replace(/\s+\S*$/, '') + '…' : l));
}

export function AnalysisLoading({ seat, onCancel, text = '', documentName = '', brandName = 'HAUS' }: { seat: string; onCancel: () => void; text?: string; documentName?: string; brandName?: string }) {
  const [seconds, setSeconds] = useState(0);
  useEffect(() => { const t = setInterval(() => setSeconds(s => s + 1), 1000); return () => clearInterval(t); }, []);
  const stage = seconds < 2 ? 0 : seconds < 5 ? 1 : seconds < 10 ? 2 : 3;
  const lines = useMemo(() => clauseLines(text), [text]);
  const marked = Math.min(lines.length, Math.floor(seconds / 1.6));
  const tint = (i: number) => (i % 3 === 1 ? 'bg-[#CDEBD7]' : 'bg-[#F8D3C3]');
  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] lg:items-start" role="status" aria-live="polite">
      <div className="bg-night p-5 text-linen sm:p-6">
        <div className="flex items-center justify-between gap-4 text-[.875rem]">
          <span>{stage < 3 ? `${brandName} está leyendo el contrato como ${seat}.` : 'La revisión está casi lista para tu abogado.'}</span>
          <span className="h-2.5 w-2.5 shrink-0 animate-pulse rounded-full bg-mint" aria-hidden="true" />
        </div>
        <div className="relative mt-5 max-w-[420px] overflow-hidden bg-paper px-4 pb-4 pt-4 text-ink-900">
          <p className="mb-3 text-[.9rem] font-semibold">{documentName || 'Documento'}</p>
          <ul className="flex flex-col gap-1.5">
            {(lines.length ? lines : ['', '', '', '', '']).map((l, i) => (
              <li key={i} className={`read-line px-2 py-1.5 text-[.78rem] leading-snug ${i < marked ? tint(i) : ''}`}>
                {l || <span className="block h-3 bg-rule" />}
              </li>
            ))}
          </ul>
          <span className="read-scan pointer-events-none absolute inset-x-0 top-10 h-[2px] bg-signal" style={{ ['--scan' as any]: `${Math.max(120, lines.length * 46)}px` }} aria-hidden="true" />
        </div>
      </div>
      <div className="panel p-6 sm:p-8">
        <p className="eyebrow">Revisando</p>
        <h2 className="mt-1 text-[1.6rem] font-semibold leading-tight text-ink-900">Leyendo el documento como {seat}</h2>
        <p className="mt-2 text-[.95rem] text-muted">Suele tomar entre 5 y 30 segundos.</p>
        <ol className="mt-7 flex flex-col">
          {STAGES.map((s, i) => (
            <li key={s} className="flex items-center gap-3 border-t border-rule py-3 text-[.95rem] last:border-b">
              <span className={`flex h-6 w-6 shrink-0 items-center justify-center text-[.8rem] font-semibold tabular-nums ${i < stage ? 'bg-mint text-ink-900' : i === stage ? 'bg-ink-900 text-linen' : 'border border-line text-muted'}`}>
                {i < stage ? <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true"><path d="M2 6.5l2.5 2.5L10 3.5" fill="none" stroke="currentColor" strokeWidth="2" /></svg> : i + 1}
              </span>
              <span className={i <= stage ? 'text-ink-900' : 'text-muted'}>{s}</span>
              {i === stage && <Working className="ml-auto text-signal" />}
            </li>
          ))}
        </ol>
        <div className="mt-7 flex items-center justify-between text-[.95rem]">
          <span className="tabular-nums text-muted">{seconds} s</span>
          <button onClick={onCancel} className="text-link">Cancelar</button>
        </div>
      </div>
    </div>
  );
}
