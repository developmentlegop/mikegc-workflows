'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowRight, Check, Clock, FileText } from 'lucide-react';
import { AppShell } from '../../components/shell';
import { useCompany } from '../../components/use-company';
import { DOC_TYPES, DetectedParty, getDocType } from '../../../lib/doc-types';
import { PLAYBOOKS, getPlaybook, playbookFor } from '../../../lib/playbooks';
import { Depth, SNAPSHOT_LABELS, paragraphs } from '../../../lib/review';
import { Draft, ReviewRecord, clearDraft, loadDraft, newId, saveReview } from '../../../lib/store';

function roleText(label: string): string {
  const base = label.split(' (')[0].split(',')[0].split(' o ')[0].trim();
  const first = base.split(' ')[0];
  if (/^parte$/i.test(first)) return `la ${base.charAt(0).toLowerCase()}${base.slice(1)}`;
  return `${/a$/i.test(first) ? 'la' : 'el'} ${base}`;
}

const RUN_STEPS = ['Leyendo cláusulas', 'Comparando con tu playbook', 'Escribiendo hallazgos', 'Revisando que cada cita exista en el documento'];

export default function NuevaRevision() {
  const router = useRouter();
  const company = useCompany();
  const [draft, setDraft] = useState<Draft | null>(null);
  const [loaded, setLoaded] = useState(false);
  const [docTypeId, setDocTypeId] = useState('otro');
  const [partyId, setPartyId] = useState<string>('');
  const [neutral, setNeutral] = useState(false);
  const [playbookId, setPlaybookId] = useState<string>('');
  const [depth, setDepth] = useState<Depth>('completa');
  const [running, setRunning] = useState(false);
  const [step, setStep] = useState(0);
  const [error, setError] = useState('');
  const timer = useRef<any>(null);

  useEffect(() => {
    const d = loadDraft();
    setDraft(d);
    setLoaded(true);
    if (!d) return;
    const type = d.detection?.docTypeId || 'otro';
    setDocTypeId(type);
    // Preselect our entity: the detected party whose name looks like the company, else the first with a role.
    const parties = d.detection?.parties || [];
    const mine = parties.find(p => p.partyId && company.name && p.name.toLowerCase().includes(company.name.toLowerCase().split(' ')[0])) || parties.find(p => p.partyId);
    const pid = mine?.partyId || getDocType(type)?.parties[0]?.id || '';
    setPartyId(pid);
    setPlaybookId(playbookFor(type, pid)?.id || '');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [company.name]);

  const docType = getDocType(docTypeId);
  const parties: DetectedParty[] = useMemo(() => (draft?.detection?.parties || []).filter(p => p.name).map(p => ({ ...p, name: prettyName(p.name), defined_as: prettyRole(p.defined_as) })), [draft]);
  const roles = docType?.parties || [];
  const ourParty = parties.find(p => p.partyId === partyId);
  const roleDef = roles.find(r => r.id === partyId);
  const roleLabel = ourParty?.defined_as || (roleDef ? roleText(roleDef.label) : 'una de las partes');
  const entityName = ourParty?.name || company.legalName;
  const others = parties.filter(p => p.partyId && p.partyId !== partyId);
  const counterparty = (others.find(p => !roles.find(r => r.id === p.partyId)?.optional) || others[0])?.name || '';
  const playbookOptions = PLAYBOOKS.filter(p => p.docType === docTypeId);
  const playbook = neutral ? null : getPlaybook(playbookId);
  const snapshot = draft?.detection?.snapshot || null;
  const paras = draft ? paragraphs(draft.text).length : 0;

  function changeType(id: string) {
    setDocTypeId(id);
    const first = parties.find(p => getDocType(id)?.parties.some(r => r.id === p.partyId))?.partyId || getDocType(id)?.parties[0]?.id || '';
    setPartyId(first);
    setPlaybookId(playbookFor(id, first)?.id || '');
  }
  function changeParty(id: string) {
    setPartyId(id);
    setNeutral(false);
    setPlaybookId(playbookFor(docTypeId, id)?.id || '');
  }

  async function start() {
    if (!draft) return;
    setError('');
    setRunning(true);
    setStep(0);
    const t0 = Date.now();
    timer.current = setInterval(() => setStep(Math.min(RUN_STEPS.length - 1, Math.floor((Date.now() - t0) / 9000))), 1000);
    try {
      const side = neutral ? { mode: 'neutral' as const } : { mode: 'party' as const, partyId, roleLabel, entityName };
      const res = await fetch('/api/review', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ input: draft.text, docType: docTypeId, side, counterparty, playbookId: playbook?.id, depth, company }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || 'No pudimos terminar la revisión.');
      const title = draft.detection?.title && draft.source !== 'texto' ? draft.detection.title : draft.fileName.replace(/\.(docx?|pdf|txt)$/i, '');
      const rec: ReviewRecord = {
        id: newId(), createdAt: Date.now(), fileName: draft.fileName, title: tidyTitle(title, docType?.label, counterparty), text: draft.text, docTypeId,
        side, counterparty, parties, depth, playbook: data.playbook, snapshot, findings: data.findings, dropped: data.dropped,
        recommendation: data.recommendation, reason: data.reason, model: data.model, contextVersion: data.contextVersion, durationMs: data.durationMs,
      };
      saveReview(rec);
      clearDraft();
      router.push(`/revisiones/${rec.id}`);
    } catch (e: any) {
      setError(e?.message || 'No pudimos terminar la revisión.');
      setRunning(false);
    } finally {
      clearInterval(timer.current);
    }
  }

  if (loaded && !draft) {
    return (
      <AppShell crumbs={<><Link href="/revisiones">Revisiones</Link><span aria-hidden>/</span><span aria-current="page">Nueva revisión</span></>}>
        <div className="panel" style={{ padding: 24, display: 'flex', flexDirection: 'column', gap: 14, alignItems: 'flex-start' }}>
          <p className="t-body">No hay un documento en espera. Empieza por subir un contrato.</p>
          <Link href="/revisiones" className="btn btn-primary">Ir a Revisiones</Link>
        </div>
      </AppShell>
    );
  }

  return (
    <AppShell
      crumbs={<><Link href="/revisiones">Revisiones</Link><span aria-hidden>/</span><span aria-current="page">Nueva revisión</span></>}
      actions={<Link href="/revisiones" className="btn btn-ghost" onClick={() => clearDraft()}>Cancelar</Link>}
    >
      {running ? (
        <div className="card" style={{ padding: 28, display: 'flex', flexDirection: 'column', gap: 18, maxWidth: 640 }} aria-live="polite">
          <h1 className="t-h1">Revisando {docType?.label.toLowerCase() || 'el documento'}</h1>
          <p className="t-body">Desde el lado de {neutral ? 'nadie, en lectura neutral' : `${entityName}, ${roleLabel}`}{playbook ? `, con el playbook ${playbook.name} ${playbook.version}` : ''}. Suele tardar entre treinta segundos y dos minutos.</p>
          <ul style={{ listStyle: 'none', margin: 0, padding: 0, display: 'flex', flexDirection: 'column', gap: 10 }}>
            {RUN_STEPS.map((s, i) => (
              <li key={s} className="t-body" style={{ display: 'flex', gap: 10, alignItems: 'center', fontWeight: i === step ? 600 : 400, color: i > step ? 'var(--muted)' : 'var(--ink)' }}>
                {i < step ? <Check className="i i-sm" aria-hidden /> : <Clock className={`i i-sm${i === step ? ' pulse' : ''}`} aria-hidden />}{s}
              </li>
            ))}
          </ul>
          <div className="bar" aria-hidden><span style={{ width: `${20 + step * 22}%`, transition: 'width 1s' }} /></div>
        </div>
      ) : (
        <>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 16, alignItems: 'flex-end', justifyContent: 'space-between' }}>
            <div className="sec-head">
              <h1 className="t-display">Confirma tu lado de la mesa.</h1>
              <p className="t-lead">Cada parte subrayada se puede cambiar.</p>
            </div>
            <button type="button" className="btn btn-primary" onClick={start} disabled={!draft || (!neutral && !partyId)}>Iniciar revisión <ArrowRight className="i i-sm" aria-hidden /></button>
          </div>

          {error && <p className="notice s-bad" role="alert">{error} <button type="button" className="link" style={{ background: 'none', border: 0, cursor: 'pointer' }} onClick={start}>Intentar de nuevo</button></p>}

          <div className="card" style={{ padding: '14px 20px', display: 'flex', gap: 12, alignItems: 'center', flexWrap: 'wrap' }}>
            <FileText className="i" aria-hidden />
            <div style={{ flex: 1, minWidth: 200 }}>
              <p className="t-label" style={{ overflowWrap: 'anywhere' }}>{draft?.fileName}</p>
              <p className="t-small">{paras} párrafos{draft?.source === 'ejemplo' ? ' · contrato de ejemplo' : draft?.source === 'texto' ? ' · texto pegado' : ''}</p>
            </div>
            <Link href="/revisiones" className="link" style={{ fontSize: 14 }}>Cambiar documento</Link>
          </div>

          <div className="panel" style={{ padding: '22px 26px', border: '1.5px solid var(--brand-line)', background: 'var(--brand-soft)' }}>
            <p style={{ fontSize: 'clamp(19px, 2vw, 24px)', lineHeight: 1.9, color: 'var(--ink)' }}>
              Revisaremos este{' '}
              <select aria-label="Tipo de contrato" className="token" value={docTypeId} onChange={e => changeType(e.target.value)}>
                {DOC_TYPES.map(d => <option key={d.id} value={d.id}>{d.label.toLowerCase()}</option>)}
              </select>
              {neutral ? <> en una lectura neutral, sin tomar partido,</> : <>
                {' '}desde el lado de{' '}
                <select aria-label="Tu entidad" className="token" value={partyId} onChange={e => changeParty(e.target.value)}>
                  {parties.filter(p => p.partyId).map(p => <option key={p.partyId! + p.name} value={p.partyId!}>{p.name}</option>)}
                  {!parties.some(p => p.partyId === partyId) && <option value={partyId}>{company.legalName}</option>}
                </select>
                , que el documento llama{' '}
                <select aria-label="Cómo te llama el documento" className="token" value={partyId} onChange={e => changeParty(e.target.value)}>
                  {roles.map(r => <option key={r.id} value={r.id}>{r.id === partyId ? roleLabel : roleText(r.label)}</option>)}
                </select>
                , con tu playbook{' '}
                <select aria-label="Playbook" className="token" value={playbookId} onChange={e => setPlaybookId(e.target.value)}>
                  {playbookOptions.map(p => <option key={p.id} value={p.id}>{p.name} {p.version}</option>)}
                  <option value="">sin playbook</option>
                </select>
              </>}
              {' '}y una revisión{' '}
              <select aria-label="Profundidad" className="token" value={depth} onChange={e => setDepth(e.target.value as Depth)}>
                <option value="completa">completa</option>
                <option value="rapida">rápida</option>
              </select>.
            </p>
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 32 }}>
            <div style={{ flex: '999 1 520px', minWidth: 0, display: 'flex', flexDirection: 'column', gap: 28 }}>
              <fieldset className="reset" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                <legend className="t-h2" style={{ marginBottom: 4 }}>¿Quién es {company.name} en este contrato?</legend>
                <p className="t-small">Así presenta el documento a cada parte.</p>
                <div className="grid2" style={{ gap: 12 }}>
                  {(parties.filter(p => p.partyId).length ? parties.filter(p => p.partyId) : roles.map(r => ({ partyId: r.id, name: r.label } as DetectedParty))).map(p => {
                    const r = roles.find(x => x.id === p.partyId);
                    const on = !neutral && p.partyId === partyId;
                    return (
                      <label key={p.partyId! + p.name} className={`opt${on ? ' on' : ''}`} style={{ flexDirection: 'column', gap: 8 }}>
                        <span style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
                          <input type="radio" name="lado" checked={on} onChange={() => changeParty(p.partyId!)} />
                          <span className="opt-t">{p.defined_as ? p.defined_as.replace(/^./, c => c.toUpperCase()) : r?.label.split(' (')[0]}</span>
                          {on && <span className="tag s-ok" style={{ padding: '3px 10px' }}>Tu entidad</span>}
                        </span>
                        <span className="t-body">{p.name}</span>
                        {p.quote && <span className="quote" style={{ fontSize: 13 }}>«{p.quote}»</span>}
                      </label>
                    );
                  })}
                </div>
                <p className="t-small">¿Revisas como asesor externo y sin tomar partido? <button type="button" className="link" style={{ background: 'none', border: 0, padding: 0, cursor: 'pointer', fontSize: 13 }} aria-pressed={neutral} onClick={() => setNeutral(n => !n)}>{neutral ? 'Volver a revisar desde un lado' : 'Usar una lectura neutral'}</button></p>
              </fieldset>

              <section className="sec" style={{ paddingTop: 0 }} aria-labelledby="detectado">
                <h2 id="detectado" className="t-h2">Lo que detectamos en el documento</h2>
                {snapshot && SNAPSHOT_LABELS.some(([k]) => snapshot[k]) ? (
                  <div className="scroll-x">
                    <table className="tbl">
                      <thead><tr><th>Dato</th><th>Lo que dice el contrato</th><th>Dónde</th></tr></thead>
                      <tbody>
                        {SNAPSHOT_LABELS.filter(([k]) => snapshot[k]).map(([k, label]) => (
                          <tr key={k}><td style={{ color: 'var(--muted)' }}>{label}</td><td>{snapshot[k]!.value}</td><td>{snapshot[k]!.clause_ref ? <span className="src">{/^\d/.test(snapshot[k]!.clause_ref!) ? `Cláusula ${snapshot[k]!.clause_ref}` : snapshot[k]!.clause_ref}</span> : <span className="t-small">Sin referencia</span>}</td></tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <p className="notice">No pudimos leer los datos clave de este documento. La revisión igual revisa cada cláusula.</p>
                )}
              </section>
            </div>

            <aside style={{ flex: '1 1 260px', display: 'flex', flexDirection: 'column', gap: 4 }} aria-labelledby="usara">
              <h2 id="usara" className="t-h3" style={{ marginBottom: 8 }}>Lo que usará la revisión</h2>
              {[
                [`Perfil de ${company.name}, contexto v${company.version}`, 'Riesgos marcados como prioridad alta y las indicaciones de Legal.'],
                [playbook ? `Playbook ${playbook.name} ${playbook.version}` : 'Sin playbook', playbook ? `${playbook.rules.length} reglas. Playbook inicial de HAUS, listo para que tu equipo lo ajuste.` : 'Revisión general. El resultado pedirá un abogado.'],
                ['Modelo Equilibrado', 'El motor de revisión de HAUS, incluido en el plan.'],
              ].map(([t, d]) => (
                <div key={t} style={{ padding: '12px 0', borderBottom: '1px solid var(--line-soft)' }}>
                  <p className="t-label">{t}</p>
                  <p className="t-small">{d}</p>
                </div>
              ))}
              <p className="t-small" style={{ paddingTop: 10 }}>Suele tardar entre treinta segundos y dos minutos.</p>
            </aside>
          </div>
        </>
      )}
    </AppShell>
  );
}

