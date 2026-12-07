'use client';

import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { Fragment, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ChevronDown, ChevronRight, Download } from 'lucide-react';
import { AppShell } from '../../components/shell';
import { useCompany } from '../../components/use-company';
import { ExportDialog } from '../../components/export-dialog';
import { RISKS } from '../../../lib/company';
import { getDocType } from '../../../lib/doc-types';
import { DISMISS_REASONS, Finding, OUTCOME_LABEL, OUTCOME_ORDER, Outcome, RECOMMENDATION_CLASS, RECOMMENDATION_LABEL, insertText, paragraphs } from '../../../lib/review';
import { ReviewRecord, getReview, saveDraft, saveReview, sideLabel } from '../../../lib/store';
import { liveRecommendation } from '../../../lib/exports';

const O_CLASS: Record<Outcome, string> = { rechazar: 'o-rechazar', negociar: 'o-negociar', falta: 'o-falta', aceptar: 'o-aceptar' };
const POSITION: Record<string, string> = { preferido: 'Cumple la posición preferida', alternativa: 'Queda en la alternativa', inaceptable: 'Cae en lo inaceptable', sin_regla: 'Fuera del playbook' };
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
const ref = (r: string) => (r ? (/^\d/.test(r) ? `Cláusula ${r}` : cap(r === r.toUpperCase() ? r.toLowerCase() : r)) : '');

