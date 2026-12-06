'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { SiteFooter, SiteHeader } from '../components/site-chrome';
import { Alert, Button, Working } from '../components/ui';
import { Lamp, MiniHouse, Roof } from '../components/house';
import { DocGlyph, FileUpload, TextPaste } from '../components/file-upload';
import { CasaWait } from '../components/casa-wait';
import { CasaResult, SeatOption } from '../components/casa-result';
import { CounselMark, useBrand } from '../components/brand';
import { useProfile } from '../components/use-profile';
import { DEMO_CONTRACTS } from '../../lib/demo-contracts';
import { DOC_TYPES, Detection, GENERIC_ROLES, Perspective, describePerspective, getDocType, suggestedParty, validatePerspective } from '../../lib/doc-types';
import { WORKFLOWS, WorkflowId } from '../../lib/prompts';
import { PROFILE_PRESETS, Profile, isProfileSet, saveProfile, styleSummary } from '../../lib/profile';
import { clauseRooms } from '../../lib/casa';
import { ROOM_IDS } from '../../lib/rooms';

type Source = 'demo' | 'upload' | 'paste';
type Phase = 'setup' | 'analyzing' | 'result';
const MAX = 100000;
const FIRST_RUN_KEY = 'haus.firstrun.v1';

interface Doc { name: string; content: string; }

/** Each example is a small house; its windows hint at what is inside. */
const STREET: Record<string, Lamp[]> = {
  arrendamiento: ['high', 'mid', 'high', 'mid', 'off', 'low'],
  servicios: ['mid', 'off', 'high', 'off', 'low', 'off'],
  compraventa: ['low', 'off', 'mid', 'high', 'off', 'off'],
  confidencialidad: ['off', 'mid', 'off', 'off', 'high', 'low'],
  laboral: ['mid', 'high', 'mid', 'off', 'high', 'off'],
};
const WF_SHORT: Record<WorkflowId, string> = { revision: 'Integral', obligaciones: 'Plazos', riesgos: 'Riesgos' };

