'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { Archive, BarChart3, Building2, ChevronDown, FileCheck2, FilePlus2, Folder, Home, Inbox, Library, Lightbulb, MessageSquare, SlidersHorizontal, Table2, Tag } from 'lucide-react';
import { TENANTS } from '../../lib/brand';
import { FOOT, NAV, NavItem } from '../../lib/modules';
import { initials } from '../../lib/company';
import { useBrand } from './brand';
import { useCompany } from './use-company';

const ICONS: Record<string, any> = { home: Home, 'file-check': FileCheck2, archive: Archive, table: Table2, 'file-plus': FilePlus2, library: Library, inbox: Inbox, message: MessageSquare, folder: Folder, bulb: Lightbulb, chart: BarChart3, building: Building2, sliders: SlidersHorizontal, tag: Tag };

function Item({ item, path }: { item: NavItem; path: string }) {
  const Icon = ICONS[item.icon] || Home;
  const current = item.href === '/' ? path === '/' : path === item.href || path.startsWith(item.href + '/');
  return (
    <Link href={item.href} className={`nav-item${item.soon ? ' soon' : ''}`} aria-current={current ? 'page' : undefined}>
      <Icon className="i" aria-hidden />
      <span>{item.label}</span>
      {item.soon && <span className="soon-tag">Pronto</span>}
    </Link>
  );
}

export function HausMark({ light = true, className = '' }: { light?: boolean; className?: string }) {
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={light ? '/logos/haus-wordmark-light.svg' : '/logos/haus-wordmark.svg'} alt="HAUS" className={className} style={{ height: 18, width: 'auto' }} />;
}

function Workspace() {
  const { brand } = useBrand();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  // The switcher only makes sense with more than one workspace configured.
  const multi = TENANTS.length > 1;
  useEffect(() => {
    if (!open) return;
    const close = (e: MouseEvent) => { if (!ref.current?.contains(e.target as Node)) setOpen(false); };
    const esc = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false); };
    document.addEventListener('mousedown', close); document.addEventListener('keydown', esc);
    return () => { document.removeEventListener('mousedown', close); document.removeEventListener('keydown', esc); };
  }, [open]);
  return (
    <div ref={ref} style={{ position: 'relative' }}>
      <button type="button" className="ws" aria-haspopup={multi ? 'true' : undefined} aria-expanded={multi ? open : undefined} onClick={() => multi && setOpen(o => !o)} style={multi ? undefined : { cursor: 'default' }}>
        <span className="ws-logo" style={{ background: brand.logoUrl ? 'transparent' : 'var(--brand)', color: 'var(--brand-ink)' }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          {brand.logoUrl ? <img src={brand.logoUrl} alt="" width={32} height={32} /> : <span style={{ fontWeight: 700, fontSize: 13 }}>{initials(brand.name)}</span>}
        </span>
        <span className="ws-name">{brand.name}<small>Legal · {brand.tagline || 'Espacio de trabajo'}</small></span>
        {multi && <ChevronDown className="i i-sm" aria-hidden />}
      </button>
      {multi && open && (
        <div className="card" style={{ position: 'absolute', top: 'calc(100% + 6px)', left: 0, right: 0, zIndex: 40, padding: 6, color: 'var(--ink)' }}>
          <p className="t-small" style={{ padding: '6px 10px' }}>Cambiar de espacio</p>
          {TENANTS.map(t => (
            <a key={t.slug} href={`/?org=${t.slug}`} className="nav-item" style={{ color: 'var(--ink)' }} aria-current={t.slug === brand.slug ? 'true' : undefined}>
              {t.name}
            </a>
          ))}
        </div>
      )}
    </div>
  );
}

export function AppShell({ crumbs, actions, children }: { crumbs?: React.ReactNode; actions?: React.ReactNode; children: React.ReactNode }) {
  const path = usePathname() || '/';
  const company = useCompany();
  return (
    <div className="app">
      <aside className="side" aria-label="Navegación principal">
        <div className="side-head"><Workspace /></div>
        <nav className="side-nav" aria-label="Módulos">
          {NAV.map((g, i) => (
            <div key={i} style={{ display: 'contents' }}>
              {g.label && <p className="nav-label">{g.label}</p>}
              {g.items.map(it => <Item key={it.href} item={it} path={path} />)}
            </div>
          ))}
        </nav>
        <div className="side-foot">
          <nav className="side-nav" aria-label="Empresa y cuenta">
            {FOOT.map(it => <Item key={it.href} item={it} path={path} />)}
          </nav>
          <div className="me"><span className="av">{initials(company.reviewer)}</span><span>{company.reviewer}<small>{company.reviewerRole || 'Legal'}</small></span></div>
          <div style={{ padding: '0 4px' }}><HausMark /></div>
        </div>
      </aside>
      <div className="main">
        <header className="topbar">
          <div className="crumbs">{crumbs}</div>
          {actions && <div className="btn-group" style={{ marginLeft: 'auto' }}>{actions}</div>}
        </header>
        <main id="contenido" className="content">{children}</main>
      </div>
    </div>
  );
}
