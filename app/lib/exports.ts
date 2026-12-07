// Export builders for a review (spec 03 §Export). All run in the browser and never send anything.
import { del, docx, esc, ins, para, run } from './docx';
import { Finding, OUTCOME_LABEL, OUTCOME_ORDER, RECOMMENDATION_LABEL, SNAPSHOT_LABELS, insertText, paragraphs, recommend } from './review';
import type { ReviewRecord } from './store';

export const applied = (f: Finding) => f.status === 'aplicado' || f.status === 'editado';

export function liveRecommendation(r: ReviewRecord) {
  return recommend(r.findings, { hasPlaybook: !!r.playbook, sideConfirmed: true, neutral: r.side.mode === 'neutral', counterparty: r.counterparty });
}

const isoNow = () => new Date().toISOString().replace(/\.\d+Z$/, 'Z');

/** The contract with every applied change as a tracked change authored by the reviewer. */
export function redlineDocx(r: ReviewRecord, author: string): { blob: Blob; changes: number } {
  const paras = paragraphs(r.text);
  const date = isoNow();
  let changes = 0;
  const body = paras.map((text, p) => {
    const edits = r.findings
      .filter(f => applied(f) && f.redline && f.redline_anchor && f.redline_anchor.p === p)
      .map(f => ({ ...f.redline_anchor!, insert: insertText(f) }))
      .sort((a, b) => a.start - b.start)
      .filter((e, i, all) => i === 0 || e.start >= all[i - 1].end);
    let cursor = 0;
    let xml = '';
    for (const e of edits) {
      xml += run(text.slice(cursor, e.start)) + del(text.slice(e.start, e.end), author, date) + ins(e.insert, author, date);
      cursor = e.end;
      changes++;
    }
    xml += run(text.slice(cursor));
    return para(xml);
  });
  const added = r.findings.filter(f => applied(f) && f.outcome === 'falta' && (f.edited_insert || f.suggested_clause_es));
  for (const f of added) {
    body.push(para(ins(f.edited_insert || f.suggested_clause_es || '', author, date)));
    changes++;
  }
  return { blob: docx(body.join('')), changes };
}

function groups(r: ReviewRecord) {
  return OUTCOME_ORDER.map(o => ({ outcome: o, items: r.findings.filter(f => f.outcome === o) })).filter(g => g.items.length);
}

const STATUS: Record<string, string> = { pendiente: 'Pendiente', aplicado: 'Cambio aplicado', editado: 'Cambio editado y aplicado', descartado: 'Descartado' };

export function memoDocx(r: ReviewRecord, company: string, author: string): Blob {
  const rec = liveRecommendation(r);
  const out: string[] = [];
  out.push(para(run('Memo de hallazgos', { b: true, size: 36 })));
  out.push(para(run(`${r.title} · ${company}`, { color: '596B66' })));
  out.push(para(run(`${RECOMMENDATION_LABEL[rec.recommendation]}. `, { b: true }) + run(rec.reason)));
  if (r.snapshot) for (const [k, label] of SNAPSHOT_LABELS) { const f = r.snapshot[k]; if (f) out.push(para(run(`${label}: `, { b: true }) + run(f.value + (f.clause_ref ? ` (${f.clause_ref})` : '')), { spacing: 60 })); }
  for (const g of groups(r)) {
    out.push(para(run(`${OUTCOME_LABEL[g.outcome]} (${g.items.length})`, { b: true, size: 28 })));
    for (const f of g.items) {
      out.push(para(run(`${f.clause_ref ? `Cláusula ${f.clause_ref}. ` : ''}${f.title_es}`, { b: true }), { spacing: 60 }));
      if (f.quote) out.push(para(run(`«${f.quote}»`, { color: '34463F' }), { spacing: 60 }));
      if (f.why_es) out.push(para(run(f.why_es), { spacing: 60 }));
      if (insertText(f) || f.suggested_clause_es) out.push(para(run('Propuesta: ', { b: true }) + run(insertText(f) || f.suggested_clause_es || ''), { spacing: 60 }));
      out.push(para(run(`Regla: ${f.rule_title}. Estado: ${STATUS[f.status]}.`, { color: '596B66' })));
    }
  }
  out.push(para(run(`Preparado por ${author} con HAUS. Las decisiones son del equipo legal.`, { color: '596B66' })));
  return docx(out.join(''));
}

