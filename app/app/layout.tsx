import type { Metadata, Viewport } from 'next';
import { cookies, headers } from 'next/headers';
import { Instrument_Sans } from 'next/font/google';
import './globals.css';
import { BRAND_OVERRIDE_KEY, ORG_COOKIE, cssVarsText, getTenant, tenantForHost } from '../lib/brand';
import { BrandProvider } from './components/brand';

// Instrument Sans is the typeface inhaustech.com ships; next/font self-hosts it at build time.
const haus = Instrument_Sans({ subsets: ['latin'], weight: ['400', '500', '600', '700'], variable: '--font-haus', display: 'swap' });

// Next 16: headers() and cookies() are async.
async function activeTenant() {
  const [h, c] = await Promise.all([headers(), cookies()]);
  return tenantForHost(h.get('host')) || getTenant(c.get(ORG_COOKIE)?.value);
}

/** Absolute origin of this request (behind Railway's proxy), so og:image is not resolved against localhost. */
async function requestOrigin(): Promise<URL | undefined> {
  const h = await headers();
  const host = (h.get('x-forwarded-host') || h.get('host') || '').split(',')[0].trim();
  if (!host || /^(localhost|127\.|0\.0\.0\.0)/.test(host)) return undefined;
  const proto = (h.get('x-forwarded-proto') || 'https').split(',')[0].trim();
  try { return new URL(`${proto === 'http' ? 'http' : 'https'}://${host}`); } catch { return undefined; }
}

export async function generateMetadata(): Promise<Metadata> {
  const t = await activeTenant();
  const isDefault = t.slug === 'haus';
  const title = `${t.name} · Revisión de contratos`;
  const description = isDefault
    ? 'HAUS revisa tu contrato desde tu lado de la mesa: la cláusula, la regla detrás de cada punto y lo que tu abogado debe decidir.'
    : `Revisión preliminar de contratos de ${t.name}, desde el lado de quien firma.`;
  return {
    metadataBase: await requestOrigin(),
    title,
    description,
    icons: t.logoUrl ? { icon: t.logoUrl } : { icon: [{ url: '/favicon.svg', type: 'image/svg+xml' }], apple: '/apple-touch-icon.png' },
    openGraph: {
      title, description, siteName: t.name, locale: 'es_GT', type: 'website',
      ...(isDefault ? { images: [{ url: '/og.png', width: 1200, height: 630, alt: 'HAUS · Revisión de contratos' }] } : {}),
    },
    twitter: isDefault ? { card: 'summary_large_image', title, description, images: ['/og.png'] } : undefined,
  };
}

export const viewport: Viewport = { themeColor: '#EDE7DA' };

// Applies a brand saved in this browser before first paint, so there is no flash of the default colours.
const overrideScript = `try{var b=localStorage.getItem('${BRAND_OVERRIDE_KEY}:css');if(b){b.split(';').forEach(function(p){var i=p.indexOf(':');if(i>0)document.documentElement.style.setProperty(p.slice(0,i),p.slice(i+1))})}}catch(e){}`;

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const tenant = await activeTenant();
  return (
    <html lang="es" className={haus.variable} style={Object.fromEntries(cssVarsText(tenant).split(';').filter(p => p.includes(':')).map(p => p.split(':'))) as any}>
      <head>
        <script dangerouslySetInnerHTML={{ __html: overrideScript }} />
      </head>
      <body className="min-h-screen font-sans">
        <a href="#contenido" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:bg-ink-900 focus:px-4 focus:py-3 focus:font-semibold focus:text-linen">Saltar al contenido</a>
        <BrandProvider tenant={tenant}>{children}</BrandProvider>
      </body>
    </html>
  );
}
