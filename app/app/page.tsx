import Link from 'next/link';
import { ArrowRight, FileText, Shield, Clock, Sparkles, Building2, Scale, CheckCircle, ChevronRight, Zap, BarChart3, Users } from 'lucide-react';

export default function Home() {
  return (
    <main className="min-h-screen bg-white">
      {/* Header */}
      <header className="fixed top-0 left-0 right-0 z-50 bg-white/80 backdrop-blur-md border-b border-gray-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-2">
              <LegOpLogo className="h-9 w-9" />
              <span className="font-bold text-xl text-legop-900">LegOp</span>
            </div>
            <nav className="hidden md:flex items-center gap-8">
              <a href="#features" className="text-sm text-gray-600 hover:text-gray-900 transition-colors">
                Características
              </a>
              <a href="#workflows" className="text-sm text-gray-600 hover:text-gray-900 transition-colors">
                Flujos de Trabajo
              </a>
              <a href="#demo" className="text-sm text-gray-600 hover:text-gray-900 transition-colors">
                Demostración
              </a>
            </nav>
            <Link
              href="/analizar"
              className="bg-legop-500 text-white px-5 py-2.5 rounded-xl font-medium text-sm hover:bg-legop-600 transition-colors shadow-sm"
            >
              Probar Demo
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="pt-32 pb-20 px-4 sm:px-6 lg:px-8 bg-gradient-to-br from-white via-legop-50/30 to-white overflow-hidden">
        <div className="max-w-7xl mx-auto">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div>
              <div className="inline-flex items-center gap-2 bg-legop-50 border border-legop-100 rounded-full px-4 py-1.5 mb-6">
                <Sparkles className="w-4 h-4 text-legop-600" />
                <span className="text-sm font-medium text-legop-700">Potenciado por Claude AI</span>
              </div>
              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-legop-900 leading-tight mb-6">
                Análisis Legal
                <span className="block text-legop-500">Inteligente</span>
              </h1>
              <p className="text-xl text-gray-600 mb-8 max-w-lg leading-relaxed">
                Transforme la revisión de contratos con inteligencia artificial. 
                Identifique riesgos, extraiga obligaciones y acelere su práctica legal.
              </p>
              <div className="flex flex-col sm:flex-row gap-4">
                <Link
                  href="/analizar"
                  className="inline-flex items-center justify-center gap-2 bg-legop-500 text-white px-8 py-4 rounded-xl font-semibold text-lg hover:bg-legop-600 transition-all shadow-lg shadow-legop-500/25 hover:shadow-xl hover:shadow-legop-500/30"
                >
                  Comenzar Análisis
                  <ArrowRight className="w-5 h-5" />
                </Link>
                <a
                  href="#demo"
                  className="inline-flex items-center justify-center gap-2 border-2 border-gray-200 text-gray-700 px-8 py-4 rounded-xl font-semibold text-lg hover:border-gray-300 hover:bg-gray-50 transition-all"
                >
                  Ver Demostración
                </a>
              </div>
              <div className="mt-10 flex items-center gap-6 text-sm text-gray-500">
                <div className="flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 text-green-500" />
                  <span>Análisis en minutos</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 text-green-500" />
                  <span>100% en español</span>
                </div>
              </div>
            </div>
            <div className="relative hidden lg:block">
              <div className="absolute inset-0 bg-gradient-to-r from-legop-500/10 to-legop-300/10 rounded-3xl blur-3xl" />
              <div className="relative bg-white rounded-2xl shadow-2xl border border-gray-100 p-6">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-10 h-10 bg-legop-100 rounded-xl flex items-center justify-center">
                    <FileText className="w-5 h-5 text-legop-600" />
                  </div>
                  <div>
                    <p className="font-semibold text-gray-900">Contrato Analizado</p>
                    <p className="text-sm text-gray-500">Arrendamiento Comercial</p>
                  </div>
                </div>
                <div className="space-y-3">
                  <div className="p-3 bg-green-50 border border-green-100 rounded-lg">
                    <div className="flex items-center gap-2 text-green-700 text-sm font-medium mb-1">
                      <CheckCircle className="w-4 h-4" />
                      Análisis Completado
                    </div>
                    <p className="text-green-600 text-xs">12 términos clave identificados</p>
                  </div>
                  <div className="p-3 bg-amber-50 border border-amber-100 rounded-lg">
                    <div className="flex items-center gap-2 text-amber-700 text-sm font-medium mb-1">
                      <Shield className="w-4 h-4" />
                      3 Riesgos Detectados
                    </div>
                    <p className="text-amber-600 text-xs">Incremento anual de 8% sin límite</p>
                  </div>
                  <div className="p-3 bg-legop-50 border border-legop-100 rounded-lg">
                    <div className="flex items-center gap-2 text-legop-700 text-sm font-medium mb-1">
                      <Clock className="w-4 h-4" />
                      8 Obligaciones Extraídas
                    </div>
                    <p className="text-legop-600 text-xs">Con fechas límite y responsables</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-24 px-4 sm:px-6 lg:px-8 bg-gray-50">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-4">
              Automatice su Práctica Legal
            </h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              Herramientas de análisis impulsadas por IA que transforman horas de trabajo manual en minutos
            </p>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[
              {
                icon: Zap,
                title: 'Análisis Instantáneo',
                description: 'Revise contratos completos en minutos, no en horas. Nuestra IA identifica automáticamente términos clave, riesgos y obligaciones.',
              },
              {
                icon: Shield,
                title: 'Detección de Riesgos',
                description: 'Identificación automática de cláusulas problemáticas, responsabilidades ilimitadas y términos desfavorables.',
              },
              {
                icon: BarChart3,
                title: 'Extracción de Datos',
                description: 'Extraiga fechas, montos, partes y obligaciones en tablas estructuradas listas para usar.',
              },
              {
                icon: Clock,
                title: 'Ahorro de Tiempo',
                description: 'Reduzca el tiempo de revisión de contratos hasta un 80%. Enfoque su experiencia donde más importa.',
              },
              {
                icon: Users,
                title: 'Colaboración',
                description: 'Exporte análisis en formatos compatibles. Comparta resultados con su equipo y clientes fácilmente.',
              },
              {
                icon: Scale,
                title: 'Cumplimiento Legal',
                description: 'Análisis basado en las mejores prácticas legales de Guatemala y Latinoamérica.',
              },
            ].map((feature, i) => (
              <div key={i} className="bg-white rounded-2xl p-6 border border-gray-100 hover:shadow-lg hover:border-legop-100 transition-all group">
                <div className="w-12 h-12 bg-legop-50 rounded-xl flex items-center justify-center mb-4 group-hover:bg-legop-100 transition-colors">
                  <feature.icon className="w-6 h-6 text-legop-600" />
                </div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">{feature.title}</h3>
                <p className="text-gray-600">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Workflows Section */}
      <section id="workflows" className="py-24 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-4">
              Flujos de Trabajo Inteligentes
            </h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              Diferentes tipos de análisis para cada necesidad de su práctica legal
            </p>
          </div>
          <div className="grid md:grid-cols-3 gap-6">
            {[
              {
                title: 'Revisión Integral',
                description: 'Análisis completo de términos, cláusulas y riesgos con recomendaciones detalladas.',
                badge: 'Más Popular',
              },
              {
                title: 'Extracción de Obligaciones',
                description: 'Identifica todas las obligaciones de cada parte con fechas límite y consecuencias.',
                badge: null,
              },
              {
                title: 'Evaluación de Riesgos',
                description: 'Análisis enfocado en identificar y priorizar riesgos contractuales.',
                badge: null,
              },
            ].map((workflow, i) => (
              <div key={i} className="relative bg-white rounded-2xl p-6 border border-gray-200 hover:border-legop-300 hover:shadow-md transition-all">
                {workflow.badge && (
                  <div className="absolute -top-3 left-6">
                    <span className="bg-legop-500 text-white text-xs font-semibold px-3 py-1 rounded-full">
                      {workflow.badge}
                    </span>
                  </div>
                )}
                <h3 className="text-xl font-semibold text-gray-900 mb-3 mt-2">{workflow.title}</h3>
                <p className="text-gray-600 mb-4">{workflow.description}</p>
                <Link
                  href="/analizar"
                  className="inline-flex items-center text-legop-600 font-medium hover:text-legop-700 transition-colors"
                >
                  Probar ahora
                  <ChevronRight className="w-4 h-4 ml-1" />
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Demo Section */}
      <section id="demo" className="py-24 px-4 sm:px-6 lg:px-8 bg-legop-900">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-3xl sm:text-4xl font-bold text-white mb-6">
            Pruebe LegOp Ahora
          </h2>
          <p className="text-xl text-legop-200 mb-10 max-w-2xl mx-auto">
            Analice contratos de demostración o suba sus propios documentos. 
            Experimente el poder del análisis legal con inteligencia artificial.
          </p>
          <Link
            href="/analizar"
            className="inline-flex items-center justify-center gap-3 bg-white text-legop-900 px-10 py-5 rounded-xl font-bold text-lg hover:bg-legop-50 transition-all shadow-xl"
          >
            <Sparkles className="w-6 h-6" />
            Iniciar Demostración Gratuita
            <ArrowRight className="w-6 h-6" />
          </Link>
          <p className="mt-6 text-legop-300 text-sm">
            Sin registro requerido • Análisis instantáneo • 100% en español
          </p>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 px-4 sm:px-6 lg:px-8 bg-white border-t border-gray-100">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="flex items-center gap-2">
              <LegOpLogo className="h-8 w-8" />
              <span className="font-bold text-lg text-legop-900">LegOp</span>
            </div>
            <p className="text-sm text-gray-500 text-center">
              Demostración de análisis legal con IA. Desarrollado en Guatemala.
            </p>
            <div className="flex items-center gap-4 text-sm text-gray-500">
              <span>© 2024 LegOp</span>
              <span>•</span>
              <span>Basado en <a href="https://github.com/open-legal-products/mikegc-workflows" target="_blank" rel="noopener noreferrer" className="text-legop-600 hover:text-legop-700">MikeGC Workflows</a></span>
            </div>
          </div>
          <div className="mt-8 pt-8 border-t border-gray-100">
            <p className="text-xs text-gray-400 text-center max-w-3xl mx-auto">
              <strong>Aviso Legal:</strong> Esta es una demostración de tecnología. El análisis generado por inteligencia artificial 
              no constituye asesoría legal profesional. Siempre consulte con un abogado calificado antes de tomar decisiones legales.
            </p>
          </div>
        </div>
      </footer>
    </main>
  );
}

function LegOpLogo({ className = "h-10 w-10" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path
        d="M8 40 Q8 10 26 10"
        fill="none"
        stroke="#2563EB"
        strokeWidth="5"
        strokeLinecap="round"
      />
      <circle cx="29" cy="10" r="5" fill="#0F1E33" />
    </svg>
  );
}