export default function Resultado() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const company = useCompany();
  const [rec, setRec] = useState<ReviewRecord | null>(null);
  const [loaded, setLoaded] = useState(false);
  const [sel, setSel] = useState<string | null>(null);
  const [showChanges, setShowChanges] = useState(true);
  const [showAccepted, setShowAccepted] = useState(false);
  const [mode, setMode] = useState<'ver' | 'editar' | 'descartar'>('ver');
  const [editText, setEditText] = useState('');
  const [reason, setReason] = useState<string>('regla_no_aplica');
  const [reasonNote, setReasonNote] = useState('');
  const [toast, setToast] = useState<{ text: string; undo: ReviewRecord } | null>(null);
  const [exporting, setExporting] = useState(false);
  const [docOpen, setDocOpen] = useState(false);
  const toastTimer = useRef<any>(null);
  const docRef = useRef<HTMLDivElement>(null);

  useEffect(() => { setRec(getReview(id)); setLoaded(true); }, [id]);

  const paras = useMemo(() => (rec ? paragraphs(rec.text) : []), [rec]);
  const number = useMemo(() => Object.fromEntries((rec?.findings || []).map((f, i) => [f.id, i + 1])), [rec]);
  const groups = useMemo(() => OUTCOME_ORDER.map(o => ({ o, items: (rec?.findings || []).filter(f => f.outcome === o) })).filter(g => g.items.length), [rec]);
  const visible = useMemo(() => groups.flatMap(g => (g.o === 'aceptar' && !showAccepted ? [] : g.items)), [groups, showAccepted]);
  const live = rec ? liveRecommendation(rec) : null;
  const current = rec?.findings.find(f => f.id === sel) || null;

  const update = useCallback((fid: string, patch: Partial<Finding>, text: string) => {
    setRec(prev => {
      if (!prev) return prev;
      const next = { ...prev, findings: prev.findings.map(f => (f.id === fid ? { ...f, ...patch } : f)) };
      saveReview(next);
      clearTimeout(toastTimer.current);
      setToast({ text, undo: prev });
      toastTimer.current = setTimeout(() => setToast(null), 10000);
      return next;
    });
    setMode('ver');
  }, []);


  const select = useCallback((fid: string | null, scrollDoc = true) => {
    setSel(fid);
    setMode('ver');
    if (!fid) return;
    const f = rec?.findings.find(x => x.id === fid);
    if (f?.outcome === 'aceptar') setShowAccepted(true);
    requestAnimationFrame(() => {
      document.getElementById(`hallazgo-${fid}`)?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
      if (scrollDoc) docRef.current?.querySelector(`[data-f="${fid}"]`)?.scrollIntoView({ block: 'center', behavior: 'smooth' });
    });
  }, [rec]);

  const apply = useCallback((f: Finding) => {
    if (f.outcome === 'aceptar') return;
    if (f.outcome !== 'falta' && !f.redline) return;
    update(f.id, { status: 'aplicado', edited_insert: f.edited_insert }, f.outcome === 'falta' ? 'Cláusula agregada' : 'Cambio aplicado');
  }, [update]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement;
      if (exporting || e.metaKey || e.ctrlKey || e.altKey || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName)) return;
      const k = e.key.toLowerCase();
      const i = visible.findIndex(f => f.id === sel);
      if (k === 'j' || k === 'k') {
        e.preventDefault();
        const n = visible[k === 'j' ? Math.min(visible.length - 1, i + 1) : Math.max(0, i < 0 ? 0 : i - 1)];
        if (n) select(n.id);
      } else if (current && k === 'a') { e.preventDefault(); apply(current); }
      else if (current && k === 'e' && current.outcome !== 'aceptar') { e.preventDefault(); setEditText(insertText(current) || current.suggested_clause_es || ''); setMode('editar'); }
      else if (current && k === 'd' && current.outcome !== 'aceptar') { e.preventDefault(); setMode('descartar'); }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [visible, sel, current, select, apply, exporting]);

  if (loaded && !rec) {
    return (
      <AppShell crumbs={<><Link href="/revisiones">Revisiones</Link><span aria-hidden>/</span><span aria-current="page">No encontrada</span></>}>
        <div className="panel" style={{ padding: 24, display: 'flex', flexDirection: 'column', gap: 14, alignItems: 'flex-start' }}>
          <p className="t-body">Esta revisión no está en este navegador. Las revisiones de la demo se guardan en el navegador donde se hicieron.</p>
          <Link href="/revisiones" className="btn btn-primary">Ir a Revisiones</Link>
        </div>
      </AppShell>
    );
  }
  if (!rec || !live) return <AppShell crumbs={<span>Revisiones</span>}><p className="t-body">Cargando la revisión</p></AppShell>;

  const docType = getDocType(rec.docTypeId);
  const s = rec.snapshot;
  const ourName = rec.side.mode === 'neutral' ? '' : rec.side.entityName || company.legalName;
  const cp = rec.counterparty || 'la otra parte';
  const partiesLine = rec.parties.length ? rec.parties.slice(0, 3).map(p => p.name.replace(/,?\s*(sociedad an[oó]nima)$/i, ', S.A.')).join(', ') : '';
  const facts: [string, string][] = ([
    ['Partes', partiesLine],
    ['Valor', s?.value?.value || ''],
    ['Inicio y plazo', [s?.start?.value, s?.term?.value].filter(Boolean).join(', ')],
    ['Renovación', s?.renewal?.value || ''],
    ['Ley y foro', [s?.law?.value, s?.forum?.value].filter(Boolean).join('. ')],
  ] as [string, string][]).filter(([, v]) => v);
  const date = new Date(rec.createdAt).toLocaleDateString('es-GT', { day: 'numeric', month: 'long' });
  const decided = rec.findings.filter(f => f.outcome !== 'aceptar' && f.status !== 'pendiente').length;
  const toDecide = rec.findings.filter(f => f.outcome !== 'aceptar').length;
  const accepted = rec.findings.filter(f => f.outcome === 'aceptar').length;

  function changeSide() {
    saveDraft({ fileName: rec!.fileName, text: rec!.text, source: 'archivo', detection: { docTypeId: rec!.docTypeId, confidence: 'alta', isLegalDocument: true, title: rec!.title, parties: rec!.parties, snapshot: rec!.snapshot || undefined, source: 'model' }, createdAt: Date.now() });
    router.push('/revisiones/nueva');
  }

  // Contract text with highlights. Overlapping quotes keep the first one.
  function renderPara(text: string, p: number) {
    const marks = rec!.findings
      .filter(f => f.anchor && f.anchor.p === p)
      .sort((a, b) => a.anchor!.start - b.anchor!.start)
      .filter((f, i, all) => i === 0 || f.anchor!.start >= all[i - 1].anchor!.end);
    if (!marks.length) return text;
    const out: React.ReactNode[] = [];
    let cursor = 0;
    for (const f of marks) {
      const a = f.anchor!;
      out.push(text.slice(cursor, a.start));
      const dismissed = f.status === 'descartado';
      const showRedline = showChanges && !dismissed && f.redline && f.redline_anchor && f.redline_anchor.start >= a.start && f.redline_anchor.end <= a.end;
      const inner = showRedline
        ? <>{text.slice(a.start, f.redline_anchor!.start)}<del>{text.slice(f.redline_anchor!.start, f.redline_anchor!.end)}</del> <ins>{insertText(f)}</ins>{text.slice(f.redline_anchor!.end, a.end)}</>
        : text.slice(a.start, a.end);
      out.push(
        <mark key={f.id} data-f={f.id} className={`${dismissed ? '' : `hl-${f.outcome}`}${sel === f.id ? ' sel' : ''}`} onClick={() => select(f.id, false)}>
          {inner}<span className={`marker ${O_CLASS[f.outcome]}`} aria-hidden>{number[f.id]}</span>
        </mark>,
      );
      cursor = a.end;
    }
    out.push(text.slice(cursor));
    return out;
  }

  const head = (
    <>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        <h1 className="t-display" style={{ fontSize: 'clamp(28px, 3vw, 40px)' }}>{rec.title}</h1>
        <p style={{ display: 'flex', flexWrap: 'wrap', gap: '8px 12px', alignItems: 'center' }}>
          <span className={`tag tag-lg ${RECOMMENDATION_CLASS[live.recommendation]}`}>{RECOMMENDATION_LABEL[live.recommendation]}</span>
          <span className="t-body" style={{ color: 'var(--ink)' }}>{live.reason}</span>
        </p>
      </div>
      {facts.length > 0 && (
        <dl style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: '12px 24px', margin: 0, paddingBottom: 16, borderBottom: '1px solid var(--line-soft)' }}>
          {facts.map(([k, v]) => <div key={k}><dt className="t-small">{k}</dt><dd style={{ margin: 0, fontSize: 14, fontWeight: 600 }}>{v}</dd></div>)}
        </dl>
      )}
      <p className="t-small" style={{ display: 'flex', flexWrap: 'wrap', gap: 10, alignItems: 'center' }}>
        <span>Leído {rec.side.mode === 'neutral' ? 'en una lectura neutral' : `como ${rec.side.roleLabel || sideLabel(rec)}`}{rec.playbook ? `, con el playbook ${rec.playbook.name} ${rec.playbook.version}` : ', sin playbook'} y el contexto v{rec.contextVersion}. Revisión {rec.depth} del {date}.</span>
        <button type="button" className="link" style={{ background: 'none', border: 0, padding: 0, cursor: 'pointer', fontSize: 13 }} onClick={changeSide}>Cambiar el lado</button>
      </p>
    </>
  );

  const docPane = (
    <section className="panel" style={{ padding: 0, display: 'flex', flexDirection: 'column', minHeight: 0 }} aria-labelledby="contrato">
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, alignItems: 'center', padding: '10px 18px', borderBottom: '1px solid var(--line-soft)' }}>
        <h2 id="contrato" className="t-label" style={{ fontSize: 15 }}>Contrato</h2>
        <label className="check" style={{ padding: 0, minHeight: 36, fontSize: 14, alignItems: 'center' }}>
          <input type="checkbox" checked={showChanges} onChange={e => setShowChanges(e.target.checked)} /> Mostrar cambios propuestos
        </label>
        <span className="t-small" style={{ marginLeft: 'auto' }}>{paras.length} párrafos</span>
      </div>
      <div ref={docRef} className="doc" style={{ padding: '16px 20px', overflowY: 'auto', maxHeight: 'calc(100vh - 140px)' }}>
        {paras.map((t, i) => <p key={i} style={/^[A-ZÁÉÍÓÚÑ\s.,]{6,}$/.test(t.trim()) ? { fontWeight: 600, marginTop: 14 } : undefined}>{renderPara(t, i)}</p>)}
      </div>
    </section>
  );

  function renderDetail(f: Finding) {
    const prio = f.priority_alta ? RISKS.filter(r => f.risk_keys.includes(r.key) && company.risks[r.key] === 'alta').map(r => r.label.toLowerCase()) : [];
    const change = f.outcome === 'falta' ? f.edited_insert || f.suggested_clause_es : null;
    return (
      <div style={{ padding: '0 18px 18px', display: 'flex', flexDirection: 'column', gap: 14 }}>
        {prio.length > 0 && <span className="tag o-negociar" style={{ alignSelf: 'flex-start' }}>Prioridad alta en tu perfil: {prio.join(', ')}</span>}
        <p className="t-body">{f.why_es}</p>
        <p className="t-small"><span className="src">{f.rule_title}{rec!.playbook && f.rule_key !== 'general' ? ` · ${rec!.playbook.name} ${rec!.playbook.version}` : ''}</span> {POSITION[f.position_hit]}</p>
        {f.quote && f.outcome === 'aceptar' && <p className="quote">«{f.quote}»</p>}

        {mode === 'editar' && sel === f.id ? (
          <div className="field">
            <label className="t-label" htmlFor={`edit-${f.id}`}>{f.outcome === 'falta' ? 'Cláusula a agregar' : 'Nueva redacción'}</label>
            <textarea id={`edit-${f.id}`} className="textarea" rows={5} value={editText} onChange={e => setEditText(e.target.value)} autoFocus />
            <div className="btn-group">
              <button type="button" className="btn btn-dark btn-sm" disabled={editText.trim().length < 5} onClick={() => update(f.id, { status: 'editado', edited_insert: editText.trim() }, 'Cambio editado y aplicado')}>Guardar y aplicar</button>
              <button type="button" className="btn btn-ghost btn-sm" onClick={() => setMode('ver')}>Cancelar</button>
            </div>
          </div>
        ) : f.redline ? (
          <div>
            <p className="t-label" style={{ marginBottom: 6 }}>Cambio propuesto</p>
            <p className="quote"><del>{f.redline.delete_text}</del> <ins>{insertText(f)}</ins></p>
          </div>
        ) : change ? (
          <div>
            <p className="t-label" style={{ marginBottom: 6 }}>Cláusula sugerida</p>
            <p className="quote"><ins>{change}</ins></p>
          </div>
        ) : null}

        {f.fallback_es && <div><p className="t-label">Si {cp} no lo acepta</p><p className="t-body">{f.fallback_es}</p></div>}
        {f.note_counterparty_es && <div className="panel" style={{ padding: '12px 16px' }}><p className="t-label">Nota para {cp}</p><p className="t-small" style={{ color: 'var(--ink-2)' }}>{f.note_counterparty_es}</p></div>}
        {f.note_internal_es && <div className="panel" style={{ padding: '12px 16px' }}><p className="t-label">Nota interna</p><p className="t-small" style={{ color: 'var(--ink-2)' }}>{f.note_internal_es}</p></div>}

        {mode === 'descartar' && sel === f.id && (
          <fieldset className="reset panel" style={{ padding: '14px 16px', display: 'flex', flexDirection: 'column', gap: 6 }}>
            <legend className="t-label" style={{ marginBottom: 6 }}>¿Por qué lo descartas?</legend>
            {DISMISS_REASONS.map(r => (
              <label key={r.id} className="check" style={{ minHeight: 36, padding: '4px 0' }}><input type="radio" name={`motivo-${f.id}`} checked={reason === r.id} onChange={() => setReason(r.id)} />{r.label}</label>
            ))}
            <input className="input" aria-label="Detalle opcional" placeholder="Detalle opcional" value={reasonNote} onChange={e => setReasonNote(e.target.value)} />
            <div className="btn-group" style={{ marginTop: 6 }}>
              <button type="button" className="btn btn-dark btn-sm" onClick={() => update(f.id, { status: 'descartado', dismiss_reason: reason, dismiss_note: reasonNote.trim() || undefined }, 'Hallazgo descartado')}>Descartar hallazgo</button>
              <button type="button" className="btn btn-ghost btn-sm" onClick={() => setMode('ver')}>Cancelar</button>
            </div>
          </fieldset>
        )}

        {f.outcome !== 'aceptar' && mode === 'ver' && (
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, alignItems: 'center', borderTop: '1px solid var(--line-soft)', paddingTop: 14 }}>
            {f.status === 'pendiente' ? (
              <>
                {(f.redline || f.suggested_clause_es) && <button type="button" className="btn btn-dark btn-sm" onClick={() => apply(f)}>{f.outcome === 'falta' ? 'Agregar la cláusula' : 'Aplicar cambio'}</button>}
                <button type="button" className="btn btn-secondary btn-sm" onClick={() => { setEditText(insertText(f) || f.suggested_clause_es || ''); setMode('editar'); }}>{f.redline || f.suggested_clause_es ? 'Editar' : 'Escribir el cambio'}</button>
                <button type="button" className="btn btn-ghost btn-sm" onClick={() => setMode('descartar')}>Descartar</button>
              </>
            ) : (
              <>
                <span className={`tag ${f.status === 'descartado' ? 's-neutral' : 's-ok'}`}>{f.status === 'descartado' ? `Descartado: ${DISMISS_REASONS.find(r => r.id === f.dismiss_reason)?.label.toLowerCase() || 'sin motivo'}` : f.status === 'editado' ? 'Cambio editado' : 'Cambio aplicado'}</span>
                <button type="button" className="btn btn-ghost btn-sm" onClick={() => update(f.id, { status: 'pendiente', dismiss_reason: undefined, dismiss_note: undefined }, 'Decisión deshecha')}>Deshacer</button>
              </>
            )}
            <span className="t-small desktop-keys" style={{ marginLeft: 'auto' }}><span className="kbd">A</span> aplicar <span className="kbd">J</span> <span className="kbd">K</span> moverte</span>
          </div>
        )}
      </div>
    );
  }

  const findingsPane = (
    <section style={{ display: 'flex', flexDirection: 'column', gap: 14, minWidth: 0 }} aria-labelledby="hallazgos">
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'baseline', justifyContent: 'space-between', borderBottom: '2px solid var(--ink)', paddingBottom: 8 }}>
        <h2 id="hallazgos" className="t-h2">Hallazgos</h2>
        <p className="t-small">Decidiste {decided} de {toDecide}.{accepted ? ` ${accepted === 1 ? 'Otra cláusula cumple' : `Otras ${accepted} cláusulas cumplen`} tu playbook.` : ''}</p>
      </div>
      {!rec.findings.length && <p className="notice">HAUS no encontró nada que señalar con citas del documento.</p>}
      {groups.map(g => (
        <div key={g.o} style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          <div className="group-head">
            <span className={`tag ${O_CLASS[g.o]}`}>{OUTCOME_LABEL[g.o]}</span>
            <span className="t-small">{g.o === 'aceptar' ? `${g.items.length} ${g.items.length === 1 ? 'cláusula cumple' : 'cláusulas cumplen'} tu playbook` : `${g.items.length} ${g.items.length === 1 ? 'hallazgo' : 'hallazgos'}`}</span>
          </div>
          {g.o === 'aceptar' && !showAccepted ? (
            <button type="button" className="link" style={{ background: 'none', border: 0, padding: 0, cursor: 'pointer', fontSize: 14, alignSelf: 'flex-start' }} onClick={() => setShowAccepted(true)}>Mostrar {g.items.length === 1 ? 'la cláusula' : `las ${g.items.length} cláusulas`}</button>
          ) : g.items.map(f => {
            const open = sel === f.id;
            return (
              <article key={f.id} id={`hallazgo-${f.id}`} className={`finding${open ? ' sel' : ''}`} style={f.status === 'descartado' ? { opacity: 0.7 } : undefined}>
                <button type="button" className="finding-head" aria-expanded={open} onClick={() => select(open ? null : f.id)}>
                  <span className={`num ${O_CLASS[f.outcome]}`}>{number[f.id]}</span>
                  <span style={{ flex: 1, minWidth: 0 }}>
                    {f.clause_ref && <span className="t-small" style={{ display: 'block', fontWeight: 600 }}>{ref(f.clause_ref)}</span>}
                    <span style={{ fontWeight: 600, fontSize: open ? 17 : 15, lineHeight: 1.35, display: 'block' }}>{f.title_es}</span>
                  </span>
                  {f.status !== 'pendiente' && <span className={`tag ${f.status === 'descartado' ? 's-neutral' : 's-ok'}`}>{f.status === 'descartado' ? 'Descartado' : 'Cambio aplicado'}</span>}
                  {open ? <ChevronDown className="i i-sm" aria-hidden /> : <ChevronRight className="i i-sm" aria-hidden />}
                </button>
                {open && renderDetail(f)}
              </article>
            );
          })}
        </div>
      ))}
      <details className="panel" style={{ padding: '12px 18px' }}>
        <summary className="t-label" style={{ cursor: 'pointer', minHeight: 32, display: 'flex', alignItems: 'center' }}>Contexto usado en esta revisión</summary>
        <dl className="dl" style={{ marginTop: 12 }}>
          <dt>Perfil</dt><dd>{company.name}, contexto v{rec.contextVersion}</dd>
          <dt>Playbook</dt><dd>{rec.playbook ? `${rec.playbook.name} ${rec.playbook.version}, ${rec.playbook.rules} reglas` : 'Sin playbook, revisión general'}</dd>
          <dt>Lado</dt><dd>{rec.side.mode === 'neutral' ? 'Lectura neutral' : `${ourName}, ${rec.side.roleLabel}`}</dd>
          <dt>Tipo</dt><dd>{docType?.label || 'Otro'}</dd>
          <dt>Profundidad</dt><dd>{cap(rec.depth)}</dd>
          <dt>Modelo</dt><dd>{rec.model}</dd>
          <dt>Evidencia</dt><dd>{rec.dropped ? `${rec.dropped} ${rec.dropped === 1 ? 'hallazgo quedó fuera' : 'hallazgos quedaron fuera'} porque su cita no aparece en el documento.` : 'Cada hallazgo cita texto que está en el documento.'}</dd>
        </dl>
        <p className="t-small" style={{ marginTop: 10 }}>¿Algo de tu perfil ya no aplica? <Link className="link" href="/mi-empresa">Revisa Mi empresa</Link></p>
      </details>
    </section>
  );

  return (
    <AppShell
      crumbs={<><Link href="/revisiones">Revisiones</Link><span aria-hidden>/</span><span aria-current="page">{rec.title}</span></>}
      actions={<button type="button" className="btn btn-primary" onClick={() => setExporting(true)}><Download className="i i-sm" aria-hidden /> Exportar</button>}
    >
      {head}
      <div className="lg-split" style={{ display: 'grid', gap: 24, alignItems: 'start' }}>
        <div className="doc-col">
          <button type="button" className="btn btn-secondary btn-sm mobile-only" aria-expanded={docOpen} onClick={() => setDocOpen(o => !o)}>{docOpen ? 'Ocultar el contrato' : 'Ver el contrato con los hallazgos marcados'}</button>
          <div className={docOpen ? '' : 'desktop-only'} style={{ position: 'sticky', top: 16 }}>{docPane}</div>
        </div>
        {findingsPane}
      </div>
      {exporting && <ExportDialog rec={rec} onClose={() => setExporting(false)} />}
      {/* No floating bars: decisions are confirmed in place, and announced here for screen readers. */}
      <p className="sr" role="status" aria-live="polite">{toast?.text || ''}</p>
    </AppShell>
  );
}