export function memoHtml(r: ReviewRecord, company: string, author: string, colors: { brand: string; strong: string }): string {
  const rec = liveRecommendation(r);
  const snap = r.snapshot ? SNAPSHOT_LABELS.filter(([k]) => r.snapshot![k]).map(([k, l]) => `<tr><td>${l}</td><td>${esc(r.snapshot![k]!.value)}</td></tr>`).join('') : '';
  const body = groups(r).map(g => `<h2>${OUTCOME_LABEL[g.outcome]} <small>${g.items.length}</small></h2>` + g.items.map(f => `
    <div class="f"><h3>${f.clause_ref ? `Cláusula ${esc(f.clause_ref)}. ` : ''}${esc(f.title_es)}</h3>
    ${f.quote ? `<blockquote>«${esc(f.quote)}»</blockquote>` : ''}<p>${esc(f.why_es)}</p>
    ${insertText(f) || f.suggested_clause_es ? `<p><b>Propuesta:</b> ${esc(insertText(f) || f.suggested_clause_es || '')}</p>` : ''}
    <p class="m">Regla: ${esc(f.rule_title)} · ${STATUS[f.status]}</p></div>`).join('')).join('');
  return `<!doctype html><html lang="es"><head><meta charset="utf-8"><title>Memo · ${esc(r.title)}</title><style>
  body{font-family:"Instrument Sans",Arial,sans-serif;color:#13201D;max-width:720px;margin:40px auto;padding:0 24px;line-height:1.5}
  header{border-bottom:3px solid ${colors.brand};padding-bottom:12px;margin-bottom:20px}header p{color:#596B66;margin:4px 0 0}
  h1{font-size:28px;margin:0}h2{font-size:18px;margin:28px 0 8px}h2 small{color:#596B66;font-weight:500}h3{font-size:15px;margin:0 0 6px}
  .rec{background:#F5F7F6;border-radius:14px;padding:12px 16px}.f{border-top:1px solid #E5EBE9;padding:12px 0}
  blockquote{margin:6px 0;padding:8px 12px;background:#F5F7F6;border-radius:10px;font-size:14px}.m{color:#596B66;font-size:13px}
  table{border-collapse:collapse;font-size:14px;margin-top:12px}td{padding:4px 16px 4px 0;vertical-align:top}td:first-child{color:#596B66}
  footer{margin-top:32px;color:#596B66;font-size:13px}</style></head><body>
  <header><h1>Memo de hallazgos</h1><p>${esc(r.title)} · ${esc(company)}</p></header>
  <div class="rec"><b>${RECOMMENDATION_LABEL[rec.recommendation]}.</b> ${esc(rec.reason)}</div><table>${snap}</table>${body}
  <footer>Preparado por ${esc(author)} con HAUS. Las decisiones son del equipo legal.</footer>
  <script>window.onload=function(){setTimeout(function(){window.print()},300)}</script></body></html>`;
}

export function counterpartyEmail(r: ReviewRecord, author: string, company: string): string {
  const items = r.findings.filter(f => applied(f) && (f.note_counterparty_es || f.outcome === 'falta'));
  const greet = 'Buen día,';
  if (!items.length) return `${greet}\n\nRevisamos el contrato y no tenemos cambios que proponer por ahora.\n\nSaludos,\n${author}\n${company}`;
  const lines = items.map((f, i) => `${i + 1}. ${f.clause_ref ? `Cláusula ${f.clause_ref}: ` : ''}${f.note_counterparty_es || `Proponemos agregar una cláusula sobre ${f.rule_title.toLowerCase()}.`}`);
  return `${greet}\n\nAdjuntamos el contrato con ${items.length === 1 ? 'un cambio marcado' : `${items.length} cambios marcados`}. En resumen:\n\n${lines.join('\n')}\n\nQuedamos atentos a sus comentarios.\n\nSaludos,\n${author}\n${company}`;
}
