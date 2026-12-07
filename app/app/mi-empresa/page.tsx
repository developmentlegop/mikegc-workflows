'use client';

import { useEffect, useState } from 'react';
import { AppShell } from '../components/shell';
import { useCompany } from '../components/use-company';
import { COUNTRIES } from '../../lib/profile';
import { Company, LEVELS, RISKS, saveCompany, sanitizeCompany } from '../../lib/company';
import type { RiskLevel } from '../../lib/review';

export default function MiEmpresa() {
  const saved = useCompany();
  const [c, setC] = useState<Company>(saved);
  const [msg, setMsg] = useState('');
  useEffect(() => setC(saved), [saved]);
  const dirty = JSON.stringify(c) !== JSON.stringify(saved);
  const set = (patch: Partial<Company>) => { setC(prev => ({ ...prev, ...patch })); setMsg(''); };

  function publish() {
    const next = sanitizeCompany({ ...c, version: saved.version + 1, publishedAt: new Date().toISOString().slice(0, 10) });
    saveCompany(next);
    setMsg(`Publicaste el contexto v${next.version}. Las próximas revisiones lo usan.`);
  }

  const field = (id: keyof Company, label: string, help?: string) => (
    <div className="field">
      <label className="t-label" htmlFor={id}>{label}</label>
      <input id={id} className="input" value={String(c[id] ?? '')} onChange={e => set({ [id]: e.target.value } as any)} />
      {help && <p className="help">{help}</p>}
    </div>
  );

  return (
    <AppShell crumbs={<span aria-current="page">Mi empresa</span>} actions={<button type="button" className="btn btn-primary" disabled={!dirty} onClick={publish}>Publicar versión {saved.version + 1}</button>}>
      <div className="sec-head">
        <h1 className="t-display">Lo que HAUS sabe de tu empresa.</h1>
        <p className="t-lead">Cada revisión usa la versión publicada. Hoy es la v{saved.version}. Si cambias algo, publica una versión nueva.</p>
      </div>
      {msg && <p className="notice s-ok" role="status">{msg}</p>}

      <section className="card" style={{ padding: 24, display: 'flex', flexDirection: 'column', gap: 18 }} aria-labelledby="empresa">
        <h2 id="empresa" className="t-h2">Empresa</h2>
        <div className="grid2">
          {field('name', 'Nombre comercial')}
          {field('legalName', 'Razón social', 'Como aparece en los contratos.')}
          {field('industry', 'A qué se dedica')}
          <div className="field">
            <label className="t-label" htmlFor="country">País principal</label>
            <select id="country" className="select" value={c.country} onChange={e => set({ country: e.target.value })}>{COUNTRIES.filter(x => x !== 'Otro').map(x => <option key={x}>{x}</option>)}</select>
          </div>
          {field('reviewer', 'Quién revisa', 'Aparece como autor de los cambios en Word.')}
          {field('reviewerRole', 'Cargo')}
        </div>
      </section>

      <section className="card" style={{ padding: 24, display: 'flex', flexDirection: 'column', gap: 14 }} aria-labelledby="riesgos">
        <div className="sec-head">
          <h2 id="riesgos" className="t-h2">Riesgos principales</h2>
          <p className="t-small">Lo que marques como prioridad alta sube primero en cada revisión.</p>
        </div>
        <ul style={{ listStyle: 'none', margin: 0, padding: 0 }}>
          {RISKS.map(r => (
            <li key={r.key} style={{ display: 'flex', flexWrap: 'wrap', gap: 12, alignItems: 'center', padding: '12px 0', borderTop: '1px solid var(--line-soft)' }}>
              <div style={{ flex: '1 1 260px' }}><p className="t-label">{r.label}</p><p className="t-small">{r.hint}</p></div>
              <div className="seg" role="radiogroup" aria-label={r.label}>
                {LEVELS.map(l => (
                  <label key={l.id} className={c.risks[r.key] === l.id ? 'on' : ''}>
                    <input type="radio" className="sr" name={`r-${r.key}`} checked={c.risks[r.key] === l.id} onChange={() => set({ risks: { ...c.risks, [r.key]: l.id as RiskLevel } })} />{l.label}
                  </label>
                ))}
              </div>
            </li>
          ))}
        </ul>
      </section>

      <section className="card" style={{ padding: 24, display: 'flex', flexDirection: 'column', gap: 10 }} aria-labelledby="indicaciones">
        <h2 id="indicaciones" className="t-h2">Indicaciones de Legal</h2>
        <label className="sr" htmlFor="notes">Indicaciones de Legal</label>
        <textarea id="notes" className="textarea" rows={4} value={c.notes} onChange={e => set({ notes: e.target.value })} placeholder="Por ejemplo: nunca aceptamos tribunales fuera de Guatemala sin arbitraje." />
        <p className="help">HAUS las aplica en cada revisión, siempre que no contradigan el playbook.</p>
      </section>
      <p className="t-small">En esta demo el perfil se guarda solo en este navegador.</p>
    </AppShell>
  );
}
