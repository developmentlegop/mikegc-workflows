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
    // Next 16 streams the page <title> after hydration, which used to put "HAUS" back over a
    // white-label name. Keep the brand name in front whenever the title changes.
    const keepBrandInTitle = () => {
      const current = document.title;
      const base = current.split(' · ').slice(1).join(' · ') || 'Revisión de contratos';
      const wanted = `${brand.name} · ${base}`;
      if (current !== wanted) document.title = wanted;
    };
    keepBrandInTitle();
    const observer = new MutationObserver(keepBrandInTitle);
    observer.observe(document.head, { subtree: true, childList: true, characterData: true });
    return () => observer.disconnect();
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

/**
 * HAUS wordmark. The A is a gable with a door; the legs assemble on first paint and part on hover.
 * Paths match the wordmark on inhaustech.com (plain SVG); colours follow the active brand.
 */
export function HausWordmark({ className = 'h-7 w-auto', inverted = false, animate = false, title }: { className?: string; inverted?: boolean; animate?: boolean; title?: string }) {
  const ink = inverted ? '#EDE7DA' : 'rgb(var(--ink-900))';
  const gable = 'rgb(var(--brand-500))';
  return (
    <svg viewBox="0 0 2920 810" className={`wm ${animate ? 'wm-anim' : ''} ${className}`} style={{ overflow: 'visible' }} role={title ? 'img' : undefined} aria-label={title} aria-hidden={title ? undefined : true} focusable="false">
      <path d="M0 795V15H168V312H500V15H668V795H500V448H168V795Z" fill={ink} />
      <g className="wm-l"><path className="wm-legL" d="M1105 15 1108 21V455L948 795H738Z" fill={gable} /></g>
      <g className="wm-r"><path className="wm-legR" d="M1105 15 1472 795H1262L1102 455V21Z" fill={gable} /></g>
      <path className="wm-door" d="M1068 795V661H1142V795Z" fill={gable} />
      <path d="M1876 810Q1707 810 1624 722Q1542 635 1542 472V15H1712V467Q1712 563 1748 617Q1785 671 1878 671Q1972 671 2008 617Q2044 563 2044 467V15H2210V472Q2210 635 2128 722Q2046 810 1876 810Z" fill={ink} />
      <path d="M2625 810Q2534 810 2472 786Q2409 761 2370 721Q2332 681 2314 634Q2295 586 2292 540H2448Q2450 576 2470 609Q2490 642 2530 663Q2570 684 2630 684Q2695 684 2726 658Q2758 631 2758 588Q2758 547 2730 521Q2703 495 2658 480L2545 442Q2491 424 2442 398Q2392 371 2360 328Q2328 284 2328 216Q2328 146 2364 98Q2399 50 2462 25Q2524 0 2605 0Q2709 0 2769 35Q2829 70 2856 124Q2884 177 2890 235H2734Q2732 207 2718 182Q2705 156 2676 140Q2647 124 2598 124Q2543 124 2516 147Q2490 170 2490 205Q2490 243 2518 266Q2545 289 2591 305L2704 343Q2759 361 2808 388Q2857 415 2888 460Q2920 504 2920 576Q2920 685 2842 748Q2765 810 2625 810Z" fill={ink} />
    </svg>
  );
}

/** The Counsel: a person whose body is the house's door. HAUS's symbol for the lawyer who decides. */
export function CounselMark({ className = 'h-6 w-auto', color = 'currentColor', door }: { className?: string; color?: string; door?: string }) {
  return (
    <svg viewBox="0 0 120 150" className={className} aria-hidden="true" focusable="false">
      <circle cx="60" cy="26" r="22" fill={color} />
      {door ? (
        <>
          <path d="M8 150 V100 A52 52 0 0 1 112 100 V150 Z" fill={color} />
          <path d="M44 150 V112 A16 16 0 0 1 76 112 V150 Z" fill={door} />
        </>
      ) : (
        <path fillRule="evenodd" d="M8 150 V100 A52 52 0 0 1 112 100 V150 Z M44 150 V112 A16 16 0 0 1 76 112 V150 Z" fill={color} />
      )}
    </svg>
  );
}

export function BrandLogo({ brand, inverted = false, size = 'md', animate = false }: { brand: Brand; inverted?: boolean; size?: 'sm' | 'md'; animate?: boolean }) {
  const h = size === 'sm' ? 'h-7' : 'h-9';
  const isHaus = !brand.logoUrl && brand.name === 'HAUS';
  if (isHaus) return <HausWordmark className={size === 'sm' ? 'h-6 w-auto' : 'h-7 w-auto'} inverted={inverted} animate={animate} title="HAUS" />;
  return (
    <span className="flex min-w-0 items-center gap-2.5">
      {brand.logoUrl ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={brand.logoUrl} alt={brand.showNameWithLogo ? '' : brand.name} className={`${h} w-auto max-w-[160px] object-contain`} />
      ) : (
        <CounselMark className={`${size === 'sm' ? 'h-6' : 'h-7'} w-auto`} color={inverted ? '#EDE7DA' : 'rgb(var(--ink-900))'} />
      )}
      {(brand.showNameWithLogo || !brand.logoUrl) && (
        <span className={`${size === 'sm' ? 'text-lg' : 'text-[22px]'} truncate font-bold tracking-tight ${inverted ? 'text-linen' : 'text-ink-900'}`}>{brand.name}</span>
      )}
    </span>
  );
}
