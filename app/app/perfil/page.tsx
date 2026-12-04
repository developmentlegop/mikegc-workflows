'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Check } from 'lucide-react';
import { SiteFooter, SiteHeader } from '../components/site-chrome';
import { Alert, Button, Card, Segmented } from '../components/ui';
import { COUNTRIES, DEFAULT_PROFILE, OCCUPATIONS, PRIORITIES, Profile, loadProfile, saveProfile, styleSummary, PROFILE_KEY } from '../../lib/profile';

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

export default function ProfilePage() {
  const [p, setP] = useState<Profile>(DEFAULT_PROFILE);
  const [saved, setSaved] = useState(false);
  const [dirty, setDirty] = useState(false);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => { setP(loadProfile()); setLoaded(true); }, []);

  const set = <K extends keyof Profile>(k: K, v: Profile[K]) => { setP(prev => ({ ...prev, [k]: v })); setDirty(true); setSaved(false); };
  const togglePriority = (id: string) => set('priorities', p.priorities.includes(id) ? p.priorities.filter(x => x !== id) : [...p.priorities, id]);
  const occupationIsCustom = p.occupation !== '' && !OCCUPATIONS.includes(p.occupation);

  const save = () => { saveProfile(p); setSaved(true); setDirty(false); };
  const reset = () => { localStorage.removeItem(PROFILE_KEY); window.dispatchEvent(new Event('legop-profile')); setP(DEFAULT_PROFILE); setDirty(false); setSaved(false); };

  return (
    <main className="min-h-screen bg-paper">
      <SiteHeader />
      <div className="container-page py-8 sm:py-12">
        <div className="max-w-3xl">
          <p className="eyebrow">Mi perfil</p>
          <h1 className="mt-2 text-3xl sm:text-4xl font-semibold text-ink-900">Cuéntenos quién es y cómo prefiere que le hablemos.</h1>
          <p className="mt-3 text-ink-600">Su perfil ajusta cada revisión: el tono, la extensión, el nivel técnico y lo que se prioriza. Se guarda solo en este navegador.</p>
        </div>

        <div className="mt-8 grid gap-6 lg:grid-cols-[minmax(0,1fr)_340px] lg:items-start">
          <div className="space-y-6 min-w-0">
            <Card className="p-5 sm:p-6 space-y-5">
              <h2 className="text-lg font-semibold text-ink-900">Quién es</h2>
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
                    <option value="">Elija una opción…</option>
                    {OCCUPATIONS.map(o => <option key={o}>{o}</option>)}
                    <option value="__otro">Otra</option>
                  </select>
                  {occupationIsCustom && (
                    <input aria-label="Describa su ocupación" className="field-input mt-2" value={p.occupation.trim()} maxLength={80} onChange={e => set('occupation', e.target.value || ' ')} placeholder="Describa su ocupación" />
                  )}
                </div>
                <div>
                  <label htmlFor="ind" className="field-label">A qué se dedica (industria)</label>
                  <input id="ind" className="field-input" value={p.industry} maxLength={120} onChange={e => set('industry', e.target.value)} placeholder="Por ejemplo: restaurantes, exportación de café" />
                </div>
              </div>
            </Card>

            <Card className="p-5 sm:p-6 space-y-5">
              <h2 className="text-lg font-semibold text-ink-900">Cómo quiere que le hablemos</h2>
              <div><p className="field-label">Tono</p>
                <Segmented name="Tono" value={p.tone} onChange={v => set('tone', v)} options={[{ value: 'formal', label: 'Formal', hint: 'Le tratamos de usted' }, { value: 'cercano', label: 'Cercano', hint: 'Te tratamos de tú' }]} /></div>
              <div><p className="field-label">Extensión</p>
                <Segmented name="Extensión" value={p.length} onChange={v => set('length', v)} options={[{ value: 'breve', label: 'Breve', hint: 'Lo esencial' }, { value: 'estandar', label: 'Estándar' }, { value: 'detallado', label: 'Detallado', hint: 'Con el porqué' }]} /></div>
              <div><p className="field-label">Lenguaje</p>
                <Segmented name="Lenguaje" value={p.language} onChange={v => set('language', v)} options={[{ value: 'sencillo', label: 'Sencillo', hint: 'Sin jerga legal' }, { value: 'tecnico', label: 'Técnico', hint: 'Terminología y normas' }]} /></div>
              <div><p className="field-label">Frente al riesgo</p>
                <Segmented name="Frente al riesgo" value={p.riskStance} onChange={v => set('riskStance', v)} options={[{ value: 'conservador', label: 'Conservador' }, { value: 'equilibrado', label: 'Equilibrado' }, { value: 'comercial', label: 'Comercial', hint: 'Cerrar el trato' }]} /></div>
            </Card>

            <Card className="p-5 sm:p-6 space-y-4">
              <h2 className="text-lg font-semibold text-ink-900">Lo que más le importa</h2>
              <div className="grid gap-2">
                {PRIORITIES.map(pr => (
                  <label key={pr.id} className="flex items-center gap-3 rounded-xl border border-ink-100 bg-white px-3.5 py-3 text-sm text-ink-900 cursor-pointer hover:border-ink-300">
                    <input type="checkbox" className="h-4 w-4 accent-[rgb(var(--brand-500))]" checked={p.priorities.includes(pr.id)} onChange={() => togglePriority(pr.id)} />
                    {pr.label}
                  </label>
                ))}
              </div>
              <div>
                <label htmlFor="notes" className="field-label">Algo más que debamos tener en cuenta</label>
                <textarea id="notes" rows={3} maxLength={500} className="field-input resize-none" value={p.notes} onChange={e => set('notes', e.target.value)}
                  placeholder="Por ejemplo: represento casi siempre a propietarios; señale siempre el IVA." />
                <p className="mt-1 text-right text-xs text-ink-400">{p.notes.length}/500</p>
              </div>
            </Card>
          </div>

          <div className="space-y-4 lg:sticky lg:top-24">
            <Card className="p-5 sm:p-6">
              <p className="eyebrow">Así le hablaremos</p>
              <p className="mt-3 text-sm leading-relaxed text-ink-900">“{sample(p)}”</p>
              <p className="mt-3 text-xs text-ink-500">{styleSummary(p).join(' · ')}</p>
              <div className="mt-5 flex flex-wrap gap-2">
                <Button onClick={save} disabled={!loaded}>{saved ? <><Check className="h-4 w-4" />Guardado</> : 'Guardar perfil'}</Button>
                <Button variant="ghost" onClick={reset}>Borrar</Button>
              </div>
              {dirty && <p className="mt-3 text-xs text-amber-700">Tiene cambios sin guardar.</p>}
            </Card>
            {saved && (
              <Alert variant="success" title="Perfil guardado" action={<Link href="/analizar" className="text-sm font-semibold text-ink-900 underline underline-offset-4">Revisar un documento</Link>}>
                Las próximas revisiones usarán este perfil.
              </Alert>
            )}
            <p className="text-xs leading-relaxed text-ink-500 px-1">Guardamos su perfil en este navegador y solo se envía junto con cada revisión. No guardamos sus documentos.</p>
          </div>
        </div>
      </div>
      <SiteFooter />
    </main>
  );
}
