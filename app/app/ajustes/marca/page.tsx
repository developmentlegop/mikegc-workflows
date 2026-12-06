'use client';

import { useEffect, useState } from 'react';
import { SiteFooter, SiteHeader } from '../../components/site-chrome';
import { BrandLogo, HausWordmark, useBrand } from '../../components/brand';
import { House, RoomView } from '../../components/house';
import { Alert, Button, StepHead } from '../../components/ui';
import { Brand, TENANTS, brandCssVars, sanitizeBrand } from '../../../lib/brand';

const MAX_LOGO_BYTES = 250 * 1024;

function ColorField({ id, label, value, onChange, hint }: { id: string; label: string; value: string; onChange: (v: string) => void; hint: string }) {
  const [text, setText] = useState(value);
  useEffect(() => setText(value), [value]);
  return (
    <div>
      <label htmlFor={id} className="field-label">{label}</label>
      <div className="flex items-center gap-2">
        <input type="color" aria-label={`${label}: selector`} value={value} onChange={e => onChange(e.target.value.toUpperCase())} className="h-12 w-12 shrink-0 cursor-pointer rounded-xl border border-edge bg-night-2 p-1" />
        <input id={id} className="field-input font-mono" value={text} maxLength={7}
          onChange={e => { setText(e.target.value); if (/^#[0-9a-fA-F]{6}$/.test(e.target.value)) onChange(e.target.value.toUpperCase()); }} />
      </div>
      <p className="mt-1 text-[.82rem] text-mute">{hint}</p>
    </div>
  );
}

function Preview({ b }: { b: Brand }) {
  // The preview carries the draft's own CSS variables, so everything inside renders with the draft colours.
  const vars = brandCssVars(b) as React.CSSProperties;
  const isHaus = !b.logoUrl && b.name === 'HAUS';
  const rooms: RoomView[] = [
    { id: 'a', name: 'Renta', sub: '', lamp: 'high', count: 2 }, { id: 'b', name: 'Salida', sub: '', lamp: 'high', count: 1 }, { id: 'c', name: 'Obras', sub: '', lamp: 'mid', count: 2 },
    { id: 'd', name: 'Fianza', sub: '', lamp: 'high', count: 1 }, { id: 'e', name: 'Daños', sub: '', lamp: 'off' }, { id: 'f', name: 'Reglas', sub: '', lamp: 'done' },
  ];
  return (
    <div className="overflow-hidden rounded-2xl border border-edge bg-night" style={vars} aria-label="Vista previa de la marca">
      <div className="flex items-center justify-between gap-3 border-b border-edge px-4 py-3">
        <span className="flex min-w-0 items-center gap-2">
          {isHaus ? <HausWordmark className="h-5 w-auto" /> : b.logoUrl
            // eslint-disable-next-line @next/next/no-img-element
            ? <span className="inline-flex rounded-md bg-cream px-1.5 py-0.5"><img src={b.logoUrl} alt="" className="h-6 w-auto max-w-[100px] object-contain" /></span>
            : null}
          {!isHaus && (b.showNameWithLogo || !b.logoUrl) && <span className="truncate text-[.95rem] font-bold text-cream">{b.name}</span>}
        </span>
        {b.website && <span className="truncate t-ref text-mute">← {b.website.replace(/^https?:\/\//, '').replace(/\/$/, '')}</span>}
      </div>
      <div className="flex flex-col gap-4 px-4 pb-4 pt-4">
        <div className="flex items-end justify-between gap-3">
          <p className="disp text-[1.3rem] text-cream">Cuatro luces rojas.<span className="block text-glow">Negócialo.</span></p>
          <span className="btn btn-sm !min-h-[34px] shrink-0 !px-3 !text-[.78rem]">Exportar</span>
        </div>
        <House rooms={rooms} size="sm" label="Casa de ejemplo" decorative />
      </div>
      <div className="border-t border-edge px-4 py-2.5 text-[.72rem] text-mute">{b.footerNote || b.tagline}</div>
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
    if (!/^image\/(png|jpeg|svg\+xml|webp)$/.test(file.type)) { setError('Usa un logo en PNG, JPG, SVG o WEBP.'); return; }
    if (file.size > MAX_LOGO_BYTES) { setError('El logo debe pesar menos de 250 KB.'); return; }
    const r = new FileReader();
    r.onload = () => set('logoUrl', String(r.result));
    r.readAsDataURL(file);
  };

  const save = () => { setOverride(sanitizeBrand(draft, tenant)); setSaved(true); };
  const restore = () => { setOverride(null); setSaved(false); };
  const exportJson = async () => {
    const { logoUrl, ...rest } = sanitizeBrand(draft, tenant);
    const json = JSON.stringify({ ...rest, slug: rest.slug === 'haus' ? 'mi-organizacion' : rest.slug, logoUrl: logoUrl.startsWith('data:') ? '/tenants/mi-organizacion.png' : logoUrl, domains: [] }, null, 2);
    await navigator.clipboard.writeText(json).catch(() => undefined);
    setCopied(true); setTimeout(() => setCopied(false), 2000);
  };

  return (
    <>
      <SiteHeader />
      <main id="contenido" className="pb-24">
        <section className="wrap grid items-end gap-6 pb-10 pt-6 sm:pt-12 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)] lg:gap-14">
          <h1 className="t-h1 max-w-[16ch] text-cream">Ofrece las revisiones con la marca de tu despacho.</h1>
          <p className="t-body max-w-[52ch] text-cream-soft lg:pb-2">Nombre, logo, colores y datos de contacto. Los cambios se aplican de inmediato en este navegador, para presentar una demostración con la marca de un cliente.</p>
        </section>

        {hasOverride && (
          <div className="wrap mb-8">
            <Alert variant="info" className="max-w-3xl" title={`Estás viendo la marca "${brand.name}" guardada en este navegador`}
              action={<Button size="sm" variant="ghost" onClick={restore}>Volver a {tenant.name}</Button>} />
          </div>
        )}

        <div className="wrap grid gap-8 lg:grid-cols-[minmax(0,1fr)_400px] lg:items-start lg:gap-10">
          <div className="flex min-w-0 flex-col gap-12">
            <section className="flex flex-col gap-5" aria-label="Identidad">
              <StepHead n={1} title="Identidad" />
              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label htmlFor="bname" className="field-label">Nombre de la organización</label>
                  <input id="bname" className="field-input" value={draft.name} maxLength={60} onChange={e => set('name', e.target.value)} />
                </div>
                <div>
                  <p className="field-label">Logo</p>
                  <div className="flex items-center gap-3">
                    <label className="btn-ghost cursor-pointer focus-within:outline focus-within:outline-[3px] focus-within:outline-offset-2 focus-within:outline-glow">
                      Subir logo
                      <input type="file" accept="image/png,image/jpeg,image/svg+xml,image/webp" className="sr-only" onChange={e => onLogo(e.target.files?.[0])} />
                    </label>
                    {draft.logoUrl && <button className="text-link text-[.9rem]" onClick={() => set('logoUrl', '')}>Quitar</button>}
                  </div>
                  <p className="mt-1.5 text-[.82rem] text-mute">PNG, JPG, SVG o WEBP, hasta 250 KB. El logo reemplaza al de {tenant.name}.</p>
                </div>
              </div>
              <label className="flex items-center gap-3 text-[.95rem] text-cream">
                <input type="checkbox" className="h-[18px] w-[18px]" checked={draft.showNameWithLogo} onChange={e => set('showNameWithLogo', e.target.checked)} />
                Mostrar el nombre junto al logo
              </label>
              {error && <Alert variant="error">{error}</Alert>}
            </section>

            <section className="flex flex-col gap-5" aria-label="Colores">
              <StepHead n={2} title="Colores">El texto de los botones se ajusta solo para que siempre se lea bien.</StepHead>
              <div className="grid gap-5 sm:grid-cols-3">
                <ColorField id="primary" label="Principal" value={draft.primary} onChange={v => set('primary', v)} hint="Tejado, botones y enlaces" />
                <ColorField id="dark" label="Oscuro" value={draft.dark} onChange={v => set('dark', v)} hint="Tiñe la noche de la casa" />
                <ColorField id="accent" label="Acento" value={draft.accent} onChange={v => set('accent', v)} hint="Detalles sobre fondo oscuro" />
              </div>
            </section>

            <section className="flex flex-col gap-5" aria-label="Contacto y pie de página">
              <StepHead n={3} title="Contacto y pie de página" />
              <div className="grid gap-5 sm:grid-cols-2">
                <div><label htmlFor="email" className="field-label">Correo de contacto</label><input id="email" type="email" className="field-input" value={draft.contactEmail} onChange={e => set('contactEmail', e.target.value)} /></div>
                <div><label htmlFor="phone" className="field-label">Teléfono</label><input id="phone" className="field-input" value={draft.contactPhone} onChange={e => set('contactPhone', e.target.value)} /></div>
                <div className="sm:col-span-2"><label htmlFor="web" className="field-label">Sitio web</label><input id="web" className="field-input" value={draft.website} onChange={e => set('website', e.target.value)} placeholder="https://" /></div>
                <div className="sm:col-span-2"><label htmlFor="tag" className="field-label">Descripción corta</label><input id="tag" className="field-input" value={draft.tagline} maxLength={200} onChange={e => set('tagline', e.target.value)} /></div>
                <div className="sm:col-span-2"><label htmlFor="foot" className="field-label">Nota del pie de página</label><input id="foot" className="field-input" value={draft.footerNote} maxLength={300} onChange={e => set('footerNote', e.target.value)} /></div>
              </div>
            </section>

            <section className="flex flex-col gap-4" aria-label="Organizaciones configuradas">
              <StepHead n={4} title="Organizaciones configuradas">Cada organización puede tener su propio enlace o dominio. Abre un enlace para verla con su marca.</StepHead>
              <ul className="card divide-y divide-edge px-5">
                {TENANTS.map(t => (
                  <li key={t.slug} className="flex items-center justify-between gap-3 py-3">
                    <BrandLogo brand={t} size="sm" />
                    {tenant.slug === t.slug ? <span className="inline-flex items-center gap-1.5 text-[.85rem] font-semibold text-lamp-favor"><span className="lamp-dot favor" aria-hidden="true" />Activa</span> : <a href={`/?org=${t.slug}`} className="text-link shrink-0 text-[.95rem]">Abrir <span aria-hidden="true">→</span></a>}
                  </li>
                ))}
              </ul>
              <div className="flex flex-wrap items-center gap-3">
                <Button variant="ghost" size="sm" onClick={exportJson}>{copied ? 'Copiado' : 'Copiar configuración (JSON)'}</Button>
                <p className="text-[.82rem] text-mute">Para publicarla con su propio enlace, envía esta configuración y el logo a tu administrador.</p>
              </div>
            </section>
          </div>

          <aside className="lg:sticky lg:top-6" aria-label="Vista previa">
            <div className="card">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-edge px-5 py-3.5 text-sm"><span className="font-semibold text-cream">Vista previa</span><span className="text-mute">Inicio</span></div>
              <div className="p-5"><Preview b={draft} /></div>
              <div className="flex flex-wrap items-center gap-3 px-5 pb-5">
                <Button onClick={save}>{saved ? 'Aplicada' : 'Aplicar marca'}</Button>
                <Button variant="ghost" onClick={() => setDraft(brand)}>Descartar cambios</Button>
              </div>
            </div>
          </aside>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
