import type { Metadata } from 'next';
import { cookies, headers } from 'next/headers';
import { Poppins } from 'next/font/google';
import './globals.css';
import { BRAND_OVERRIDE_KEY, ORG_COOKIE, cssVarsText, getTenant, tenantForHost } from '../lib/brand';
import { BrandProvider } from './components/brand';

const poppins = Poppins({ subsets: ['latin'], weight: ['400', '500', '600', '700'], variable: '--font-poppins', display: 'swap' });

function activeTenant() {
  return tenantForHost(headers().get('host')) || getTenant(cookies().get(ORG_COOKIE)?.value);
}

export function generateMetadata(): Metadata {
  const t = activeTenant();
  return {
    title: `${t.name} | Revisión de contratos`,
    description: 'Revise un contrato desde su lado de la mesa: riesgos, qué negociar y qué vigilar.',
    icons: t.logoUrl ? { icon: t.logoUrl } : { icon: '/favicon.svg' },
    openGraph: { title: `${t.name} | Revisión de contratos`, siteName: t.name, locale: 'es_GT', type: 'website' },
  };
}

// Applies a brand saved in this browser before first paint, so there is no flash of the default colours.
const overrideScript = `try{var b=localStorage.getItem('${BRAND_OVERRIDE_KEY}:css');if(b){b.split(';').forEach(function(p){var i=p.indexOf(':');if(i>0)document.documentElement.style.setProperty(p.slice(0,i),p.slice(i+1))})}}catch(e){}`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const tenant = activeTenant();
  return (
    <html lang="es" className={poppins.variable} style={Object.fromEntries(cssVarsText(tenant).split(';').filter(p => p.includes(':')).map(p => p.split(':'))) as any}>
      <head>
        <script dangerouslySetInnerHTML={{ __html: overrideScript }} />
      </head>
      <body className="min-h-screen bg-white font-sans antialiased">
        <BrandProvider tenant={tenant}>{children}</BrandProvider>
      </body>
    </html>
  );
}
