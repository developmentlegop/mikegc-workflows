'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { SiteFooter, SiteHeader } from '../components/site-chrome';
import { Alert, Button, StepHead } from '../components/ui';
import { CoverArt } from '../components/house';
import { FileUpload, TextPaste } from '../components/file-upload';
import { AnalysisLoading, AnalysisReport } from '../components/analysis-result';
import { Working } from '../components/ui';
import { useBrand } from '../components/brand';
import { useProfile } from '../components/use-profile';
import { DEMO_CONTRACTS } from '../../lib/demo-contracts';
import { DOC_TYPES, Detection, GENERIC_ROLES, Perspective, describePerspective, getDocType, suggestedParty, validatePerspective } from '../../lib/doc-types';
import { WORKFLOWS, WorkflowId } from '../../lib/prompts';
import { isProfileSet, styleSummary } from '../../lib/profile';

type Source = 'demo' | 'upload' | 'paste';
type Phase = 'setup' | 'analyzing' | 'result';
const MAX = 100000;

interface Doc { name: string; content: string; }

/** Each example is a cover, coloured by the room of the company it belongs to. */
const DEMO_COVERS: Record<string, { room: string; cover: string; art: 'arch' | 'people' | 'bars' | 'door' | 'stack' }> = {
  arrendamiento: { room: 'Finanzas', cover: 'bg-clay', art: 'arch' },
  servicios: { room: 'Ventas', cover: 'bg-sky', art: 'stack' },
  compraventa: { room: 'Compras', cover: 'bg-mint', art: 'door' },
  confidencialidad: { room: 'Tecnología', cover: 'bg-clay-soft', art: 'bars' },
  laboral: { room: 'Personas', cover: 'bg-linen', art: 'people' },
};

