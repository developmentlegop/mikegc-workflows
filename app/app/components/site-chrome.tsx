'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { BrandLogo, CounselMark, useBrand } from './brand';

const NAV = [
  { href: '/analizar', label: 'Revisar un contrato' },
  { href: '/perfil', label: 'Mi perfil' },
  { href: '/ajustes/marca', label: 'Marca' },
];

export function SiteHeader({ cta = true }: { cta?: boolean }) {
  const { brand } = useBrand();
  const path = usePathname();
  const [open, setOpen] = useState(false);
  useEffect(() => setOpen(false), [path]);
  return (
    <header className="no-print relative z-40 bg-linen">
      <div className="container-page flex flex-wrap items-center gap-x-7 gap-y-3 py-4">
        <Link href="/" className="mr-auto inline-flex min-h-[44px] min-w-0 items-center" aria-label={`${brand.name}, inicio`}>
          <BrandLogo brand={brand} animate />
        </Link>
        <nav className="hidden items-center gap-6 md:flex" aria-label="Principal">
          {NAV.map(n => {
            const here = path?.startsWith(n.href);
            return (
              <Link key={n.href} href={n.href} aria-current={here ? 'page' : undefined}
                className={`inline-flex min-h-[44px] items-center text-[1rem] text-ink-900 no-underline hover:text-signal-deep ${here ? 'shadow-[inset_0_-2px_0_rgb(var(--brand-500))]' : ''}`}>
                {n.label}
              </Link>
            );
          })}
        </nav>
        {cta && (
          <Link href="/analizar" className="btn btn-sm hidden rounded-full md:inline-flex">Revisar un contrato</Link>
        )}
        <button type="button" className="btn-outline inline-flex min-h-[44px] items-center gap-2 rounded-full px-4 text-[.95rem] font-semibold md:hidden"
          onClick={() => setOpen(o => !o)} aria-expanded={open} aria-controls="menu-movil">
          <svg width="18" height="14" viewBox="0 0 18 14" aria-hidden="true">
            {open
              ? <path d="M2 1l14 12M16 1L2 13" stroke="currentColor" strokeWidth="2" />
              : <><rect width="18" height="2" fill="currentColor" /><rect y="6" width="18" height="2" fill="currentColor" /><rect y="12" width="18" height="2" fill="currentColor" /></>}
          </svg>
          {open ? 'Cerrar' : 'Menú'}
        </button>
      </div>
      {open && (
        <nav id="menu-movil" className="border-t border-line bg-linen md:hidden" aria-label="Principal móvil">
          <ul className="container-page flex flex-col py-2">
            {NAV.map(n => (
              <li key={n.href} className="border-b border-rule last:border-0">
                <Link href={n.href} className={`flex min-h-[52px] items-center justify-between text-lg font-semibold ${path?.startsWith(n.href) ? 'text-signal-deep' : 'text-ink-900'}`}>
                  {n.label}<span aria-hidden="true">→</span>
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      )}
    </header>
  );
}

export function SiteFooter() {
  const { brand } = useBrand();
  const owner = brand.legalName || brand.name;
  return (
    <footer className="no-print border-t border-line bg-linen text-[.95rem]">
      <div className="container-page pb-10 pt-16">
        <div className="grid gap-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.8fr)]">
          <div className="flex max-w-[36ch] flex-col gap-3.5">
            <div className="flex items-end gap-3">
              {!brand.logoUrl && brand.name === 'HAUS' && <CounselMark className="h-[30px] w-auto" color="rgb(var(--ink-900))" />}
              <BrandLogo brand={brand} size="sm" />
            </div>
            {brand.tagline && <p className="text-[.9rem] leading-relaxed text-body">{brand.tagline}</p>}
            {brand.contactEmail && <a href={`mailto:${brand.contactEmail}`} className="self-start text-ink-900 underline underline-offset-[3px] hover:text-signal-deep">{brand.contactEmail}</a>}
            {brand.contactPhone && <p className="text-body">{brand.contactPhone}</p>}
          </div>
          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3">
            <div>
              <p className="mb-3 font-semibold">Producto</p>
              <ul className="flex flex-col gap-0.5">
                <li><Link href="/analizar" className="inline-flex min-h-[32px] items-center hover:underline">Revisar un contrato</Link></li>
                <li><Link href="/#como-funciona" className="inline-flex min-h-[32px] items-center hover:underline">Cómo funciona</Link></li>
              </ul>
            </div>
            <div>
              <p className="mb-3 font-semibold">Tu cuenta</p>
              <ul className="flex flex-col gap-0.5">
                <li><Link href="/perfil" className="inline-flex min-h-[32px] items-center hover:underline">Mi perfil</Link></li>
                <li><Link href="/ajustes/marca" className="inline-flex min-h-[32px] items-center hover:underline">Marca de tu organización</Link></li>
              </ul>
            </div>
            {brand.website && (
              <div>
                <p className="mb-3 font-semibold">{brand.name}</p>
                <ul className="flex flex-col gap-0.5">
                  <li><a href={brand.website} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-[32px] items-center hover:underline">{brand.website.replace(/^https?:\/\//, '').replace(/\/$/, '')}</a></li>
                </ul>
              </div>
            )}
          </div>
        </div>
        <div className="mt-14 grid gap-4 border-t border-line pt-6 text-[.875rem] leading-relaxed text-body lg:grid-cols-[minmax(0,1fr)_auto] lg:gap-16">
          <p className="max-w-[68ch]">
            {brand.footerNote || `${brand.name} es una herramienta tecnológica y no sustituye la asesoría de un abogado. Cada revisión es información de apoyo que una persona con criterio legal debe revisar antes de tomar cualquier decisión.`}
          </p>
          <div className="flex flex-col gap-1 lg:text-right">
            <span>© {new Date().getFullYear()} {owner}. Todos los derechos reservados.</span>
            <span className="text-muted">Incluye <a href="https://github.com/open-legal-products/mikegc-workflows" target="_blank" rel="noopener noreferrer" className="underline underline-offset-2 hover:text-ink-900">MikeGC Workflows</a>, licencia Apache 2.0.</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
