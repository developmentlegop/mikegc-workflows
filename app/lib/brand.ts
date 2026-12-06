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

export const DEFAULT_BRAND: Brand = {
  slug: 'haus',
  name: 'HAUS',
  logoUrl: '',
  showNameWithLogo: true,
  primary: '#F0592A',
  dark: '#2A1A14',
  accent: '#86D3A3',
  tagline: 'HAUS es el asistente legal y comercial para empresas que trabajan con abogados in-house y fraccionales.',
  contactEmail: 'info@thelegop.com',
  contactPhone: '',
  website: 'https://inhaustech.com',
  footerNote: '',
  legalName: 'Legal Innovations Inc.',
};

/** Example second tenant, reachable with ?org=morales. Shows how a firm gets its own brand. */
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
    tagline: 'Abogados corporativos e inmobiliarios en Ciudad de Guatemala.',
    contactEmail: 'contacto@moralesasociados.example',
    contactPhone: '+502 2200 0000',
    website: '',
    footerNote: 'Revisión preliminar. Para una opinión formal, agende una consulta con nuestro equipo.',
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
/** HAUS paper: neutrals are mixed toward it so greys stay warm, whatever the tenant's dark colour. */
const PAPER: [number, number, number] = [246, 242, 234];

/** CSS custom properties (space-separated RGB, for Tailwind's <alpha-value>). */
export function brandCssVars(b: Brand): Record<string, string> {
  const p = hexToRgb(b.primary);
  const d = hexToRgb(b.dark);
  const a = hexToRgb(b.accent);
  const s = (c: [number, number, number]) => c.join(' ');
  const night = mix(d, BLACK, 0.55);
  return {
    '--brand-50': s(mix(p, WHITE, 0.94)),
    '--brand-100': s(mix(p, WHITE, 0.87)),
    '--brand-200': s(mix(p, WHITE, 0.72)),
    '--brand-300': s(mix(p, WHITE, 0.5)),
    '--brand-400': s(mix(p, WHITE, 0.25)),
    '--brand-500': s(p),
    '--brand-600': s(mix(p, BLACK, 0.12)),
    '--brand-700': s(mix(p, BLACK, 0.25)),
    '--ink-50': s(mix(d, PAPER, 0.95)),
    '--ink-100': s(mix(d, PAPER, 0.9)),
    '--ink-200': s(mix(d, PAPER, 0.78)),
    '--ink-300': s(mix(d, PAPER, 0.6)),
    '--ink-400': s(mix(d, PAPER, 0.45)),
    '--ink-500': s(mix(d, PAPER, 0.3)),
    '--ink-600': s(mix(d, PAPER, 0.15)),
    '--ink-700': s(mix(d, PAPER, 0.08)),
    '--ink-800': s(mix(d, PAPER, 0.04)),
    '--ink-900': s(d),
    '--ink-950': s(mix(d, BLACK, 0.3)),
    '--accent': s(a),
    // Text on the primary colour: dark ink when it reads better than white (HAUS orange takes walnut text).
    '--on-brand': s(contrast(p, WHITE) >= contrast(p, NIGHT_INK) ? WHITE : NIGHT_INK),
    // The night: the tenant's dark colour taken down toward black.
    '--night': s(night),
    '--night-2': s(mix(d, BLACK, 0.4)),
    '--night-3': s(mix(d, BLACK, 0.22)),
    '--night-4': s(mix(d, CREAM, 0.08)),
    // The primary as it can be read on the night (links, focus, active marks): lightened until AA.
    '--glow': s(readableOn(p, night)),
  };
}

const CREAM: [number, number, number] = [239, 232, 218];
const NIGHT_INK: [number, number, number] = [26, 14, 8];
/** Lightens a colour toward cream until it reaches 4.5:1 on the background. */
function readableOn(c: [number, number, number], bg: [number, number, number]): [number, number, number] {
  for (let t = 0; t <= 1.0001; t += 0.05) { const m = mix(c, CREAM, t); if (contrast(m, bg) >= 4.5) return m; }
  return CREAM;
}

export function cssVarsText(b: Brand): string {
  return Object.entries(brandCssVars(b)).map(([k, v]) => `${k}:${v}`).join(';');
}
