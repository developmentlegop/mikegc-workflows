'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { SiteFooter, SiteHeader } from '../components/site-chrome';
import { Alert, Button, Segmented, StepHead } from '../components/ui';
import { COUNTRIES, DEFAULT_PROFILE, OCCUPATIONS, PRIORITIES, Profile, loadProfile, saveProfile, styleSummary, PROFILE_KEY, PROFILE_EVENT } from '../../lib/profile';

function sample(p: Profile): string {
  const formal = p.tone === 'formal';
  const plain = p.language === 'sencillo';
  const risk = plain
    ? formal
      ? 'Si usted deja el local antes de tiempo, tendría que pagar seis meses de renta como multa (Cláusula Séptima).'
      : 'Si dejas el local antes de tiempo, tendrías que pagar seis meses de renta como multa (Cláusula Séptima).'
    : formal
      ? 'La Cláusula Séptima impone al arrendatario una pena por terminación anticipada equivalente a seis rentas, desproporcionada frente al plazo remanente.'
      : 'La Cláusula Séptima te impone una pena por terminación anticipada de seis rentas, desproporcionada frente al plazo remanente.';
  const ask = p.length === 'breve' ? '' : formal ? ' Le conviene negociar una pena decreciente según el tiempo transcurrido.' : ' Te conviene negociar una pena decreciente según el tiempo transcurrido.';
  return risk + ask;
}

const PRESETS: { label: string; hint: string; p: Partial<Profile> }[] = [
  { label: 'Abogado(a)', hint: 'Técnico, detallado', p: { occupation: 'Abogado(a) en ejercicio', tone: 'formal', language: 'tecnico', length: 'detallado', riskStance: 'conservador' } },
  { label: 'Empresario(a)', hint: 'Sencillo, al grano', p: { occupation: 'Empresario(a) o dueño(a) de negocio', tone: 'cercano', language: 'sencillo', length: 'breve', riskStance: 'comercial' } },
  { label: 'Agente inmobiliario', hint: 'Sencillo, estándar', p: { occupation: 'Agente inmobiliario o corredor', tone: 'cercano', language: 'sencillo', length: 'estandar', riskStance: 'equilibrado' } },
  { label: 'Persona que firma', hint: 'Sin jerga, con el porqué', p: { occupation: 'Persona particular', tone: 'cercano', language: 'sencillo', length: 'detallado', riskStance: 'conservador' } },
];

