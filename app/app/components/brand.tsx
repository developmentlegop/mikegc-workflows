'use client';

import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { BRAND_OVERRIDE_KEY, Brand, brandCssVars, cssVarsText, sanitizeBrand } from '../../lib/brand';

interface BrandState {
  brand: Brand;
  tenant: Brand;
  hasOverride: boolean;
  setOverride: (b: Brand | null) => void;
}

const Ctx = createContext<BrandState | null>(null);

function apply(b: Brand) {
  const root = document.documentElement;
  Object.entries(brandCssVars(b)).forEach(([k, val]) => root.style.setProperty(k, val));
}

export function BrandProvider({ tenant, children }: { tenant: Brand; children: React.ReactNode }) {
  const [override, setOverrideState] = useState<Brand | null>(null);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(BRAND_OVERRIDE_KEY);
      if (raw) setOverrideState(sanitizeBrand(JSON.parse(raw), tenant));
    } catch { /* ignore broken storage */ }
  }, [tenant]);

  const brand = override || tenant;

  useEffect(() => {
    apply(brand);
    const base = document.title.split(' | ').slice(1).join(' | ') || 'Revisión de contratos';
    document.title = `${brand.name} | ${base}`;
  }, [brand]);

  const setOverride = useCallback((b: Brand | null) => {
    if (b) {
      const clean = sanitizeBrand(b, tenant);
      localStorage.setItem(BRAND_OVERRIDE_KEY, JSON.stringify(clean));
      localStorage.setItem(`${BRAND_OVERRIDE_KEY}:css`, cssVarsText(clean));
      setOverrideState(clean);
    } else {
      localStorage.removeItem(BRAND_OVERRIDE_KEY);
      localStorage.removeItem(`${BRAND_OVERRIDE_KEY}:css`);
      setOverrideState(null);
    }
  }, [tenant]);

  return <Ctx.Provider value={{ brand, tenant, hasOverride: !!override, setOverride }}>{children}</Ctx.Provider>;
}

export function useBrand(): BrandState {
  const v = useContext(Ctx);
  if (!v) throw new Error('useBrand outside BrandProvider');
  return v;
}

/** LegOp mark: the arc and dot from thelegop.com, drawn in the active brand colours. */
export function LegOpMark({ className = 'h-8 w-8' }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 48" className={className} aria-hidden="true" style={{ overflow: 'visible' }}>
      <path d="M11 39 Q11 13 34 13" fill="none" stroke="rgb(var(--brand-500))" strokeWidth="6.5" strokeLinecap="round" />
      <circle cx="38.5" cy="13" r="5.5" fill="currentColor" />
    </svg>
  );
}

export function BrandLogo({ brand, inverted = false, size = 'md' }: { brand: Brand; inverted?: boolean; size?: 'sm' | 'md' }) {
  const h = size === 'sm' ? 'h-7' : 'h-9';
  const text = size === 'sm' ? 'text-lg' : 'text-[22px]';
  const isLegOp = !brand.logoUrl && brand.name === 'LegOp';
  return (
    <span className="flex items-center gap-2.5 min-w-0">
      {brand.logoUrl ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={brand.logoUrl} alt={brand.showNameWithLogo ? '' : brand.name} className={`${h} w-auto max-w-[160px] object-contain`} />
      ) : (
        <LegOpMark className={`${h} w-auto ${inverted ? 'text-white' : 'text-ink-900'}`} />
      )}
      {(brand.showNameWithLogo || !brand.logoUrl) && (
        <span className={`${text} font-semibold tracking-tight truncate ${inverted ? 'text-white' : 'text-ink-900'}`}>
          {isLegOp ? (<>Leg<span className={inverted ? 'text-accent' : 'text-brand-500'}>Op</span></>) : brand.name}
        </span>
      )}
    </span>
  );
}
