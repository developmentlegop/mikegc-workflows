'use client';

import { useEffect, useState } from 'react';
import { Check, Upload } from 'lucide-react';
import { SiteFooter, SiteHeader } from '../../components/site-chrome';
import { BrandLogo, useBrand } from '../../components/brand';
import { Alert, Button, Card } from '../../components/ui';
import { Brand, TENANTS, sanitizeBrand } from '../../../lib/brand';

const MAX_LOGO_BYTES = 250 * 1024;

function ColorField({ id, label, value, onChange, hint }: { id: string; label: string; value: string; onChange: (v: string) => void; hint: string }) {
  const [text, setText] = useState(value);
  useEffect(() => setText(value), [value]);
  return (
    <div>
      <label htmlFor={id} className="field-label">{label}</label>
      <div className="flex items-center gap-2">
        <input type="color" aria-label={`${label}: selector`} value={value} onChange={e => onChange(e.target.value.toUpperCase())} className="h-10 w-12 cursor-pointer rounded-lg border border-ink-200 bg-white p-1" />
        <input id={id} className="field-input font-mono" value={text} maxLength={7}
          onChange={e => { setText(e.target.value); if (/^#[0-9a-fA-F]{6}$/.test(e.target.value)) onChange(e.target.value.toUpperCase()); }} />
      </div>
      <p className="mt-1 text-xs text-ink-500">{hint}</p>
    </div>
  );
}

function Preview({ b }: { b: Brand }) {
  // Preview renders with the draft colours regardless of the saved brand.
  const vars = { ['--p' as any]: b.primary };
  return (
    <div className="overflow-hidden rounded-2xl border border-ink-100 bg-white" style={vars}>
      <div className="flex items-center justify-between border-b border-ink-100 px-4 py-3">
        <span className="flex items-center gap-2 min-w-0">
          {b.logoUrl
            // eslint-disable-next-line @next/next/no-img-element
            ? <img src={b.logoUrl} alt="" className="h-7 w-auto max-w-[110px] object-contain" />
            : <svg viewBox="0 0 48 48" className="h-7 w-7"><path d="M11 39 Q11 13 34 13" fill="none" stroke={b.primary} strokeWidth="6.5" strokeLinecap="round" /><circle cx="38.5" cy="13" r="5.5" fill={b.dark} /></svg>}
          {(b.showNameWithLogo || !b.logoUrl) && <span className="truncate font-semibold text-sm" style={{ color: b.dark }}>{b.name}</span>}
        </span>
        <span className="rounded-full px-3 py-1 text-xs font-semibold text-white" style={{ background: b.primary }}>Empezar</span>
      </div>
      <div className="px-4 py-6" style={{ background: b.dark }}>
        <p className="text-base font-semibold text-white leading-snug">Revise un documento desde <span style={{ color: b.accent }}>su lado de la mesa.</span></p>
        <span className="mt-4 inline-block rounded-full px-4 py-1.5 text-xs font-semibold text-white" style={{ background: b.primary }}>Revisar un contrato</span>
      </div>
      <div className="px-4 py-3 text-[11px] text-ink-500">{b.footerNote || b.tagline}</div>
    </div>
  );
}

export default function BrandSettingsPage() {
  const { brand, tenant, hasOverride, setOverride } = useBrand();
  const [draft, setDraft] = useState<Brand>(brand);
  const [error, setError] = useState('');
  const [saved, setSaved] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => setDraft(brand), [brand]);

  const set = <K extends keyof Brand>(k: K, v: Brand[K]) => { setDraft(d => ({ ...d, [k]: v })); setSaved(false); };

  const onLogo = (file?: File) => {
    setError('');
    if (!file) return;
    if (!/^image\/(png|jpeg|svg\+xml|webp)$/.test(file.type)) { setError('Use un logo en PNG, JPG, SVG o WEBP.'); return; }
    if (file.size > MAX_LOGO_BYTES) { setError('El logo debe pesar menos de 250 KB.'); return; }
    const r = new FileReader();
    r.onload = () => set('logoUrl', String(r.result));
    r.readAsDataURL(file);
  };

  const save = () => { setOverride(sanitizeBrand(draft, tenant)); setSaved(true); };
  const restore = () => { setOverride(null); setSaved(false); };
  const exportJson = async () => {
    const { logoUrl, ...rest } = sanitizeBrand(draft, tenant);
    const json = JSON.stringify({ ...rest, slug: rest.slug === 'legop' ? 'mi-organizacion' : rest.slug, logoUrl: logoUrl.startsWith('data:') ? '/tenants/mi-organizacion.png' : logoUrl, domains: [] }, null, 2);
    await navigator.clipboard.writeText(json).catch(() => undefined);
    setCopied(true); setTimeout(() => setCopied(false), 2000);
  };

  return (
    <main className="min-h-screen bg-paper">
      <SiteHeader />
      <div className="container-page py-8 sm:py-12">
        <div className="max-w-3xl">
          <p className="eyebrow">Marca</p>
          <h1 className="mt-2 text-3xl sm:text-4xl font-semibold text-ink-900">Use la plataforma con la marca de su organización.</h1>
          <p className="mt-3 text-ink-600">Nombre, logo, colores y datos de contacto. Los cambios se aplican de inmediato en este navegador, ideal para presentar una demostración con la marca de un cliente.</p>
        </div>

        {hasOverride && (
          <Alert variant="info" className="mt-6 max-w-3xl" title={`Está viendo la marca "${brand.name}" guardada en este navegador`}
            action={<Button size="sm" variant="outline" onClick={restore}>Volver a {tenant.name}</Button>} />
        )}

        <div className="mt-8 grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px] lg:items-start">
          <div className="space-y-6 min-w-0">
            <Card className="p-5 sm:p-6 space-y-5">
              <h2 className="text-lg font-semibold text-ink-900">Identidad</h2>
              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label htmlFor="bname" className="field-label">Nombre de la organización</label>
                  <input id="bname" className="field-input" value={draft.name} maxLength={60} onChange={e => set('name', e.target.value)} />
                </div>
                <div>
                  <p className="field-label">Logo</p>
                  <div className="flex items-center gap-3">
                    <label className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-ink-200 bg-white px-4 py-2 text-sm font-semibold text-ink-900 hover:border-ink-400">
                      <Upload className="h-4 w-4" />Subir logo
                      <input type="file" accept="image/png,image/jpeg,image/svg+xml,image/webp" className="sr-only" onChange={e => onLogo(e.target.files?.[0])} />
                    </label>
                    {draft.logoUrl && <button className="text-sm text-ink-600 underline underline-offset-4" onClick={() => set('logoUrl', '')}>Quitar</button>}
                  </div>
                  <p className="mt-1 text-xs text-ink-500">PNG, JPG, SVG o WEBP, hasta 250 KB.</p>
                </div>
              </div>
              <label className="flex items-center gap-3 text-sm text-ink-900">
                <input type="checkbox" className="h-4 w-4" checked={draft.showNameWithLogo} onChange={e => set('showNameWithLogo', e.target.checked)} />
                Mostrar el nombre junto al logo
              </label>
              {error && <Alert variant="error">{error}</Alert>}
            </Card>

            <Card className="p-5 sm:p-6 space-y-5">
              <h2 className="text-lg font-semibold text-ink-900">Colores</h2>
              <div className="grid gap-5 sm:grid-cols-3">
                <ColorField id="primary" label="Principal" value={draft.primary} onChange={v => set('primary', v)} hint="Botones y enlaces" />
                <ColorField id="dark" label="Oscuro" value={draft.dark} onChange={v => set('dark', v)} hint="Encabezados y fondos" />
                <ColorField id="accent" label="Acento" value={draft.accent} onChange={v => set('accent', v)} hint="Resaltados sobre fondo oscuro" />
              </div>
            </Card>

            <Card className="p-5 sm:p-6 space-y-5">
              <h2 className="text-lg font-semibold text-ink-900">Contacto y pie de página</h2>
              <div className="grid gap-5 sm:grid-cols-2">
                <div><label htmlFor="email" className="field-label">Correo de contacto</label><input id="email" type="email" className="field-input" value={draft.contactEmail} onChange={e => set('contactEmail', e.target.value)} /></div>
                <div><label htmlFor="phone" className="field-label">Teléfono</label><input id="phone" className="field-input" value={draft.contactPhone} onChange={e => set('contactPhone', e.target.value)} /></div>
                <div className="sm:col-span-2"><label htmlFor="web" className="field-label">Sitio web</label><input id="web" className="field-input" value={draft.website} onChange={e => set('website', e.target.value)} placeholder="https://" /></div>
                <div className="sm:col-span-2"><label htmlFor="tag" className="field-label">Descripción corta</label><input id="tag" className="field-input" value={draft.tagline} maxLength={200} onChange={e => set('tagline', e.target.value)} /></div>
                <div className="sm:col-span-2"><label htmlFor="foot" className="field-label">Nota del pie de página</label><input id="foot" className="field-input" value={draft.footerNote} maxLength={300} onChange={e => set('footerNote', e.target.value)} /></div>
              </div>
            </Card>

            <Card className="p-5 sm:p-6">
              <h2 className="text-lg font-semibold text-ink-900">Organizaciones configuradas</h2>
              <p className="mt-1 text-sm text-ink-500">Cada organización puede tener su propio enlace o dominio. Abra un enlace para verla con su marca.</p>
              <ul className="mt-4 divide-y divide-ink-100">
                {TENANTS.map(t => (
                  <li key={t.slug} className="flex items-center justify-between gap-3 py-3">
                    <BrandLogo brand={t} size="sm" />
                    <a href={`/?org=${t.slug}`} className="shrink-0 text-sm font-semibold text-brand-600 hover:underline">{tenant.slug === t.slug ? 'Activa' : 'Abrir'}</a>
                  </li>
                ))}
              </ul>
              <div className="mt-4 flex flex-wrap items-center gap-3">
                <Button variant="outline" size="sm" onClick={exportJson}>{copied ? <><Check className="h-4 w-4" />Copiado</> : 'Copiar configuración (JSON)'}</Button>
                <p className="text-xs text-ink-500">Para publicarla como organización con su propio enlace, envíe esta configuración y el logo a su administrador.</p>
              </div>
            </Card>
          </div>

          <div className="space-y-4 lg:sticky lg:top-24">
            <Card className="p-5 sm:p-6">
              <p className="eyebrow">Vista previa</p>
              <div className="mt-4"><Preview b={draft} /></div>
              <div className="mt-5 flex flex-wrap gap-2">
                <Button onClick={save}>{saved ? <><Check className="h-4 w-4" />Aplicada</> : 'Aplicar marca'}</Button>
                <Button variant="ghost" onClick={() => setDraft(brand)}>Descartar cambios</Button>
              </div>
            </Card>
          </div>
        </div>
      </div>
      <SiteFooter />
    </main>
  );
}
