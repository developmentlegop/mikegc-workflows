// White-label brand configuration.
// Tenants live in TENANTS (versioned with the code). A browser can also hold a local override
// (set from /ajustes/marca) so a sales demo can show a prospect its own brand instantly.

export interface Brand {
  slug: string;
  name: string;
  /** Image URL or data: URL. Empty means the built-in HAUS wordmark. */
  logoUrl: string;
  showNameWithLogo: boolean;
  primary: string; // buttons, links
  dark: string; // headers, hero, footer
  accent: string; // highlights on dark backgrounds
  tagline: string;
  contactEmail: string;
  contactPhone: string;
  website: string;
  footerNote: string;
  /** Company that owns the product, shown in the copyright line. Defaults to the brand name. */
  legalName?: string;
  /** Hostnames that resolve to this tenant (custom domains). */
  domains?: string[];
}

/** Default workspace: Altamira Pagos, the fictional example company of Mau's mockups. */
export const DEFAULT_BRAND: Brand = {
  slug: 'haus',
  name: 'Altamira Pagos',
  logoUrl: '',
  showNameWithLogo: true,
  primary: '#0F5E4C',
  dark: '#10241F',
  accent: '#B9D3CB',
  tagline: 'Empresa de ejemplo',
  contactEmail: '',
  contactPhone: '',
  website: '',
  footerNote: '',
  legalName: 'Legal Innovations Inc.',
};

/** Example second workspace, reachable with ?org=morales. Shows how another company gets its own colours. */
export const TENANTS: Brand[] = [
  DEFAULT_BRAND,
  {
    slug: 'morales',
    name: 'Morales & Asociados',
    logoUrl: '/tenants/morales.svg',
    showNameWithLogo: true,
    primary: '#0F766E',
    dark: '#1C2B28',
    accent: '#E7C873',
    tagline: 'Empresa de ejemplo',
    contactEmail: '',
    contactPhone: '',
    website: '',
    footerNote: '',
  },
];

export const ORG_COOKIE = 'haus_org';
export const BRAND_OVERRIDE_KEY = 'haus.brand.override.v1';
/** Slugs that mean "the default brand" in ?org= links (legop kept so old demo links still work). */
export const DEFAULT_SLUGS = ['haus', 'legop'];

export function getTenant(slug: string | undefined | null): Brand {
  return TENANTS.find(t => t.slug === slug) || DEFAULT_BRAND;
}

export function tenantForHost(host: string | undefined | null): Brand | undefined {
  if (!host) return undefined;
  const h = host.toLowerCase().split(':')[0];
  return TENANTS.find(t => t.domains?.includes(h));
}

const HEX = /^#[0-9a-fA-F]{6}$/;
const clip = (v: unknown, n: number) => (typeof v === 'string' ? v.trim().slice(0, n) : '');

export function sanitizeBrand(raw: any, base: Brand = DEFAULT_BRAND): Brand {
  const b = raw && typeof raw === 'object' ? raw : {};
  const logo = clip(b.logoUrl, 400000);
  const safeLogo = logo === '' || logo.startsWith('data:image/') || logo.startsWith('https://') || logo.startsWith('/') ? logo : base.logoUrl;
  return {
    slug: clip(b.slug, 40) || base.slug,
    name: clip(b.name, 60) || base.name,
    logoUrl: safeLogo,
    showNameWithLogo: typeof b.showNameWithLogo === 'boolean' ? b.showNameWithLogo : base.showNameWithLogo,
    primary: HEX.test(b.primary) ? b.primary : base.primary,
    dark: HEX.test(b.dark) ? b.dark : base.dark,
    accent: HEX.test(b.accent) ? b.accent : base.accent,
    tagline: typeof b.tagline === 'string' ? clip(b.tagline, 200) : base.tagline,
    contactEmail: typeof b.contactEmail === 'string' ? clip(b.contactEmail, 120) : base.contactEmail,
    contactPhone: typeof b.contactPhone === 'string' ? clip(b.contactPhone, 40) : base.contactPhone,
    website: typeof b.website === 'string' ? clip(b.website, 200) : base.website,
    footerNote: typeof b.footerNote === 'string' ? clip(b.footerNote, 300) : base.footerNote,
    // A renamed brand (a firm's own) must not inherit the default company's copyright line.
    legalName: typeof b.legalName === 'string' ? clip(b.legalName, 80) : clip(b.name, 60) && clip(b.name, 60) !== base.name ? '' : base.legalName,
  };
}

// ---------- colour scale ----------

function hexToRgb(hex: string): [number, number, number] {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function mix(a: [number, number, number], b: [number, number, number], t: number): [number, number, number] {
  return [0, 1, 2].map(i => Math.round(a[i] + (b[i] - a[i]) * t)) as [number, number, number];
}

const WHITE: [number, number, number] = [255, 255, 255];

function luminance([r, g, b]: [number, number, number]): number {
  const f = (c: number) => { const v = c / 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); };
  return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
}
const contrast = (a: [number, number, number], b: [number, number, number]) => {
  const [x, y] = [luminance(a), luminance(b)].sort((m, n) => n - m);
  return (x + 0.05) / (y + 0.05);
};
const BLACK: [number, number, number] = [0, 0, 0];

const hex = (c: [number, number, number]) => '#' + c.map(v => v.toString(16).padStart(2, '0')).join('');

/** Darkens a colour until it reaches the contrast asked for against a background. */
function darkenUntil(c: [number, number, number], bg: [number, number, number], ratio: number): [number, number, number] {
  for (let t = 0; t <= 1.0001; t += 0.05) { const m = mix(c, BLACK, t); if (contrast(m, bg) >= ratio) return m; }
  return BLACK;
}

/**
 * Workspace theme as the CSS variables of haus-ui.css (spec 01 §3, deriveTheme). Only brand tokens change.
 * Meaning colours (ok, warn, bad, info) are fixed in haus-ui.css and never take the company colour.
 */
export function brandCssVars(b: Brand): Record<string, string> {
  const p = hexToRgb(b.primary);
  const d = hexToRgb(b.dark);
  const surface = mix(d, WHITE, 0.955);
  const brand = darkenUntil(p, WHITE, 3.2);
  const ink = darkenUntil(mix(d, BLACK, 0.1), surface, 12);
  return {
    '--brand': hex(brand),
    '--brand-ink': contrast(brand, WHITE) >= 4.5 ? '#FFFFFF' : hex(ink),
    '--brand-strong': hex(d),
    '--brand-soft': hex(mix(p, WHITE, 0.89)),
    '--brand-line': hex(mix(p, WHITE, 0.7)),
    '--on-strong': contrast(d, WHITE) >= 4.5 ? '#FFFFFF' : hex(ink),
    '--on-strong-2': contrast(d, WHITE) >= 4.5 ? hex(mix(d, WHITE, 0.72)) : hex(mix(ink, WHITE, 0.25)),
    '--ink': hex(ink),
    '--ink-2': hex(darkenUntil(mix(d, WHITE, 0.18), surface, 7.5)),
    '--muted': hex(darkenUntil(mix(d, WHITE, 0.38), surface, 4.8)),
    '--surface': hex(surface),
    '--surface-2': hex(mix(d, WHITE, 0.93)),
    '--line': hex(mix(d, WHITE, 0.82)),
    '--line-soft': hex(mix(d, WHITE, 0.89)),
  };
}

export function cssVarsText(b: Brand): string {
  return Object.entries(brandCssVars(b)).map(([k, v]) => `${k}:${v}`).join(';');
}
