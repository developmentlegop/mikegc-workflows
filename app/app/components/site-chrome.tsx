'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { BrandLogo, useBrand } from './brand';

const NAV = [
  { href: '/', label: 'Revisar', match: (p: string) => p === '/' || p.startsWith('/analizar') },
  { href: '/perfil', label: 'Mi perfil', match: (p: string) => p.startsWith('/perfil') },
  { href: '/ajustes/marca', label: 'Marca', match: (p: string) => p.startsWith('/ajustes') },
];

const host = (url: string) => url.replace(/^https?:\/\//, '').replace(/\/$/, '');

/** The app bar: the brand, a way back to the organisation's site, and three places. Nothing to sell. */
export function SiteHeader() {
  const { brand } = useBrand();
  const path = usePathname() || '/';
  const [open, setOpen] = useState(false);
  useEffect(() => setOpen(false), [path]);
  return (
    <header className="no-print relative z-40">
      <div className="wrap flex items-center gap-x-5 py-4">
        <Link href="/" className="inline-flex min-h-[44px] min-w-0 items-center" aria-label={`${brand.name}, nueva revisión`}>
          <BrandLogo brand={brand} animate />
        </Link>
        {brand.website && (
          <a href={brand.website} className="hidden min-h-[44px] items-center gap-1.5 border-l border-edge pl-5 text-[.875rem] text-mute hover:text-cream sm:inline-flex">
            <span aria-hidden="true">←</span> {host(brand.website)}
          </a>
        )}
        <nav className="ml-auto hidden items-center gap-1 md:flex" aria-label="Principal">
          {NAV.map(n => {
            const here = n.match(path);
            return (
              <Link key={n.href} href={n.href} aria-current={here ? 'page' : undefined}
                className={`inline-flex min-h-[44px] items-center rounded-full px-4 text-[.9375rem] ${here ? 'bg-night-3 font-semibold text-cream shadow-[inset_0_0_0_1px_rgb(239_232_218/.16)]' : 'text-cream-soft hover:text-cream'}`}>
                {n.label}
              </Link>
            );
          })}
        </nav>
        <button type="button" className="btn-quiet ml-auto md:hidden"
          onClick={() => setOpen(o => !o)} aria-expanded={open} aria-controls="menu-movil">
          <svg width="16" height="12" viewBox="0 0 16 12" aria-hidden="true">
            {open
              ? <path d="M2 1l12 10M14 1L2 11" stroke="currentColor" strokeWidth="2" />
              : <><rect width="16" height="2" rx="1" fill="currentColor" /><rect y="5" width="16" height="2" rx="1" fill="currentColor" /><rect y="10" width="16" height="2" rx="1" fill="currentColor" /></>}
          </svg>
          {open ? 'Cerrar' : 'Menú'}
        </button>
      </div>
      {open && (
        <nav id="menu-movil" className="absolute inset-x-0 top-full border-y border-edge bg-night-2 md:hidden" aria-label="Principal móvil">
          <ul className="wrap flex flex-col py-2">
            {NAV.map(n => (
              <li key={n.href} className="border-b border-edge last:border-0">
                <Link href={n.href} aria-current={n.match(path) ? 'page' : undefined}
                  className={`flex min-h-[52px] items-center justify-between text-lg font-semibold ${n.match(path) ? 'text-glow' : 'text-cream'}`}>
                  {n.label}<span aria-hidden="true">→</span>
                </Link>
              </li>
            ))}
            {brand.website && (
              <li><a href={brand.website} className="flex min-h-[52px] items-center gap-2 text-[.95rem] text-mute"><span aria-hidden="true">←</span> Volver a {host(brand.website)}</a></li>
            )}
          </ul>
        </nav>
      )}
    </header>
  );
}

/** A quiet footer: the legal note, the contact, and the open-source credit (Apache 2.0). */
export function SiteFooter() {
  const { brand } = useBrand();
  const owner = brand.legalName || brand.name;
  return (
    <footer className="no-print mt-16 border-t border-edge text-[.875rem] text-mute">
      <div className="wrap grid gap-5 py-8 lg:grid-cols-[minmax(0,1fr)_auto] lg:gap-16">
        <p className="max-w-[72ch] leading-relaxed">
          {brand.footerNote || `${brand.name} es una herramienta tecnológica y no sustituye la asesoría de un abogado. Cada revisión es información de apoyo que una persona con criterio legal debe revisar antes de tomar cualquier decisión.`}
        </p>
        <div className="flex flex-col gap-1.5 lg:items-end lg:text-right">
          <span className="flex flex-wrap gap-x-4 gap-y-1 lg:justify-end">
            {brand.contactEmail && <a href={`mailto:${brand.contactEmail}`} className="text-cream-soft underline decoration-edge underline-offset-[3px] hover:text-cream">{brand.contactEmail}</a>}
            {brand.contactPhone && <span>{brand.contactPhone}</span>}
            {brand.website && <a href={brand.website} className="text-cream-soft underline decoration-edge underline-offset-[3px] hover:text-cream">{host(brand.website)}</a>}
          </span>
          <span>© {new Date().getFullYear()} {owner}. Incluye <a href="https://github.com/open-legal-products/mikegc-workflows" target="_blank" rel="noopener noreferrer" className="underline underline-offset-2 hover:text-cream">MikeGC Workflows</a>, licencia Apache 2.0.</span>
        </div>
      </div>
    </footer>
  );
}
