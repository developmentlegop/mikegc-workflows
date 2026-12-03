import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'LegOp | Flujos de Trabajo Legales',
  description: 'Plataforma de flujos de trabajo legales impulsada por IA para firmas de abogados y departamentos legales. Consultoría en operaciones y tecnología legal.',
  keywords: ['legal', 'IA', 'contratos', 'flujos de trabajo', 'Guatemala', 'Latinoamérica', 'LegOp'],
  authors: [{ name: 'LegOp', url: 'https://thelegop.com' }],
  openGraph: {
    title: 'LegOp | Flujos de Trabajo Legales',
    description: 'Plataforma de flujos de trabajo legales impulsada por IA',
    url: 'https://thelegop.com',
    siteName: 'LegOp',
    locale: 'es_GT',
    type: 'website',
  },
};

function LegOpLogo({ className = "h-10 w-10" }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 48 48"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-label="LegOp"
    >
      <path
        d="M11 39 Q11 13 34 13"
        fill="none"
        stroke="#2563eb"
        strokeWidth="6.5"
        strokeLinecap="round"
      />
      <circle cx="38.5" cy="13" r="5.5" fill="#121a3a" />
    </svg>
  );
}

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
        <link href="https://fonts.googleapis.com/css2?family=Poppins:wght@400;500;600;700&display=swap" rel="stylesheet" />
      </head>
      <body className="min-h-screen bg-white font-sans">
        <nav className="bg-white border-b border-legop-200 sticky top-0 z-50">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex justify-between items-center h-16">
              <a href="/" className="flex items-center space-x-2">
                <LegOpLogo className="h-9 w-9" />
                <span className="text-xl font-semibold text-legop-900 tracking-tight">
                  LegOp
                </span>
              </a>
              <div className="flex items-center space-x-6">
                <a href="/" className="text-legop-900 hover:text-legop-500 font-medium transition-colors">
                  Flujos de Trabajo
                </a>
                <a href="/demo" className="text-legop-900 hover:text-legop-500 font-medium transition-colors">
                  Demo
                </a>
                <a
                  href="https://thelegop.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="bg-legop-800 text-white px-5 py-2 rounded-full font-medium hover:bg-legop-900 transition-colors"
                >
                  Contactar
                </a>
              </div>
            </div>
          </div>
        </nav>
        <main>{children}</main>
        <footer className="bg-legop-900 text-legop-300 py-12 mt-16">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              <div>
                <div className="flex items-center mb-4">
                  <svg className="h-8 w-8" viewBox="0 0 48 48" fill="none">
                    <path d="M11 39 Q11 13 34 13" fill="none" stroke="#a9c0ff" strokeWidth="6.5" strokeLinecap="round" />
                    <circle cx="38.5" cy="13" r="5.5" fill="#a9c0ff" />
                  </svg>
                  <span className="ml-2 text-lg font-semibold text-white">
                    LegOp
                  </span>
                </div>
                <p className="text-sm">
                  Consultoría en operaciones legales y tecnología para firmas de abogados y departamentos legales.
                </p>
              </div>
              <div>
                <h3 className="text-white font-semibold mb-4">Contacto</h3>
                <p className="text-sm">info@thelegop.com</p>
                <p className="text-sm mt-2">Estados Unidos y Latinoamérica</p>
              </div>
              <div>
                <h3 className="text-white font-semibold mb-4">Atribución</h3>
                <p className="text-sm">
                  Basado en{' '}
                  <a
                    href="https://github.com/open-legal-products/mikegc-workflows"
                    className="text-legop-400 hover:text-legop-300"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    MikeGC Workflows
                  </a>
                  {' '}bajo licencia Apache 2.0.
                </p>
                <p className="text-sm mt-2">
                  © {new Date().getFullYear()} LegOp. Todos los derechos reservados.
                </p>
              </div>
            </div>
          </div>
        </footer>
      </body>
    </html>
  );
}