/** "ALTAMIRA PAGOS, SOCIEDAD ANÓNIMA" reads as "Altamira Pagos, S.A."; names already in mixed case stay as they are. */
function prettyName(n: string): string {
  let t = n.trim();
  if (t === t.toUpperCase() && /[A-ZÁÉÍÓÚÑ]{3}/.test(t)) {
    t = t.toLowerCase().replace(/(^|[\s,.(])([a-záéíóúñ])/g, (_, a, b) => a + b.toUpperCase()).replace(/\b(De|Del|La|Las|Los|Y|E)\b/g, w => w.toLowerCase());
  }
  return t.replace(/,?\s*sociedad an[oó]nima\b/i, ', S.A.').replace(/,?\s*sociedad de responsabilidad limitada\b/i, ', Ltda.');
}

/** "ARRENDANTE" or "el Cliente" becomes "el Arrendante" / "el Cliente". */
function prettyRole(r: string | null | undefined): string | null {
  if (!r) return null;
  let t = r.trim().replace(/^["'«]|["'»]$/g, '');
  if (t === t.toUpperCase()) t = t.toLowerCase().replace(/(^|\s)([a-záéíóúñ])/g, (_, a, b) => a + b.toUpperCase());
  t = t.replace(/^(El|La|Los|Las)\s+/, m => m.toLowerCase());
  const first = t.split(' ')[0];
  return /^(el|la|los|las)\s/.test(t) ? t : `${/^parte$/i.test(first) || /a$/i.test(first) ? 'la' : 'el'} ${t}`;
}

function tidyTitle(raw: string, typeLabel: string | undefined, counterparty: string): string {
  const t = raw.replace(/[_]+/g, ' ').replace(/\s+/g, ' ').trim();
  if (t && !/^contrato$/i.test(t) && t.length > 6 && t !== t.toUpperCase()) return t;
  const base = typeLabel || 'Contrato';
  return counterparty ? `${base} con ${counterparty.replace(/,?\s*(sociedad an[oó]nima|s\.\s?a\.)$/i, '').trim()}` : base;
}