export default function AnalyzePage() {
  const { brand } = useBrand();
  const [profile] = useProfile();

  const [source, setSource] = useState<Source>('demo');
  const [demoId, setDemoId] = useState<string | null>(null);
  const [uploaded, setUploaded] = useState<Doc | null>(null);
  const [pasted, setPasted] = useState('');

  const [detection, setDetection] = useState<Detection | null>(null);
  const [detecting, setDetecting] = useState(false);
  const [docTypeId, setDocTypeId] = useState<string>('');
  const [perspective, setPerspective] = useState<Perspective | null>(null);
  const [workflow, setWorkflow] = useState<WorkflowId>('revision');

  const [phase, setPhase] = useState<Phase>('setup');
  const [result, setResult] = useState('');
  const [seconds, setSeconds] = useState<number | undefined>();
  const [error, setError] = useState<{ message: string; retryAfter?: number } | null>(null);
  const [countdown, setCountdown] = useState(0);
  const abortRef = useRef<AbortController | null>(null);

  const doc: Doc | null = useMemo(() => {
    if (source === 'demo') {
      const d = DEMO_CONTRACTS.find(x => x.id === demoId);
      return d ? { name: d.title, content: d.content } : null;
    }
    if (source === 'upload') return uploaded;
    if (pasted.trim().length >= 50 && pasted.length <= MAX) return { name: 'Documento pegado', content: pasted };
    return null;
  }, [source, demoId, uploaded, pasted]);

  // Identify the document type and parties whenever the document changes.
  const docKey = doc ? `${doc.name}:${doc.content.length}:${doc.content.slice(0, 200)}` : '';
  useEffect(() => {
    setPerspective(null);
    setError(null);
    if (!doc) { setDetection(null); setDocTypeId(''); return; }
    const demo = source === 'demo' ? DEMO_CONTRACTS.find(x => x.id === demoId) : undefined;
    if (demo) {
      setDetection({ docTypeId: demo.docType, confidence: 'alta', isLegalDocument: true, parties: demo.parties, source: 'local', title: demo.title });
      setDocTypeId(demo.docType);
      return;
    }
    let cancelled = false;
    setDetecting(true);
    const t = setTimeout(async () => {
      try {
        const res = await fetch('/api/detect', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ input: doc.content }) });
        const data = await res.json().catch(() => null);
        if (cancelled) return;
        if (res.ok && data) {
          setDetection(data);
          setDocTypeId(data.confidence === 'baja' ? '' : data.docTypeId);
        } else {
          setDetection({ docTypeId: 'otro', confidence: 'baja', isLegalDocument: true, parties: [], source: 'local' });
          setDocTypeId('');
        }
      } finally {
        if (!cancelled) setDetecting(false);
      }
    }, source === 'paste' ? 700 : 0);
    return () => { cancelled = true; clearTimeout(t); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [docKey]);

  useEffect(() => {
    if (countdown <= 0) return;
    const t = setTimeout(() => setCountdown(c => c - 1), 1000);
    return () => clearTimeout(t);
  }, [countdown]);

  const docType = getDocType(docTypeId);
  const seatCheck = docTypeId ? validatePerspective(docTypeId, perspective) : { ok: false as const, error: '' };
  const seatLabel = docTypeId && perspective ? describePerspective(docTypeId, perspective) : '';
  const canRun = !!doc && !!docType && seatCheck.ok && !detecting && countdown <= 0;
  const suggestion = suggestedParty(docTypeId, profile.occupation);
  const nameFor = (partyId: string) => detection?.parties.find(p => p.partyId === partyId)?.name || '';
  const unmatched = (detection?.parties || []).filter(p => !p.partyId && p.name);

  const missing = !doc ? 'Elige o sube un documento.' : detecting ? 'Identificando el documento…' : !docType ? 'Indica qué tipo de documento es.' : !perspective ? 'Indica desde qué posición lo lees.' : !seatCheck.ok ? seatCheck.error : '';

  async function run(p: Perspective | null = perspective) {
    if (!doc || !docTypeId || !p) return;
    abortRef.current?.abort();
    const ctrl = new AbortController();
    abortRef.current = ctrl;
    setPerspective(p);
    setPhase('analyzing');
    setError(null);
    window.scrollTo({ top: 0 });
    const started = Date.now();
    try {
      const res = await fetch('/api/workflow', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ workflow, input: doc.content, docType: docTypeId, perspective: p, profile }),
        signal: ctrl.signal,
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError({ message: data.error || 'El servicio no respondió a tiempo. Inténtalo de nuevo en unos momentos.', retryAfter: data.retryAfter });
        if (data.retryAfter) setCountdown(Math.min(Number(data.retryAfter) || 0, 120));
        setPhase('setup');
        return;
      }
      setResult(data.result);
      setSeconds(Math.round((Date.now() - started) / 1000));
      setPhase('result');
    } catch (e: any) {
      if (e?.name !== 'AbortError') setError({ message: 'No pudimos conectar con el servicio. Revisa tu conexión e inténtalo de nuevo.' });
      setPhase('setup');
    }
  }

  function cancel() { abortRef.current?.abort(); setPhase('setup'); }

  function changeSource(s: Source) { setSource(s); setError(null); }

  // ---------- result ----------
  if (phase === 'result' && doc && docType && perspective) {
    const wf = WORKFLOWS.find(w => w.id === workflow)!;
    const alternatives: Perspective[] = [
      ...docType.parties.filter(p => !(perspective.mode === 'party' && perspective.partyId === p.id)).map(p => ({ mode: 'party' as const, partyId: p.id, partyName: nameFor(p.id) || undefined })),
      ...(perspective.mode !== 'neutral' ? [{ mode: 'neutral' as const }] : []),
    ];
    return (
      <>
        <SiteHeader />
        <main id="contenido" className="pb-20">
          <div className="container-page max-w-[1080px] pt-4 sm:pt-6">
            <div className="no-print mb-5 flex flex-wrap items-center justify-between gap-3">
              <button onClick={() => setPhase('setup')} className="text-link text-[.95rem]"><span aria-hidden="true">← </span>Volver a la configuración</button>
              <span className="text-[.875rem] text-muted">{wf.name} · {docType.label}</span>
            </div>
            <AnalysisReport result={result} meta={{ documentName: doc.name, workflowName: wf.name, workflowId: workflow, docTypeLabel: docType.label, seat: seatLabel, style: styleSummary(profile), preparedFor: profile.name || undefined, brandName: brand.name, seconds }} />
            {alternatives.length > 0 && (
              <section className="no-print mt-10 grid gap-6 border-t-2 border-ink-900 pt-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)]" aria-labelledby="otra-posicion">
                <div>
                  <h2 id="otra-posicion" className="text-[1.5rem] font-semibold leading-tight">El mismo documento, desde otra posición</h2>
                  <p className="mt-2 text-body">Los riesgos cambian según quién firma. Vuelve a revisarlo como otra de las partes.</p>
                </div>
                <div className="flex flex-wrap content-start gap-2">
                  {alternatives.map(a => (
                    <Button key={`${a.mode}-${a.partyId || ''}`} variant="outline" size="sm" onClick={() => run(a)}>
                      {describePerspective(docTypeId, { ...a, partyName: undefined })}<span aria-hidden="true">→</span>
                    </Button>
                  ))}
                </div>
              </section>
            )}
          </div>
        </main>
        <SiteFooter />
      </>
    );
  }

  // ---------- analyzing ----------
  if (phase === 'analyzing') {
    return (
      <>
        <SiteHeader cta={false} />
        <main id="contenido" className="container-page max-w-[1080px] pb-24 pt-6 sm:pt-10">
          <AnalysisLoading seat={seatLabel} onCancel={cancel} text={doc?.content || ''} documentName={doc?.name || ''} brandName={brand.name} />
        </main>
      </>
    );
  }

  // ---------- setup ----------
  const choiceHint = 'mt-1 block text-[.85rem] leading-snug text-muted';
  return (
    <>
      <SiteHeader cta={false} />
      <main id="contenido" className="pb-24">
        <section className="container-page grid items-end gap-6 pb-10 pt-6 sm:pt-12 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)] lg:gap-14">
          <h1 className="h1-page max-w-[16ch]">Sube un contrato y dinos de qué lado estás.</h1>
          <p className="lead lg:pb-2">
            {brand.name} identifica el documento y sus partes. Tú eliges desde qué posición lo lees y recibes una revisión con la cláusula, la regla y una propuesta para cada punto.
          </p>
        </section>

        {error && (
          <div className="container-page mb-6">
            <Alert variant="error" title="No pudimos completar la revisión" className="max-w-3xl"
              action={<Button size="sm" variant="dark" disabled={!canRun} onClick={() => run()}>{countdown > 0 ? `Reintentar en ${countdown} s` : 'Reintentar'}</Button>}>
              {error.message}
            </Alert>
          </div>
        )}

        <div className="container-page grid gap-8 lg:grid-cols-[minmax(0,1fr)_380px] lg:items-start lg:gap-10">
          <div className="flex min-w-0 flex-col gap-12">
            {/* Step 1 */}
            <section aria-label="El documento">
              <StepHead n={1} title="El documento" color="mint" done={!!doc}>Usa un ejemplo, sube un archivo o pega el texto.</StepHead>
              <div className="mt-5 flex flex-wrap gap-2" role="tablist" aria-label="Origen del documento">
                {([['demo', 'Ejemplos'], ['upload', 'Subir archivo'], ['paste', 'Pegar texto']] as [Source, string][]).map(([id, label]) => (
                  <button key={id} role="tab" aria-selected={source === id} onClick={() => changeSource(id)}
                    className={`min-h-[44px] rounded-full border-[1.5px] px-5 text-[.95rem] font-semibold transition-colors ${source === id ? 'border-ink-900 bg-ink-900 text-linen' : 'border-ink-900 text-ink-900 hover:bg-paper'}`}>{label}</button>
                ))}
              </div>
              <div className="mt-5">
                {source === 'demo' && (
                  <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
                    {DEMO_CONTRACTS.map(d => {
                      const c = DEMO_COVERS[d.docType] || { room: 'Legal', cover: 'bg-sky', art: 'stack' as const };
                      const on = demoId === d.id;
                      return (
                        <button key={d.id} onClick={() => setDemoId(d.id)} aria-pressed={on}
                          className={`group flex flex-col overflow-hidden text-left transition-transform ${c.cover} ${on ? 'outline outline-[3px] outline-offset-2 outline-ink-900' : 'hover:-translate-y-1'}`}>
                          <span className="flex justify-between gap-2 px-4 pt-3.5 text-[.8rem] font-semibold"><span>{c.room}</span><span>{on ? 'Elegido' : 'Ejemplo'}</span></span>
                          <span className="mx-4 mt-3 block bg-white px-4 pb-4 pt-4">
                            <span className="block text-[1.02rem] font-semibold leading-snug text-ink-900">{d.title}</span>
                            <span className="mt-1 block text-[.85rem] leading-snug text-muted">{d.description}</span>
                            <span className="clause mt-3 block border-t border-rule pt-2.5 text-ink-900">{d.details}</span>
                          </span>
                          <span className="block h-[54px] overflow-hidden px-4"><CoverArt kind={c.art} /></span>
                        </button>
                      );
                    })}
                  </div>
                )}
                {source === 'upload' && (
                  <FileUpload maxSizeMB={5} onFileSelect={(content, name) => setUploaded(content ? { name, content } : null)} />
                )}
                {source === 'paste' && (
                  <TextPaste value={pasted} onChange={setPasted} maxLength={MAX}
                    placeholder="Pega aquí el texto completo del contrato o documento." />
                )}
              </div>
            </section>

            {/* Step 2 */}
            <section aria-label="Tu posición" className={!doc ? 'opacity-55' : ''}>
              <StepHead n={2} title="Tu posición" color="clay" done={seatCheck.ok}>Los riesgos dependen de quién lee el documento.</StepHead>
              {!doc && <p className="mt-5 text-[.95rem] text-muted">Primero elige un documento.</p>}
              {doc && detecting && <p className="mt-5 inline-flex items-center gap-2 text-[.95rem] text-body" role="status"><Working className="text-signal" />Identificando el tipo de documento y sus partes…</p>}
              {doc && !detecting && detection && (
                <div className="mt-5 flex flex-col gap-6">
                  {!detection.isLegalDocument && (
                    <Alert variant="warning" title="Esto no parece un contrato">Podemos revisarlo igual, pero confirma el tipo de documento y tu posición.</Alert>
                  )}
                  <div className="max-w-md">
                    <label htmlFor="doctype" className="field-label">Tipo de documento</label>
                    <select id="doctype" className="field-input" value={docTypeId} onChange={e => { setDocTypeId(e.target.value); setPerspective(null); }}>
                      <option value="">Elige el tipo de documento…</option>
                      {DOC_TYPES.map(d => <option key={d.id} value={d.id}>{d.label}</option>)}
                    </select>
                    <p className="mt-1.5 text-[.85rem] text-muted">
                      {detection.confidence === 'baja' || detection.docTypeId === 'otro'
                        ? 'No pudimos identificarlo con certeza. Elígelo para ver las partes que corresponden.'
                        : docTypeId === detection.docTypeId ? 'Identificado a partir del texto. Cámbialo si no es correcto.' : 'Elegido por ti.'}
                    </p>
                    {!docType && detection.parties.length > 0 && (
                      <p className="mt-1 text-[.85rem] text-body">Partes encontradas: {detection.parties.map(p => p.name).filter(Boolean).join(' · ')}</p>
                    )}
                  </div>

                  {docType && (
                    <fieldset>
                      <legend className="field-label">¿Quién eres en este documento?</legend>
                      <div className="grid gap-2.5 sm:grid-cols-2">
                        {docType.parties.map(p => {
                          const name = nameFor(p.id);
                          const selected = perspective?.mode === 'party' && perspective.partyId === p.id;
                          const absent = p.optional && !name && detection.parties.length > 0;
                          return (
                            <button key={p.id} type="button" role="radio" aria-checked={selected}
                              onClick={() => setPerspective({ mode: 'party', partyId: p.id, partyName: name || undefined })} className="choice">
                              <span className="flex flex-wrap items-center gap-2 pr-6">
                                <span className="text-[1rem] font-semibold text-ink-900">{p.label}</span>
                                {suggestion === p.id && <span className="pill pill-ok">Según tu perfil</span>}
                              </span>
                              <span className={choiceHint}>{name ? <>En el documento: <span className="text-ink-900">{name}</span></> : absent ? 'No aparece como parte; revisaremos su exposición indirecta' : p.hint}</span>
                              <span aria-hidden="true" className={`absolute right-4 top-4 h-4 w-4 rounded-full border-[1.5px] border-ink-900 ${selected ? 'bg-brand-500 shadow-[inset_0_0_0_3px_#fff]' : 'bg-white'}`} />
                            </button>
                          );
                        })}
                        {docType.parties.length === 0 && (
                          <div className="sm:col-span-2">
                            <label htmlFor="partyfree" className="text-[.95rem] text-body">¿Cuál de las partes eres?</label>
                            {unmatched.length > 0 && (
                              <div className="mt-2 flex flex-wrap gap-2">
                                {unmatched.map(u => (
                                  <button key={u.name} type="button" onClick={() => setPerspective({ mode: 'party', customLabel: u.name, partyName: u.name })}
                                    className={`min-h-[40px] rounded-full border-[1.5px] border-ink-900 px-4 text-[.9rem] font-semibold ${perspective?.customLabel === u.name ? 'bg-ink-900 text-linen' : 'bg-white text-ink-900'}`}>{u.name}</button>
                                ))}
                              </div>
                            )}
                            <input id="partyfree" className="field-input mt-2" placeholder="Por ejemplo: el socio que aporta capital"
                              value={perspective?.mode === 'party' ? perspective.customLabel || '' : ''}
                              onChange={e => setPerspective({ mode: 'party', customLabel: e.target.value })} />
                          </div>
                        )}
                      </div>

                      <p className="mb-2.5 mt-6 text-[.85rem] font-semibold text-muted">O lees el documento desde fuera</p>
                      <div className="grid gap-2.5 sm:grid-cols-3">
                        {[GENERIC_ROLES.advisor, GENERIC_ROLES.neutral, GENERIC_ROLES.other].map(g => {
                          const mode = g.id === 'asesor' ? 'advisor' : g.id === 'neutral' ? 'neutral' : 'other';
                          const selected = perspective?.mode === mode;
                          return (
                            <button key={g.id} type="button" role="radio" aria-checked={selected}
                              onClick={() => setPerspective({ mode: mode as Perspective['mode'], partyId: undefined, customLabel: undefined })} className="choice p-3.5">
                              <span className="block text-[.95rem] font-semibold text-ink-900">{g.label}</span>
                              <span className={choiceHint}>{g.hint}</span>
                            </button>
                          );
                        })}
                      </div>

                      {perspective?.mode === 'advisor' && (
                        <div className="mt-5 max-w-md">
                          <label htmlFor="client" className="field-label">¿A quién asesoras?</label>
                          {docType.parties.length > 0 ? (
                            <select id="client" className="field-input" value={perspective.partyId || ''}
                              onChange={e => setPerspective({ mode: 'advisor', partyId: e.target.value || undefined, partyName: nameFor(e.target.value) || undefined })}>
                              <option value="">Elige la parte que representas…</option>
                              {docType.parties.map(p => <option key={p.id} value={p.id}>{p.label}{nameFor(p.id) ? ` — ${nameFor(p.id)}` : ''}</option>)}
                            </select>
                          ) : (
                            <input id="client" className="field-input" placeholder="Nombre o papel de tu cliente" value={perspective.customLabel || ''}
                              onChange={e => setPerspective({ mode: 'advisor', customLabel: e.target.value })} />
                          )}
                        </div>
                      )}
                      {perspective?.mode === 'other' && (
                        <div className="mt-5 max-w-md">
                          <label htmlFor="other" className="field-label">Describe tu posición</label>
                          <input id="other" className="field-input" maxLength={120} placeholder="Por ejemplo: socio del arrendatario, comprador futuro del inmueble"
                            value={perspective.customLabel || ''} onChange={e => setPerspective({ mode: 'other', customLabel: e.target.value })} />
                        </div>
                      )}
                    </fieldset>
                  )}
                </div>
              )}
            </section>

            {/* Step 3 */}
            <section aria-label="Tipo de revisión">
              <StepHead n={3} title="Tipo de revisión" color="sky" done={!!doc && seatCheck.ok} />
              <div className="mt-5 grid gap-2.5 sm:grid-cols-3" role="radiogroup" aria-label="Tipo de revisión">
                {WORKFLOWS.map(w => (
                  <button key={w.id} type="button" role="radio" aria-checked={workflow === w.id} onClick={() => setWorkflow(w.id)} className="choice">
                    <span className="block text-[1rem] font-semibold text-ink-900">{w.name}</span>
                    <span className={choiceHint}>{w.description}</span>
                  </button>
                ))}
              </div>
            </section>
          </div>

          {/* Summary and action */}
          <aside className="lg:sticky lg:top-6" aria-label="Resumen">
            <div className="panel">
              <div className="panel-head"><span className="font-semibold text-ink-900">Tu revisión</span><span className="text-muted">{doc ? 'En preparación' : 'Sin documento'}</span></div>
              <dl className="px-6 pt-1 text-[.92rem]">
                {[
                  ['Documento', doc ? doc.name : '—'],
                  ['Tipo', docType ? docType.label : detecting ? 'Identificando…' : '—'],
                  ['Posición', seatLabel || '—'],
                  ['Revisión', WORKFLOWS.find(w => w.id === workflow)!.name],
                ].map(([k, v]) => (
                  <div key={k} className="grid grid-cols-[88px_minmax(0,1fr)] gap-3 border-b border-rule py-3 last:border-0">
                    <dt className="text-muted">{k}</dt><dd className={`break-words ${v === '—' ? 'text-muted' : 'font-semibold text-ink-900'}`}>{v}</dd>
                  </div>
                ))}
              </dl>
              <div className="mx-6 border-t border-line py-4 text-[.9rem]">
                {isProfileSet(profile) ? (
                  <p className="text-body">
                    <span className="font-semibold text-ink-900">{profile.name || profile.occupation || 'Tu perfil'}</span>
                    <span className="mt-0.5 block text-[.82rem] text-muted">{styleSummary(profile).join(' · ')}</span>
                    <Link href="/perfil" className="text-link text-[.85rem]">Editar perfil</Link>
                  </p>
                ) : (
                  <p className="text-body">Sin perfil: usaremos un tono formal y lenguaje sencillo. <Link href="/perfil" className="text-link">Configurar perfil</Link></p>
                )}
              </div>
              <div className="px-6 pb-6">
                <Button className="w-full" disabled={!canRun} onClick={() => run()}>
                  {countdown > 0 ? `Disponible en ${countdown} s` : 'Revisar documento'}
                </Button>
                {missing && <p className="mt-2.5 text-center text-[.85rem] text-muted" aria-live="polite">{missing}</p>}
                {!missing && seatLabel && <p className="mt-2.5 text-center text-[.85rem] text-muted">Se revisará como: <span className="font-semibold text-ink-900">{seatLabel}</span></p>}
              </div>
            </div>
            <p className="mt-4 px-1 text-[.82rem] leading-relaxed text-muted">No guardamos tus documentos. {brand.name} prepara el primer análisis; la decisión final es de tu abogado.</p>
          </aside>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
