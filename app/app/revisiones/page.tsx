'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { Check, Clock, FileText, Upload } from 'lucide-react';
import { AppShell } from '../components/shell';
import { DEMO_CONTRACTS, DemoContract } from '../../lib/demo-contracts';
import { NUBETERRA } from '../../lib/sample-nubeterra';
import { Detection, getDocType } from '../../lib/doc-types';
import { REVIEWS_EVENT, ReviewRecord, listReviews, saveDraft, shortDate, sideLabel, statusLabel } from '../../lib/store';
import { RECOMMENDATION_CLASS, RECOMMENDATION_LABEL } from '../../lib/review';

const SAMPLES: DemoContract[] = [NUBETERRA, ...DEMO_CONTRACTS.filter(d => ['arrendamiento', 'confidencialidad', 'laboral'].includes(d.id))];

type Step = { label: string; state: 'listo' | 'ahora' | 'luego' };

export default function Revisiones() {
  const router = useRouter();
  const [reviews, setReviews] = useState<ReviewRecord[]>([]);
  const [filter, setFilter] = useState<'todas' | 'espera' | 'decididas'>('todas');
  const [busy, setBusy] = useState<{ name: string; steps: Step[]; pct: number } | null>(null);
  const [error, setError] = useState('');
  const [paste, setPaste] = useState(false);
  const [pasted, setPasted] = useState('');
  const input = useRef<HTMLInputElement>(null);
  const [over, setOver] = useState(false);

  useEffect(() => {
    const sync = () => setReviews(listReviews());
    sync();
    window.addEventListener(REVIEWS_EVENT, sync);
    return () => window.removeEventListener(REVIEWS_EVENT, sync);
  }, []);

  async function detect(name: string, text: string, source: 'archivo' | 'texto' | 'ejemplo', sample?: DemoContract) {
    setBusy({ name, pct: 45, steps: [{ label: 'Documento leído', state: 'listo' }, { label: 'Buscando el tipo de contrato y las partes', state: 'ahora' }, { label: 'Buscando tu lado y tu playbook', state: 'luego' }] });
    let detection: Detection | null = null;
    try {
      const res = await fetch('/api/detect', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ input: text }) });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || 'No pudimos leer el documento.');
      detection = data;
    } catch (e: any) {
      setBusy(null);
      setError(e?.message || 'No pudimos leer el documento.');
      return;
    }
    if (sample && detection && (!detection.parties?.length || detection.source === 'local')) detection = { ...detection, docTypeId: sample.docType, parties: sample.parties };
    const type = getDocType(detection!.docTypeId);
    const names = detection!.parties.map(p => p.name).filter(Boolean).slice(0, 3);
    setBusy({ name, pct: 90, steps: [
      { label: 'Documento leído', state: 'listo' },
      { label: `${type?.label || 'Documento'}${names.length ? `. Partes: ${names.join(' y ')}` : ''}`, state: 'listo' },
      { label: 'Buscando tu lado y tu playbook', state: 'ahora' },
    ] });
    saveDraft({ fileName: name, text, source, detection, createdAt: Date.now() });
    setTimeout(() => router.push('/revisiones/nueva'), 450);
  }

  async function onFile(file: File) {
    setError('');
    setBusy({ name: file.name, pct: 15, steps: [{ label: 'Leyendo el documento', state: 'ahora' }, { label: 'Buscando el tipo de contrato y las partes', state: 'luego' }, { label: 'Buscando tu lado y tu playbook', state: 'luego' }] });
    try {
      const fd = new FormData();
      fd.append('file', file);
      const res = await fetch('/api/parse-file', { method: 'POST', body: fd });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || 'No pudimos abrir el archivo.');
      await detect(file.name, data.content, 'archivo');
    } catch (e: any) {
      setBusy(null);
      setError(e?.message || 'No pudimos abrir el archivo.');
    }
  }

  const waiting = (r: ReviewRecord) => statusLabel(r) === 'Espera tu decisión';
  const shown = reviews.filter(r => (filter === 'todas' ? true : filter === 'espera' ? waiting(r) : !waiting(r)));

  return (
    <AppShell crumbs={<span aria-current="page">Revisiones</span>}>
      <div className="sec-head">
        <h1 className="t-display">Revisar un contrato.</h1>
        <p className="t-lead">PDF, Word o texto pegado. HAUS detecta el tipo, las partes y tu lado.</p>
      </div>

      <div className="grid2" style={{ alignItems: 'stretch' }}>
        <div
          className="drop"
          style={over ? { borderColor: 'var(--brand)', background: 'var(--brand-soft)' } : undefined}
          onDragOver={e => { e.preventDefault(); setOver(true); }}
          onDragLeave={() => setOver(false)}
          onDrop={e => { e.preventDefault(); setOver(false); const f = e.dataTransfer.files?.[0]; if (f) onFile(f); }}
        >
          <Upload className="i i-lg" aria-hidden />
          <p className="t-label" style={{ fontSize: 16 }}>Arrastra el contrato aquí</p>
          <button type="button" className="btn btn-dark" onClick={() => input.current?.click()} disabled={!!busy}>Elegir archivo</button>
          <input ref={input} type="file" accept=".pdf,.docx,.doc,.txt" className="sr" tabIndex={-1} aria-hidden onChange={e => { const f = e.target.files?.[0]; if (f) onFile(f); e.target.value = ''; }} />
          <p className="t-small">También puedes <button type="button" className="link" style={{ background: 'none', border: 0, padding: 0, cursor: 'pointer', fontSize: 13 }} aria-expanded={paste} onClick={() => setPaste(p => !p)}>pegar el texto</button>. PDF o Word de hasta 10 MB.</p>
          {paste && (
            <div className="field" style={{ width: '100%', textAlign: 'left' }}>
              <label className="t-label" htmlFor="pegado">Texto del contrato</label>
              <textarea id="pegado" className="textarea" rows={6} value={pasted} onChange={e => setPasted(e.target.value)} />
              <div><button type="button" className="btn btn-primary btn-sm" disabled={pasted.trim().length < 50 || !!busy} onClick={() => detect('Texto pegado', pasted, 'texto')}>Continuar</button></div>
            </div>
          )}
        </div>

        <div className="card" style={{ padding: 22, display: 'flex', flexDirection: 'column', gap: 14 }} aria-live="polite">
          {busy ? (
            <>
              <div style={{ display: 'flex', gap: 10, alignItems: 'flex-start' }}>
                <FileText className="i" aria-hidden />
                <p className="t-label" style={{ flex: 1, overflowWrap: 'anywhere' }}>{busy.name}</p>
              </div>
              <ul style={{ listStyle: 'none', margin: 0, padding: 0, display: 'flex', flexDirection: 'column', gap: 10 }}>
                {busy.steps.map(s => (
                  <li key={s.label} className="t-body" style={{ display: 'flex', gap: 10, alignItems: 'center', fontWeight: s.state === 'ahora' ? 600 : 400, color: s.state === 'luego' ? 'var(--muted)' : 'var(--ink)' }}>
                    {s.state === 'listo' ? <Check className="i i-sm" aria-hidden /> : <Clock className={`i i-sm${s.state === 'ahora' ? ' pulse' : ''}`} aria-hidden />}
                    {s.label}
                  </li>
                ))}
              </ul>
              <div className="bar" role="progressbar" aria-valuenow={busy.pct} aria-valuemin={0} aria-valuemax={100} aria-label="Avance de la lectura"><span style={{ width: `${busy.pct}%`, transition: 'width .6s' }} /></div>
            </>
          ) : (
            <>
              <p className="t-label">¿No tienes uno a mano? Prueba con un contrato de ejemplo</p>
              <ul style={{ listStyle: 'none', margin: 0, padding: 0, display: 'flex', flexDirection: 'column', gap: 8 }}>
                {SAMPLES.map(s => (
                  <li key={s.id}>
                    <button type="button" className="opt" style={{ width: '100%', textAlign: 'left' }} onClick={() => { setError(''); detect(`${s.title}.docx`, s.content, 'ejemplo', s); }}>
                      <FileText className="i" aria-hidden />
                      <span><span className="opt-t">{s.title}</span><span className="opt-d">{s.details}</span></span>
                    </button>
                  </li>
                ))}
              </ul>
              <p className="t-small">Son contratos ficticios. Altamira Pagos es la empresa de ejemplo.</p>
            </>
          )}
          {error && <p className="notice s-bad" role="alert">{error}</p>}
        </div>
      </div>

      <section className="sec" aria-labelledby="lista">
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, alignItems: 'center', justifyContent: 'space-between' }}>
          <h2 id="lista" className="t-h2">Revisiones</h2>
          <div className="btn-group" role="group" aria-label="Filtrar revisiones">
            {([['todas', 'Todas'], ['espera', 'Esperan decisión'], ['decididas', 'Decididas']] as const).map(([id, label]) => (
              <button key={id} type="button" className={`pick${filter === id ? ' on' : ''}`} aria-pressed={filter === id} onClick={() => setFilter(id)}>{label}</button>
            ))}
          </div>
        </div>
        {shown.length ? (
          <div className="scroll-x">
            <table className="tbl">
              <thead><tr><th>Contrato</th><th>Lado</th><th>Playbook</th><th>Recomendación</th><th>Estado</th><th>Fecha</th></tr></thead>
              <tbody>
                {shown.map(r => (
                  <tr key={r.id}>
                    <td><Link className="link" href={`/revisiones/${r.id}`}>{r.title}</Link></td>
                    <td>{sideLabel(r)}</td>
                    <td>{r.playbook ? `${r.playbook.name} ${r.playbook.version}` : 'Sin playbook'}</td>
                    <td><span className={`tag ${RECOMMENDATION_CLASS[r.recommendation]}`}>{RECOMMENDATION_LABEL[r.recommendation]}</span></td>
                    <td>{statusLabel(r)}</td>
                    <td>{shortDate(r.createdAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="panel" style={{ padding: 24 }}>
            <p className="t-body">{reviews.length ? 'No hay revisiones con este filtro.' : 'Todavía no hay revisiones en este navegador. Sube un contrato o prueba con uno de ejemplo.'}</p>
          </div>
        )}
      </section>
    </AppShell>
  );
}
