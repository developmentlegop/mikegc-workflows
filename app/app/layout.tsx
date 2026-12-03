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

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="es">
      <head>
        <link rel="icon" href="/favicon.svg" type="image/svg+xml" />
      </head>
      <body className="min-h-screen bg-gray-50">
        <nav className="bg-white border-b border-gray-200 sticky top-0 z-50">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex justify-between items-center h-16">
              <a href="/" className="flex items-center space-x-3">
                <div className="flex items-center">
                  <svg
                    className="h-9 w-9 text-legop-600"
                    viewBox="0 0 40 40"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    <rect width="40" height="40" rx="8" fill="currentColor" fillOpacity="0.1" />
                    <path
                      d="M12 28V12h4v12h8v4H12z"
                      fill="currentColor"
                    />
                    <circle cx="28" cy="16" r="4" fill="currentColor" fillOpacity="0.6" />
                  </svg>
                  <span className="ml-2 text-xl font-bold text-gray-900">
                    Leg<span className="text-legop-600">Op</span>
                  </span>
                </div>
              </a>
              <div className="flex items-center space-x-6">
                <a href="/" className="text-gray-600 hover:text-legop-600 font-medium transition-colors">
                  Flujos de Trabajo
                </a>
                <a href="/demo" className="text-gray-600 hover:text-legop-600 font-medium transition-colors">
                  Demo
                </a>
                <a
                  href="https://thelegop.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="bg-legop-600 text-white px-4 py-2 rounded-lg font-medium hover:bg-legop-700 transition-colors"
                >
                  Contactar
                </a>
              </div>
            </div>
          </div>
        </nav>
        <main>{children}</main>
        <footer className="bg-gray-900 text-gray-400 py-12 mt-16">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              <div>
                <div className="flex items-center mb-4">
                  <svg
                    className="h-8 w-8 text-legop-500"
                    viewBox="0 0 40 40"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    <rect width="40" height="40" rx="8" fill="currentColor" fillOpacity="0.2" />
                    <path d="M12 28V12h4v12h8v4H12z" fill="currentColor" />
                    <circle cx="28" cy="16" r="4" fill="currentColor" fillOpacity="0.6" />
                  </svg>
                  <span className="ml-2 text-lg font-bold text-white">
                    Leg<span className="text-legop-500">Op</span>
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