export default function ProfilePage() {
  const [p, setP] = useState<Profile>(DEFAULT_PROFILE);
  const [saved, setSaved] = useState(false);
  const [dirty, setDirty] = useState(false);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => { setP(loadProfile()); setLoaded(true); }, []);

  const set = <K extends keyof Profile>(k: K, v: Profile[K]) => { setP(prev => ({ ...prev, [k]: v })); setDirty(true); setSaved(false); };
  const togglePriority = (id: string) => set('priorities', p.priorities.includes(id) ? p.priorities.filter(x => x !== id) : [...p.priorities, id]);
  const occupationIsCustom = p.occupation !== '' && !OCCUPATIONS.includes(p.occupation);

  const apply = (v: Partial<Profile>) => { setP(prev => ({ ...prev, ...v })); setDirty(true); setSaved(false); };
  const save = () => { saveProfile(p); setSaved(true); setDirty(false); };
  const reset = () => { localStorage.removeItem(PROFILE_KEY); localStorage.removeItem('legop.profile.v1'); window.dispatchEvent(new Event(PROFILE_EVENT)); setP(DEFAULT_PROFILE); setDirty(false); setSaved(false); };

  return (
    <>
      <SiteHeader />
      <main id="contenido" className="pb-24">
        <section className="container-page grid items-end gap-6 pb-10 pt-6 sm:pt-12 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)] lg:gap-14">
          <h1 className="h1-page max-w-[15ch]">Cuéntanos quién eres y cómo quieres leer cada revisión.</h1>
          <p className="lead lg:pb-2">Tu perfil ajusta cada revisión: el tono, la extensión, el nivel técnico y lo que se prioriza. Se guarda solo en este navegador.</p>
        </section>

        <div className="container-page grid gap-8 lg:grid-cols-[minmax(0,1fr)_380px] lg:items-start lg:gap-10">
          <div className="flex min-w-0 flex-col gap-12">
            <section className="flex flex-col gap-4" aria-label="Empieza rápido">
              <p className="t-small font-semibold text-ink-900">Empieza rápido: elige lo más parecido a ti y ajusta lo que quieras.</p>
              <div className="grid grid-cols-2 gap-2.5 lg:grid-cols-4">
                {PRESETS.map(pr => {
                  const on = p.occupation === pr.p.occupation && p.tone === pr.p.tone && p.language === pr.p.language;
                  return (
                    <button key={pr.label} type="button" aria-pressed={on} onClick={() => apply(pr.p)} className="choice text-left">
                      <span className="block t-small font-semibold text-ink-900">{pr.label}</span>
                      <span className="mt-1 block t-micro text-muted">{pr.hint}</span>
                    </button>
                  );
                })}
              </div>
            </section>

            <section className="flex flex-col gap-5" aria-label="Quién eres">
              <StepHead n={1} title="Quién eres" color="mint" />
              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label htmlFor="name" className="field-label">Nombre</label>
                  <input id="name" className="field-input" value={p.name} maxLength={80} onChange={e => set('name', e.target.value)} placeholder="Por ejemplo: Mauricio Duarte" />
                </div>
                <div>
                  <label htmlFor="country" className="field-label">País cuya ley aplica normalmente</label>
                  <select id="country" className="field-input" value={p.country} onChange={e => set('country', e.target.value)}>
                    {COUNTRIES.map(c => <option key={c}>{c}</option>)}
                  </select>
                </div>
                <div>
                  <label htmlFor="occ" className="field-label">Ocupación</label>
                  <select id="occ" className="field-input" value={occupationIsCustom ? '__otro' : p.occupation}
                    onChange={e => set('occupation', e.target.value === '__otro' ? ' ' : e.target.value)}>
                    <option value="">Elige una opción…</option>
                    {OCCUPATIONS.map(o => <option key={o}>{o}</option>)}
                    <option value="__otro">Otra</option>
                  </select>
                  {occupationIsCustom && (
                    <input aria-label="Describe tu ocupación" className="field-input mt-2" value={p.occupation.trim()} maxLength={80} onChange={e => set('occupation', e.target.value || ' ')} placeholder="Describe tu ocupación" />
                  )}
                </div>
                <div>
                  <label htmlFor="ind" className="field-label">A qué te dedicas (industria)</label>
                  <input id="ind" className="field-input" value={p.industry} maxLength={120} onChange={e => set('industry', e.target.value)} placeholder="Por ejemplo: restaurantes, exportación de café" />
                </div>
              </div>
            </section>

            <section className="flex flex-col gap-5" aria-label="Cómo quieres que te hablemos">
              <StepHead n={2} title="Cómo quieres que te hablemos" color="clay" />
              <div><p className="field-label">Tono</p>
                <Segmented name="Tono" value={p.tone} onChange={v => set('tone', v)} options={[{ value: 'formal', label: 'Formal', hint: 'Trato de usted' }, { value: 'cercano', label: 'Cercano', hint: 'Trato de tú' }]} /></div>
              <div><p className="field-label">Extensión</p>
                <Segmented name="Extensión" value={p.length} onChange={v => set('length', v)} options={[{ value: 'breve', label: 'Breve', hint: 'Lo esencial' }, { value: 'estandar', label: 'Estándar' }, { value: 'detallado', label: 'Detallado', hint: 'Con el porqué' }]} /></div>
              <div><p className="field-label">Lenguaje</p>
                <Segmented name="Lenguaje" value={p.language} onChange={v => set('language', v)} options={[{ value: 'sencillo', label: 'Sencillo', hint: 'Sin jerga legal' }, { value: 'tecnico', label: 'Técnico', hint: 'Terminología y normas' }]} /></div>
              <div><p className="field-label">Frente al riesgo</p>
                <Segmented name="Frente al riesgo" value={p.riskStance} onChange={v => set('riskStance', v)} options={[{ value: 'conservador', label: 'Conservador' }, { value: 'equilibrado', label: 'Equilibrado' }, { value: 'comercial', label: 'Comercial', hint: 'Cerrar el trato' }]} /></div>
            </section>

            <section className="flex flex-col gap-5" aria-label="Lo que más te importa">
              <StepHead n={3} title="Lo que más te importa" color="sky">Lo que marques sube primero en la revisión.</StepHead>
              <div className="grid gap-2">
                {PRIORITIES.map(pr => (
                  <label key={pr.id} className={`flex cursor-pointer items-center gap-3 border bg-white px-4 py-3.5 text-[.95rem] text-ink-900 transition-colors hover:border-ink-900 ${p.priorities.includes(pr.id) ? 'border-ink-900 shadow-[inset_4px_0_0_rgb(var(--brand-500))]' : 'border-line'}`}>
                    <input type="checkbox" className="h-[18px] w-[18px] accent-[rgb(var(--ink-900))]" checked={p.priorities.includes(pr.id)} onChange={() => togglePriority(pr.id)} />
                    {pr.label}
                  </label>
                ))}
              </div>
              <div>
                <label htmlFor="notes" className="field-label">Algo más que debamos tener en cuenta</label>
                <textarea id="notes" rows={3} maxLength={500} className="field-input resize-none" value={p.notes} onChange={e => set('notes', e.target.value)}
                  placeholder="Por ejemplo: represento casi siempre a propietarios; señala siempre el IVA." />
                <p className="mt-1 text-right text-[.8rem] tabular-nums text-muted">{p.notes.length}/500</p>
              </div>
            </section>
          </div>

          <aside className="flex flex-col gap-4 lg:sticky lg:top-6" aria-label="Vista previa">
            <div className="panel">
              <div className="panel-head"><span className="font-semibold text-ink-900">Así te hablaremos</span><span className="text-muted">Vista previa</span></div>
              <div className="px-6 py-5">
                <div className="grid grid-cols-[3.25rem_minmax(0,1fr)] gap-x-3 border-l-[3px] border-clay bg-white py-4 pl-4 pr-4">
                  <span className="clause pt-0.5 font-semibold text-ink-900">7</span>
                  <p className="text-[.95rem] leading-relaxed text-ink-900">{sample(p)}</p>
                </div>
                <p className="mt-3 text-[.82rem] text-muted">{styleSummary(p).join(' · ')}</p>
                <div className="mt-5 flex flex-wrap items-center gap-3">
                  <Button onClick={save} disabled={!loaded}>{saved ? 'Guardado' : 'Guardar perfil'}</Button>
                  <Button variant="ghost" onClick={reset}>Borrar</Button>
                </div>
                {dirty && <p className="mt-3 text-[.85rem] font-semibold text-signal-deep">Tienes cambios sin guardar.</p>}
              </div>
            </div>
            {saved && (
              <Alert variant="success" title="Perfil guardado" action={<Link href="/analizar" className="text-link text-[.95rem]">Revisar un documento <span aria-hidden="true">→</span></Link>}>
                Las próximas revisiones usarán este perfil.
              </Alert>
            )}
            <p className="px-1 text-[.82rem] leading-relaxed text-muted">Tu perfil se guarda en este navegador y solo se envía junto con cada revisión. No guardamos tus documentos.</p>
          </aside>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
