'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, FileText, RefreshCw, UserRound } from 'lucide-react';
import { SiteFooter, SiteHeader } from '../components/site-chrome';
import { Alert, Button, Card } from '../components/ui';
import { FileUpload, TextPaste } from '../components/file-upload';
import { AnalysisLoading, AnalysisReport } from '../components/analysis-result';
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

function StepTitle({ n, title, done, children }: { n: number; title: string; done?: boolean; children?: React.ReactNode }) {
  return (
    <div className="flex items-start gap-3">
      <span className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-sm font-semibold ${done ? 'bg-brand-500 text-white' : 'bg-ink-900 text-white'}`}>{n}</span>
      <div className="min-w-0">
        <h2 className="text-lg font-semibold text-ink-900">{title}</h2>
        {children && <p className="text-sm text-ink-500 mt-0.5">{children}</p>}
      </div>
    </div>
  );
}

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

  const missing = !doc ? 'Elija o cargue un documento.' : detecting ? 'Identificando el documento…' : !docType ? 'Indique qué tipo de documento es.' : !perspective ? 'Indique desde qué posición lo lee.' : !seatCheck.ok ? seatCheck.error : '';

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
        setError({ message: data.error || 'El servicio no respondió a tiempo. Intente de nuevo en unos momentos.', retryAfter: data.retryAfter });
        if (data.retryAfter) setCountdown(Math.min(Number(data.retryAfter) || 0, 120));
        setPhase('setup');
        return;
      }
      setResult(data.result);
      setSeconds(Math.round((Date.now() - started) / 1000));
      setPhase('result');
    } catch (e: any) {
      if (e?.name !== 'AbortError') setError({ message: 'No pudimos conectar con el servicio. Revise su conexión e intente de nuevo.' });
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
      <main className="min-h-screen bg-paper">
        <SiteHeader />
        <div className="container-page py-6 sm:py-10 max-w-4xl">
          <div className="no-print mb-5 flex flex-wrap items-center justify-between gap-3">
            <button onClick={() => setPhase('setup')} className="inline-flex items-center gap-2 text-sm font-medium text-ink-700 hover:text-ink-900">
              <ArrowLeft className="h-4 w-4" /> Volver a la configuración
            </button>
          </div>
          <AnalysisReport result={result} meta={{ documentName: doc.name, workflowName: wf.name, seat: seatLabel, style: styleSummary(profile), preparedFor: profile.name || undefined, brandName: brand.name, seconds }} />
          {alternatives.length > 0 && (
            <Card className="no-print mt-6 p-5 sm:p-6">
              <h2 className="font-semibold text-ink-900">El mismo documento, desde otra posición</h2>
              <p className="mt-1 text-sm text-ink-500">Los riesgos cambian según quién firma. Vuelva a revisarlo como otra de las partes.</p>
              <div className="mt-4 flex flex-wrap gap-2">
                {alternatives.map(a => (
                  <Button key={`${a.mode}-${a.partyId || ''}`} variant="outline" size="sm" onClick={() => run(a)}>
                    <RefreshCw className="h-3.5 w-3.5" />{describePerspective(docTypeId, { ...a, partyName: undefined })}
                  </Button>
                ))}
              </div>
            </Card>
          )}
        </div>
        <SiteFooter />
      </main>
    );
  }

  // ---------- analyzing ----------
  if (phase === 'analyzing') {
    return (
      <main className="min-h-screen bg-paper">
        <SiteHeader cta={false} />
        <div className="container-page py-10 sm:py-16 max-w-2xl"><AnalysisLoading seat={seatLabel} onCancel={cancel} /></div>
      </main>
    );
  }

  // ---------- setup ----------
  return (
    <main className="min-h-screen bg-paper">
      <SiteHeader cta={false} />
      <div className="container-page py-8 sm:py-12">
        <div className="max-w-3xl">
          <p className="eyebrow">Revisión de contratos</p>
          <h1 className="mt-2 text-3xl sm:text-4xl font-semibold text-ink-900">Revise un documento desde su lado de la mesa.</h1>
          <p className="mt-3 text-ink-600">Elija el documento, díganos quién es usted en él y le mostramos qué le expone, qué negociar y qué vigilar.</p>
        </div>

        {error && (
          <Alert variant="error" title="No pudimos completar la revisión" className="mt-6 max-w-3xl"
            action={<Button size="sm" variant="dark" disabled={!canRun} onClick={() => run()}>{countdown > 0 ? `Reintentar en ${countdown} s` : 'Reintentar'}</Button>}>
            {error.message}
          </Alert>
        )}

        <div className="mt-8 grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px] lg:items-start">
          <div className="space-y-6 min-w-0">
            {/* Step 1 */}
            <Card className="p-5 sm:p-6">
              <StepTitle n={1} title="El documento" done={!!doc}>Use un ejemplo, suba un archivo o pegue el texto.</StepTitle>
              <div className="mt-5 grid grid-cols-3 gap-1 rounded-full bg-paper p-1" role="tablist">
                {([['demo', 'Ejemplos'], ['upload', 'Subir archivo'], ['paste', 'Pegar texto']] as [Source, string][]).map(([id, label]) => (
                  <button key={id} role="tab" aria-selected={source === id} onClick={() => changeSource(id)}
                    className={`rounded-full px-2 py-2 text-sm font-medium transition-colors ${source === id ? 'bg-white text-ink-900 shadow-sm' : 'text-ink-500 hover:text-ink-900'}`}>{label}</button>
                ))}
              </div>
              <div className="mt-5">
                {source === 'demo' && (
                  <div className="grid gap-3 sm:grid-cols-2">
                    {DEMO_CONTRACTS.map(d => (
                      <button key={d.id} onClick={() => setDemoId(d.id)} aria-pressed={demoId === d.id}
                        className={`rounded-xl border p-4 text-left transition-colors ${demoId === d.id ? 'border-brand-500 bg-brand-50 ring-1 ring-brand-500' : 'border-ink-100 bg-white hover:border-ink-300'}`}>
                        <span className="flex items-start gap-3">
                          <FileText className={`mt-0.5 h-5 w-5 shrink-0 ${demoId === d.id ? 'text-brand-600' : 'text-ink-400'}`} />
                          <span className="min-w-0">
                            <span className="block font-semibold text-sm text-ink-900">{d.title}</span>
                            <span className="block text-sm text-ink-500 mt-0.5">{d.description}</span>
                            <span className="block text-xs text-ink-400 mt-1.5">{d.details}</span>
                          </span>
                        </span>
                      </button>
                    ))}
                  </div>
                )}
                {source === 'upload' && (
                  <FileUpload maxSizeMB={5} onFileSelect={(content, name) => setUploaded(content ? { name, content } : null)} />
                )}
                {source === 'paste' && (
                  <TextPaste value={pasted} onChange={setPasted} maxLength={MAX}
                    placeholder="Pegue aquí el texto completo del contrato o documento." />
                )}
              </div>
            </Card>

            {/* Step 2 */}
            <Card className={`p-5 sm:p-6 ${!doc ? 'opacity-60' : ''}`}>
              <StepTitle n={2} title="Su posición" done={seatCheck.ok}>Los riesgos dependen de quién lee el documento.</StepTitle>
              {!doc && <p className="mt-4 text-sm text-ink-500">Primero elija un documento.</p>}
              {doc && detecting && <p className="mt-4 text-sm text-ink-600" role="status">Identificando el tipo de documento y sus partes…</p>}
              {doc && !detecting && detection && (
                <div className="mt-5 space-y-5">
                  {!detection.isLegalDocument && (
                    <Alert variant="warning" title="Esto no parece un contrato">Podemos revisarlo igual, pero confirme el tipo de documento y su posición.</Alert>
                  )}
                  <div>
                    <label htmlFor="doctype" className="field-label">Tipo de documento</label>
                    <select id="doctype" className="field-input" value={docTypeId} onChange={e => { setDocTypeId(e.target.value); setPerspective(null); }}>
                      <option value="">Elija el tipo de documento…</option>
                      {DOC_TYPES.map(d => <option key={d.id} value={d.id}>{d.label}</option>)}
                    </select>
                    <p className="mt-1.5 text-xs text-ink-500">
                      {detection.confidence === 'baja' || detection.docTypeId === 'otro'
                        ? 'No pudimos identificarlo con certeza. Elíjalo para ver las partes que corresponden.'
                        : docTypeId === detection.docTypeId ? 'Identificado a partir del texto. Cámbielo si no es correcto.' : 'Elegido por usted.'}
                    </p>
                    {!docType && detection.parties.length > 0 && (
                      <p className="mt-1 text-xs text-ink-600">Partes encontradas: {detection.parties.map(p => p.name).filter(Boolean).join(' · ')}</p>
                    )}
                  </div>

                  {docType && (
                    <fieldset>
                      <legend className="field-label">¿Quién es usted en este documento?</legend>
                      <div className="grid gap-2.5 sm:grid-cols-2">
                        {docType.parties.map(p => {
                          const name = nameFor(p.id);
                          const selected = perspective?.mode === 'party' && perspective.partyId === p.id;
                          const absent = p.optional && !name && detection.parties.length > 0;
                          return (
                            <button key={p.id} type="button" role="radio" aria-checked={selected}
                              onClick={() => setPerspective({ mode: 'party', partyId: p.id, partyName: name || undefined })}
                              className={`rounded-xl border p-3.5 text-left transition-colors ${selected ? 'border-brand-500 bg-brand-50 ring-1 ring-brand-500' : 'border-ink-100 bg-white hover:border-ink-300'}`}>
                              <span className="flex flex-wrap items-center gap-2">
                                <span className="text-sm font-semibold text-ink-900">{p.label}</span>
                                {suggestion === p.id && <span className="rounded-full bg-ink-900 px-2 py-0.5 text-[11px] font-medium text-white">Según su perfil</span>}
                              </span>
                              <span className="block text-xs text-ink-500 mt-0.5">{name ? `En el documento: ${name}` : absent ? 'No aparece como parte; revisaremos su exposición indirecta' : p.hint}</span>
                            </button>
                          );
                        })}
                        {docType.parties.length === 0 && (
                          <div className="sm:col-span-2">
                            <label htmlFor="partyfree" className="text-sm text-ink-700">¿Cuál de las partes es usted?</label>
                            {unmatched.length > 0 && (
                              <div className="mt-2 flex flex-wrap gap-2">
                                {unmatched.map(u => (
                                  <button key={u.name} type="button" onClick={() => setPerspective({ mode: 'party', customLabel: u.name, partyName: u.name })}
                                    className={`rounded-full border px-3 py-1.5 text-sm ${perspective?.customLabel === u.name ? 'border-brand-500 bg-brand-50' : 'border-ink-200 bg-white'}`}>{u.name}</button>
                                ))}
                              </div>
                            )}
                            <input id="partyfree" className="field-input mt-2" placeholder="Por ejemplo: el socio que aporta capital"
                              value={perspective?.mode === 'party' ? perspective.customLabel || '' : ''}
                              onChange={e => setPerspective({ mode: 'party', customLabel: e.target.value })} />
                          </div>
                        )}
                      </div>

                      <div className="mt-4 border-t border-ink-100 pt-4 grid gap-2.5 sm:grid-cols-3">
                        {[GENERIC_ROLES.advisor, GENERIC_ROLES.neutral, GENERIC_ROLES.other].map(g => {
                          const mode = g.id === 'asesor' ? 'advisor' : g.id === 'neutral' ? 'neutral' : 'other';
                          const selected = perspective?.mode === mode;
                          return (
                            <button key={g.id} type="button" role="radio" aria-checked={selected}
                              onClick={() => setPerspective({ mode: mode as Perspective['mode'], partyId: undefined, customLabel: undefined })}
                              className={`rounded-xl border p-3 text-left transition-colors ${selected ? 'border-brand-500 bg-brand-50 ring-1 ring-brand-500' : 'border-ink-100 bg-white hover:border-ink-300'}`}>
                              <span className="block text-sm font-semibold text-ink-900">{g.label}</span>
                              <span className="block text-xs text-ink-500 mt-0.5">{g.hint}</span>
                            </button>
                          );
                        })}
                      </div>

                      {perspective?.mode === 'advisor' && (
                        <div className="mt-4">
                          <label htmlFor="client" className="field-label">¿A quién asesora?</label>
                          {docType.parties.length > 0 ? (
                            <select id="client" className="field-input" value={perspective.partyId || ''}
                              onChange={e => setPerspective({ mode: 'advisor', partyId: e.target.value || undefined, partyName: nameFor(e.target.value) || undefined })}>
                              <option value="">Elija la parte que representa…</option>
                              {docType.parties.map(p => <option key={p.id} value={p.id}>{p.label}{nameFor(p.id) ? ` — ${nameFor(p.id)}` : ''}</option>)}
                            </select>
                          ) : (
                            <input id="client" className="field-input" placeholder="Nombre o papel de su cliente" value={perspective.customLabel || ''}
                              onChange={e => setPerspective({ mode: 'advisor', customLabel: e.target.value })} />
                          )}
                        </div>
                      )}
                      {perspective?.mode === 'other' && (
                        <div className="mt-4">
                          <label htmlFor="other" className="field-label">Describa su posición</label>
                          <input id="other" className="field-input" maxLength={120} placeholder="Por ejemplo: socio del arrendatario, comprador futuro del inmueble"
                            value={perspective.customLabel || ''} onChange={e => setPerspective({ mode: 'other', customLabel: e.target.value })} />
                        </div>
                      )}
                    </fieldset>
                  )}
                </div>
              )}
            </Card>
          </div>

          {/* Step 3 + action */}
          <div className="space-y-6 lg:sticky lg:top-24">
            <Card className="p-5 sm:p-6">
              <StepTitle n={3} title="Tipo de revisión" done={!!doc && seatCheck.ok} />
              <div className="mt-4 space-y-2.5" role="radiogroup" aria-label="Tipo de revisión">
                {WORKFLOWS.map(w => (
                  <button key={w.id} type="button" role="radio" aria-checked={workflow === w.id} onClick={() => setWorkflow(w.id)}
                    className={`w-full rounded-xl border p-3.5 text-left transition-colors ${workflow === w.id ? 'border-brand-500 bg-brand-50 ring-1 ring-brand-500' : 'border-ink-100 bg-white hover:border-ink-300'}`}>
                    <span className="block text-sm font-semibold text-ink-900">{w.name}</span>
                    <span className="block text-xs text-ink-500 mt-0.5">{w.description}</span>
                  </button>
                ))}
              </div>

              <div className="mt-5 rounded-xl bg-paper p-3.5 text-sm">
                <div className="flex items-start gap-2.5">
                  <UserRound className="mt-0.5 h-4 w-4 shrink-0 text-ink-500" />
                  {isProfileSet(profile) ? (
                    <p className="text-ink-700">
                      <span className="font-medium text-ink-900">{profile.name || profile.occupation || 'Su perfil'}</span>
                      <span className="block text-xs text-ink-500 mt-0.5">{styleSummary(profile).join(' · ')}</span>
                      <Link href="/perfil" className="text-xs font-medium text-brand-600 hover:underline">Editar perfil</Link>
                    </p>
                  ) : (
                    <p className="text-ink-700">Sin perfil: usaremos un tono formal y lenguaje sencillo. <Link href="/perfil" className="font-medium text-brand-600 hover:underline">Configurar perfil</Link></p>
                  )}
                </div>
              </div>

              <Button size="lg" className="mt-5 w-full" disabled={!canRun} onClick={() => run()}>
                {countdown > 0 ? `Disponible en ${countdown} s` : 'Revisar documento'}
              </Button>
              {missing && <p className="mt-2 text-center text-xs text-ink-500" aria-live="polite">{missing}</p>}
              {!missing && seatLabel && <p className="mt-2 text-center text-xs text-ink-500">Se revisará como: <span className="font-medium text-ink-900">{seatLabel}</span></p>}
            </Card>
          </div>
        </div>
      </div>
      <SiteFooter />
    </main>
  );
}
