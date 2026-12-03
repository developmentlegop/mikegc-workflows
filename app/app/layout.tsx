import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'LegOp | Análisis Legal Inteligente',
  description: 'Transforme la revisión de contratos con inteligencia artificial. Identifique riesgos, extraiga obligaciones y acelere su práctica legal en Guatemala y Latinoamérica.',
  keywords: ['legal', 'IA', 'contratos', 'análisis', 'flujos de trabajo', 'Guatemala', 'Latinoamérica', 'LegOp', 'Claude AI'],
  authors: [{ name: 'LegOp', url: 'https://thelegop.com' }],
  openGraph: {
    title: 'LegOp | Análisis Legal Inteligente',
    description: 'Transforme la revisión de contratos con inteligencia artificial. Potenciado por Claude AI.',
    url: 'https://thelegop.com',
    siteName: 'LegOp',
    locale: 'es_GT',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'LegOp | Análisis Legal Inteligente',
    description: 'Transforme la revisión de contratos con inteligencia artificial. Potenciado por Claude AI.',
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="es">
      <head>
        <link rel="icon" href="/favicon.svg" type="image/svg+xml" />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet" />
      </head>
      <body className="min-h-screen bg-white antialiased">
        {children}
      </body>
    </html>
  );
}
