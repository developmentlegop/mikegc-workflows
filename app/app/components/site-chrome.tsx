'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';
import { Menu, X } from 'lucide-react';
import { BrandLogo, useBrand } from './brand';

const NAV = [
  { href: '/analizar', label: 'Revisar contrato' },
  { href: '/perfil', label: 'Mi perfil' },
  { href: '/ajustes/marca', label: 'Marca' },
];

export function SiteHeader({ cta = true }: { cta?: boolean }) {
  const { brand } = useBrand();
  const path = usePathname();
  const [open, setOpen] = useState(false);
  return (
    <header className="no-print sticky top-0 z-40 bg-white/95 backdrop-blur border-b border-ink-100">
      <div className="container-page flex h-16 items-center justify-between gap-4">
        <Link href="/" className="min-w-0" aria-label={`${brand.name}, inicio`}>
          <BrandLogo brand={brand} />
        </Link>
        <nav className="hidden md:flex items-center gap-7" aria-label="Principal">
          {NAV.map(n => (
            <Link key={n.href} href={n.href}
              className={`text-sm font-medium transition-colors ${path?.startsWith(n.href) ? 'text-brand-600' : 'text-ink-900 hover:text-brand-600'}`}>
              {n.label}
            </Link>
          ))}
          {cta && (
            <Link href="/analizar" className="rounded-full bg-brand-500 px-5 py-2 text-sm font-semibold text-white hover:bg-brand-600 transition-colors">
              Empezar
            </Link>
          )}
        </nav>
        <button className="md:hidden -mr-2 p-2 text-ink-900" onClick={() => setOpen(o => !o)} aria-label={open ? 'Cerrar menú' : 'Abrir menú'} aria-expanded={open}>
          {open ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </div>
      {open && (
        <nav className="md:hidden border-t border-ink-100 bg-white" aria-label="Principal móvil">
          <div className="container-page py-3 flex flex-col">
            {NAV.map(n => (
              <Link key={n.href} href={n.href} onClick={() => setOpen(false)}
                className={`py-3 text-base font-medium ${path?.startsWith(n.href) ? 'text-brand-600' : 'text-ink-900'}`}>
                {n.label}
              </Link>
            ))}
          </div>
        </nav>
      )}
    </header>
  );
}

export function SiteFooter() {
  const { brand } = useBrand();
  return (
    <footer className="no-print bg-ink-900 text-ink-200">
      <div className="container-page py-12 grid gap-10 md:grid-cols-[1.4fr_1fr_1fr]">
        <div className="space-y-4">
          <BrandLogo brand={brand} inverted />
          {brand.tagline && <p className="text-sm leading-relaxed max-w-sm text-ink-200">{brand.tagline}</p>}
          {brand.contactEmail && <a href={`mailto:${brand.contactEmail}`} className="inline-block text-sm text-accent hover:text-white">{brand.contactEmail}</a>}
          {brand.contactPhone && <p className="text-sm">{brand.contactPhone}</p>}
        </div>
        <div>
          <p className="text-sm font-semibold text-white mb-3">Producto</p>
          <ul className="space-y-2 text-sm">
            <li><Link href="/analizar" className="hover:text-white">Revisar un contrato</Link></li>
            <li><Link href="/perfil" className="hover:text-white">Mi perfil</Link></li>
            <li><Link href="/ajustes/marca" className="hover:text-white">Marca de su organización</Link></li>
          </ul>
        </div>
        <div>
          <p className="text-sm font-semibold text-white mb-3">Importante</p>
          <p className="text-sm leading-relaxed">Las revisiones son una guía preliminar y no sustituyen la opinión de un abogado sobre su caso.</p>
          {brand.website && <a href={brand.website} target="_blank" rel="noopener noreferrer" className="mt-3 inline-block text-sm text-accent hover:text-white">{brand.website.replace(/^https?:\/\//, '')}</a>}
        </div>
      </div>
      <div className="border-t border-white/10">
        <div className="container-page py-5 flex flex-col sm:flex-row gap-2 justify-between text-xs text-ink-300">
          <span>© {new Date().getFullYear()} {brand.name}.{brand.footerNote ? ` ${brand.footerNote}` : ''}</span>
          <span>Basado en <a href="https://github.com/open-legal-products/mikegc-workflows" target="_blank" rel="noopener noreferrer" className="underline hover:text-white">MikeGC Workflows</a> (Apache 2.0)</span>
        </div>
      </div>
    </footer>
  );
}