export default function AnalyzePage() {
  const { brand } = useBrand();
  const [profile] = useProfile();

  const [source, setSource] = useState<Source>('upload');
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
  const errorRef = useRef<HTMLDivElement>(null);
  const autoRef = useRef<{ partyId: string; auto: boolean } | null>(null);
  const [firstRun, setFirstRun] = useState(false);

  // First visit: a three-step strip. Links can preload an example (?ejemplo=), a seat (&lado=) and start it (&auto=1).
  useEffect(() => {
    try { setFirstRun(!localStorage.getItem(FIRST_RUN_KEY)); } catch { /* private mode */ }
    const q = new URLSearchParams(window.location.search);
    const ej = q.get('ejemplo');
    const demo = ej ? DEMO_CONTRACTS.find(d => d.id === ej || d.docType === ej) : undefined;
    if (demo) { setSource('demo'); setDemoId(demo.id); }
    const f = q.get('fuente');
    if (f === 'archivo') setSource('upload');
    if (f === 'texto') setSource('paste');
    const lado = q.get('lado');
    if (demo && lado) autoRef.current = { partyId: lado, auto: q.get('auto') === '1' };
  }, []);
  const dismissFirstRun = () => { setFirstRun(false); try { localStorage.setItem(FIRST_RUN_KEY, '1'); } catch { /* ignore */ } };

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
    const want = autoRef.current;
    if (!want || !docTypeId || detecting || phase !== 'setup') return;
    const party = getDocType(docTypeId)?.parties.find(p => p.id === want.partyId);
    autoRef.current = null;
    if (!party) return;
    const p: Perspective = { mode: 'party', partyId: party.id, partyName: detection?.parties.find(x => x.partyId === party.id)?.name || undefined };
    if (want.auto) run(p); else setPerspective(p);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [docTypeId, detecting]);

  // An error shows next to the button that caused it; make sure it is seen.
  useEffect(() => { if (error) errorRef.current?.scrollIntoView({ block: 'nearest' }); }, [error]);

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
  const placed = useMemo(() => (doc ? clauseRooms(doc.content) : null), [doc]);
  const clauseCount = placed ? ROOM_IDS.reduce((s, r) => s + placed[r].length, 0) : 0;
  const roomCount = placed ? ROOM_IDS.filter(r => placed[r].length).length : 0;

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
      window.scrollTo({ top: 0 });
      dismissFirstRun();
    } catch (e: any) {
      if (e?.name !== 'AbortError') setError({ message: 'No pudimos conectar con el servicio. Revisa tu conexión e inténtalo de nuevo.' });
      setPhase('setup');
    }
  }

  function cancel() { abortRef.current?.abort(); setPhase('setup'); }
  function clearDoc() { setDemoId(null); setUploaded(null); setPasted(''); setSource('upload'); }
  const workflowName = WORKFLOWS.find(w => w.id === workflow)!.name;

  // ---------- result ----------
  if (phase === 'result' && doc && docType && perspective) {
    const alternatives: Perspective[] = [
      ...docType.parties.filter(p => !(perspective.mode === 'party' && perspective.partyId === p.id)).map(p => ({ mode: 'party' as const, partyId: p.id, partyName: nameFor(p.id) || undefined })),
      ...(perspective.mode !== 'neutral' ? [{ mode: 'neutral' as const }] : []),
    ];
    const seats: SeatOption[] = alternatives.map(a => ({
      key: `${a.mode}-${a.partyId || ''}`,
      label: describePerspective(docTypeId, { ...a, partyName: undefined }),
      onPick: () => run(a),
    }));
    return (
      <>
        <SiteHeader />
        <main id="contenido" className="wrap pt-2 sm:pt-4">
          <CasaResult result={result} seats={seats} onChangeSetup={() => setPhase('setup')}
            meta={{ documentName: doc.name, workflowName, workflowId: workflow, docTypeId, docTypeLabel: docType.label, seat: seatLabel, style: styleSummary(profile), preparedFor: profile.name || undefined, brandName: brand.name, seconds, documentText: doc.content }} />
        </main>
        <SiteFooter />
      </>
    );
  }

  // ---------- reading ----------
  if (phase === 'analyzing') {
    return (
      <>
        <SiteHeader />
        <main id="contenido" className="wrap pb-24 pt-6 sm:pt-12">
          <CasaWait seat={seatLabel} onCancel={cancel} text={doc?.content || ''} documentName={doc?.name || ''} docTypeId={docTypeId} workflowLabel={workflowName} />
        </main>
      </>
    );
  }

  // ---------- the entrance ----------
  const runLabel = countdown > 0 ? `Disponible en ${countdown} s` : 'Revisar documento';
  const pickDemo = (id: string) => {
    setSource('demo'); setDemoId(id);
    requestAnimationFrame(() => {
      const el = document.getElementById('paso-2');
      if (!el) return;
      const r = el.getBoundingClientRect();
      if (r.top > window.innerHeight * 0.75) el.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
    });
  };
  const applyPreset = (p: Partial<Profile>) => saveProfile({ ...profile, ...p });

  return (
    <>
      <SiteHeader />
      <main id="contenido" className="wrap pb-44 pt-4 sm:pt-8 lg:pb-16">
        <div className="grid gap-10 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] lg:gap-14 xl:gap-20">
          {/* Left: the door and the street */}
          <div className="flex min-w-0 flex-col gap-8">
            <div>
              <h1 className="t-hero text-cream">Trae el contrato.<span className="block text-glow">Encendemos la casa.</span></h1>
              <p className="t-body mt-4 max-w-[50ch] text-cream-soft sm:mt-5">Cada cláusula va a su cuarto. Las que pueden costarte se encienden, con la regla detrás y una propuesta; tú decides cuáles apagar.</p>
            </div>

            {firstRun && (
              <div className="flex flex-col gap-3 rounded-2xl border border-edge bg-night-2/80 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
                <ol className="t-small flex flex-wrap gap-x-4 gap-y-1.5 text-cream-soft sm:gap-5">
                  {['Trae el contrato', 'Di quién eres', 'Apaga las luces'].map((t, i) => (
                    <li key={t} className="flex items-center gap-2"><span className="t-ref flex h-6 w-6 items-center justify-center rounded-full bg-night-4 text-cream">{i + 1}</span>{t}</li>
                  ))}
                </ol>
                <button type="button" onClick={dismissFirstRun} className="text-link t-small self-start sm:self-auto">Entendido</button>
              </div>
            )}

            {/* The facade: the door is where the contract goes in */}
            <section aria-label="El documento">
              <Roof className="mx-auto w-[92%]" />
              <div className="house-body -mt-[2px] grid grid-cols-1 gap-4 rounded-b-[14px] p-4 sm:grid-cols-[1fr_minmax(0,1.7fr)_1fr] sm:p-5">
                <div className="hidden grid-rows-2 gap-4 sm:grid" aria-hidden="true">
                  <span className={`room ${doc ? 'lamp-reading' : 'lamp-off'} rounded-[6px]`} /><span className={`room ${doc && roomCount > 2 ? 'lamp-reading' : 'lamp-off'} rounded-[6px]`} />
                </div>
                <div className="min-w-0">
                  {doc ? (
                    <div className="lamp-reading flex min-h-[250px] flex-col items-center justify-end gap-2 rounded-t-[999px] border-2 border-lamp-mid/70 px-5 pb-6 pt-14 text-center" role="status">
                      <DocGlyph className="h-14 w-auto" mark="#F3B35B" />
                      <p className="disp mt-2 line-clamp-2 text-[1.35rem] text-cream">{doc.name}</p>
                      <p className="t-small text-cream-soft">
                        {detecting ? <span className="inline-flex items-center gap-2"><Working className="text-lamp-mid" />Identificando el documento…</span>
                          : clauseCount ? `${clauseCount} cláusulas, listas para ${roomCount} ${roomCount === 1 ? 'cuarto' : 'cuartos'}` : 'Texto listo para revisar'}
                      </p>
                      <button type="button" onClick={clearDoc} className="text-link t-small mt-1" aria-label="Quitar el documento">Quitar</button>
                    </div>
                  ) : source === 'paste' ? (
                    <div className="flex flex-col gap-2">
                      <TextPaste value={pasted} onChange={setPasted} maxLength={MAX} placeholder="Pega aquí el texto completo del contrato o documento." />
                      <button type="button" className="text-link t-small self-start" onClick={() => setSource('upload')}>Volver a la puerta</button>
                    </div>
                  ) : (
                    <FileUpload maxSizeMB={5} onFileSelect={(content, name) => { setSource('upload'); setUploaded(content ? { name, content } : null); }} />
                  )}
                </div>
                <div className="hidden grid-rows-2 gap-4 sm:grid" aria-hidden="true">
                  <span className={`room ${doc && roomCount > 1 ? 'lamp-reading' : 'lamp-off'} rounded-[6px]`} /><span className={`room ${doc && roomCount > 3 ? 'lamp-reading' : 'lamp-off'} rounded-[6px]`} />
                </div>
              </div>
              {!doc && source !== 'paste' && (
                <p className="t-small mt-3 text-center text-mute">¿Lo tienes como texto? <button type="button" className="text-link" onClick={() => setSource('paste')}>Pégalo aquí</button></p>
              )}
            </section>

            {/* The street of examples */}
            <section aria-labelledby="calle">
              <h2 id="calle" className="t-h4 text-cream">O entra a una casa de ejemplo</h2>
              <ul className="-mx-4 mt-4 flex snap-x scroll-px-4 gap-3 overflow-x-auto px-4 pb-3 [scrollbar-color:rgb(239_232_218/.2)_transparent] [scrollbar-width:thin] sm:mx-0 sm:px-0">
                {DEMO_CONTRACTS.map(d => {
                  const on = source === 'demo' && demoId === d.id;
                  return (
                    <li key={d.id} className="w-[44%] max-w-[168px] shrink-0 snap-start sm:w-[152px]">
                      <button type="button" onClick={() => pickDemo(d.id)} aria-pressed={on}
                        className={`choice flex h-full w-full flex-col gap-2 !p-3 ${on ? '' : 'opacity-90 hover:opacity-100'}`}>
                        <MiniHouse lit={STREET[d.docType] || []} className={on ? 'drop-shadow-[0_0_18px_rgb(var(--brand-500)/.45)]' : ''} />
                        <span className="text-[.875rem] font-semibold leading-snug text-cream">{d.title}</span>
                        <span className="t-ref leading-snug text-mute">{d.details}</span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </section>
          </div>

          {/* Right: who you are in this house */}
          <aside id="paso-2" aria-label="Tu posición" className="scroll-mt-6 lg:sticky lg:top-4 lg:self-start">
            <div className="card flex flex-col gap-6 p-5 sm:p-6">
              <div>
                <h2 className="t-h3 text-cream">¿Quién eres en esta casa?</h2>
                <p className="t-small mt-1.5 text-mute">Los riesgos dependen de quién firma. Elige tu lugar y leemos el contrato desde ahí.</p>
              </div>

              {!doc && (
                <div className="grid grid-cols-2 gap-2.5 opacity-50" aria-hidden="true">
                  {[0, 1].map(i => <div key={i} className="choice flex items-center gap-3"><CounselMark className="h-9 w-auto" color="#6C5847" /><span className="skel h-3 w-20" /></div>)}
                  <p className="col-span-2 t-small text-cream-soft">Primero trae un contrato a la puerta.</p>
                </div>
              )}
              {doc && detecting && <p className="inline-flex items-center gap-2 t-small text-cream-soft" role="status"><Working className="text-lamp-mid" />Identificando el tipo de documento y sus partes…</p>}

              {doc && !detecting && detection && (
                <div className="flex flex-col gap-6">
                  {!detection.isLegalDocument && (
                    <Alert variant="warning" title="Esto no parece un contrato">Podemos revisarlo igual, pero confirma el tipo de documento y tu posición.</Alert>
                  )}
                  <div>
                    <label htmlFor="doctype" className="field-label">Tipo de documento</label>
                    <select id="doctype" className="field-input" value={docTypeId} onChange={e => { setDocTypeId(e.target.value); setPerspective(null); }}>
                      <option value="">Elige el tipo de documento…</option>
                      {DOC_TYPES.map(d => <option key={d.id} value={d.id}>{d.label}</option>)}
                    </select>
                    <p className="mt-1.5 t-micro text-mute">
                      {detection.confidence === 'baja' || detection.docTypeId === 'otro'
                        ? 'No pudimos identificarlo con certeza. Elígelo para ver las partes que corresponden.'
                        : docTypeId === detection.docTypeId ? 'Identificado a partir del texto. Cámbialo si no es correcto.' : 'Elegido por ti.'}
                    </p>
                    {!docType && detection.parties.length > 0 && (
                      <p className="mt-1 t-micro text-cream-soft">Partes encontradas: {detection.parties.map(p => p.name).filter(Boolean).join(' · ')}</p>
                    )}
                  </div>

                  {docType && (
                    <fieldset className="flex flex-col gap-3">
                      <legend className="field-label">¿Quién eres en este documento?</legend>
                      <div role="radiogroup" aria-label="Partes del documento" className="grid gap-2.5 sm:grid-cols-2">
                        {docType.parties.map(p => {
                          const name = nameFor(p.id);
                          const selected = perspective?.mode === 'party' && perspective.partyId === p.id;
                          const absent = p.optional && !name && detection.parties.length > 0;
                          return (
                            <button key={p.id} type="button" role="radio" aria-checked={selected}
                              onClick={() => setPerspective({ mode: 'party', partyId: p.id, partyName: name || undefined })} className="choice flex gap-3 !p-3.5">
                              <CounselMark className="h-10 w-auto shrink-0" color={selected ? 'rgb(var(--brand-500))' : '#8F8274'} door={selected ? 'rgb(var(--night-3))' : undefined} />
                              <span className="min-w-0">
                                <span className="flex flex-wrap items-center gap-x-2 gap-y-1">
                                  <span className="font-semibold text-cream">{p.label}</span>
                                  {suggestion === p.id && <span className="rounded-full bg-lamp-favor/15 px-2 py-0.5 text-[.72rem] font-semibold text-lamp-favor">Según tu perfil</span>}
                                </span>
                                <span className="mt-0.5 block t-micro text-mute">{name ? <>En el documento: <span className="text-cream-soft">{name}</span></> : absent ? 'No aparece como parte; revisaremos su exposición indirecta' : p.hint}</span>
                              </span>
                            </button>
                          );
                        })}
                      </div>
                      {docType.parties.length === 0 && (
                        <div>
                          <label htmlFor="partyfree" className="t-small text-cream-soft">¿Cuál de las partes eres?</label>
                          {unmatched.length > 0 && (
                            <div className="mt-2 flex flex-wrap gap-2">
                              {unmatched.map(u => (
                                <button key={u.name} type="button" aria-pressed={perspective?.customLabel === u.name} onClick={() => setPerspective({ mode: 'party', customLabel: u.name, partyName: u.name })}
                                  className={`min-h-[40px] rounded-full border px-4 t-small font-semibold ${perspective?.customLabel === u.name ? 'border-cream bg-cream text-night' : 'border-edge text-cream'}`}>{u.name}</button>
                              ))}
                            </div>
                          )}
                          <input id="partyfree" className="field-input mt-2" placeholder="Por ejemplo: el socio que aporta capital"
                            value={perspective?.mode === 'party' ? perspective.customLabel || '' : ''}
                            onChange={e => setPerspective({ mode: 'party', customLabel: e.target.value })} />
                        </div>
                      )}

                      <p className="mt-2 t-micro font-semibold text-mute">O lo lees desde fuera</p>
                      <div role="radiogroup" aria-label="Lectura desde fuera" className="grid grid-cols-3 gap-2">
                        {[GENERIC_ROLES.advisor, GENERIC_ROLES.neutral, GENERIC_ROLES.other].map(g => {
                          const mode = g.id === 'asesor' ? 'advisor' : g.id === 'neutral' ? 'neutral' : 'other';
                          const selected = perspective?.mode === mode;
                          return (
                            <button key={g.id} type="button" role="radio" aria-checked={selected} title={g.hint}
                              onClick={() => setPerspective({ mode: mode as Perspective['mode'], partyId: undefined, customLabel: undefined })} className="choice !px-3 !py-2.5">
                              <span className="block t-small font-semibold text-cream">{g.label}</span>
                            </button>
                          );
                        })}
                      </div>

                      {perspective?.mode === 'advisor' && (
                        <div className="mt-1">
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
                      {perspective?.mode === 'neutral' && <p className="t-micro text-mute">{GENERIC_ROLES.neutral.hint}</p>}
                      {perspective?.mode === 'other' && (
                        <div className="mt-1">
                          <label htmlFor="other" className="field-label">Describe tu posición</label>
                          <input id="other" className="field-input" maxLength={120} placeholder="Por ejemplo: socio del arrendatario, comprador futuro del inmueble"
                            value={perspective.customLabel || ''} onChange={e => setPerspective({ mode: 'other', customLabel: e.target.value })} />
                        </div>
                      )}
                    </fieldset>
                  )}
                </div>
              )}

              <div>
                <p className="field-label" id="wf-label">Qué revisamos</p>
                <div role="radiogroup" aria-labelledby="wf-label" className="seg grid-cols-3"
                  onKeyDown={e => {
                    if (!['ArrowLeft', 'ArrowRight'].includes(e.key)) return;
                    e.preventDefault();
                    const i = WORKFLOWS.findIndex(w => w.id === workflow);
                    const n = WORKFLOWS[(i + (e.key === 'ArrowRight' ? 1 : WORKFLOWS.length - 1)) % WORKFLOWS.length];
                    setWorkflow(n.id);
                    requestAnimationFrame(() => document.getElementById(`wf-${n.id}`)?.focus());
                  }}>
                  {WORKFLOWS.map(w => (
                    <button key={w.id} id={`wf-${w.id}`} type="button" role="radio" aria-checked={workflow === w.id} tabIndex={workflow === w.id ? 0 : -1}
                      aria-label={w.name} onClick={() => setWorkflow(w.id)}>{WF_SHORT[w.id]}</button>
                  ))}
                </div>
                <p className="mt-1.5 t-micro text-mute">{WORKFLOWS.find(w => w.id === workflow)!.description}.</p>
              </div>

              <div className="rounded-xl bg-night-2 px-4 py-3">
                {isProfileSet(profile) ? (
                  <p className="t-small text-cream-soft">
                    Te hablamos como a <span className="font-semibold text-cream">{profile.name || profile.occupation || 'ti'}</span>
                    <span className="mt-0.5 block t-micro text-mute">{styleSummary(profile).join(' · ')} · <Link href="/perfil" className="text-link">Editar perfil</Link></span>
                  </p>
                ) : (
                  <div>
                    <p className="t-small text-cream-soft">¿Cómo te hablamos? <span className="text-mute">Sin perfil usamos un tono formal y lenguaje sencillo.</span></p>
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {PROFILE_PRESETS.map(pr => (
                        <button key={pr.label} type="button" title={pr.hint} onClick={() => applyPreset(pr.p)}
                          className="min-h-[36px] rounded-full border border-edge px-3 text-[.8125rem] font-semibold text-cream hover:border-cream/60">{pr.label}</button>
                      ))}
                      <Link href="/perfil" className="text-link inline-flex min-h-[36px] items-center px-1 text-[.8125rem]">Perfil completo</Link>
                    </div>
                  </div>
                )}
              </div>

              {/* The action: in the card on desktop, in a bar at the bottom on phones */}
              <div className="no-print fixed inset-x-0 bottom-0 z-30 border-t border-edge bg-night-2/95 px-4 pb-[calc(12px+env(safe-area-inset-bottom))] pt-3 backdrop-blur lg:static lg:z-auto lg:border-0 lg:bg-transparent lg:p-0 lg:backdrop-blur-none">
                {error && (
                  <div ref={errorRef} className="mb-3 rounded-xl border border-lamp-high/50 bg-night px-4 py-3" role="alert">
                    <p className="t-small flex items-center gap-2 font-semibold text-cream"><span className="lamp-dot high" aria-hidden="true" />La revisión no se completó</p>
                    <p className="t-micro mt-1 text-cream-soft">{error.message}</p>
                    <button type="button" disabled={!canRun} onClick={() => run()} className="text-link t-micro mt-1.5 disabled:opacity-50">{countdown > 0 ? `Reintentar en ${countdown} s` : 'Reintentar'}</button>
                  </div>
                )}
                <div className="flex items-center gap-3 lg:flex-col lg:items-stretch lg:gap-2.5">
                  <p className="t-micro order-1 min-w-0 flex-1 text-cream-soft lg:order-2 lg:text-center" aria-live="polite">
                    {missing || <><span className="text-mute">Se revisará como: </span><span className="font-semibold text-cream lg:hidden">{(seatLabel || '').split(' — ')[0]}</span><span className="hidden font-semibold text-cream lg:inline">{seatLabel}</span></>}
                  </p>
                  <Button className="order-2 shrink-0 lg:order-1 lg:w-full" disabled={!canRun} onClick={() => run()}>{runLabel}</Button>
                </div>
              </div>
              <p className="hidden t-micro leading-relaxed text-mute lg:block">No guardamos tus documentos. {brand.name} prepara el primer análisis; la decisión final es de tu abogado.</p>
            </div>
          </aside>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
