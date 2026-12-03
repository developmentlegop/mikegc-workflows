'use client';

import { useState } from 'react';
import Link from 'next/link';
import { FileText, Table, Sparkles, Shield, Clock, Scale } from 'lucide-react';

interface Workflow {
  id: string;
  name: string;
  displayName: string;
  description: string;
  type: 'assistant' | 'tabular';
  availability: 'system' | 'add-on';
  practice: string;
}

const workflows: Workflow[] = [
  {
    id: 'contract-intake',
    name: 'contract-intake',
    displayName: 'Recepción de Contratos',
    description: 'Clasifique una nueva solicitud de contrato o contrato entrante: capture los hechos clave del acuerdo, señale indicadores de riesgo e información faltante, y recomiende una ruta de revisión.',
    type: 'assistant',
    availability: 'add-on',
    practice: 'Transacciones Generales',
  },
  {
    id: 'contract-markup',
    name: 'contract-markup',
    displayName: 'Marcado de Contratos',
    description: 'Marque una copia de un contrato cargado con cambios rastreados y comentarios que reflejen la posición negociadora del usuario, y resuma cada cambio con su justificación y posición alternativa.',
    type: 'assistant',
    availability: 'add-on',
    practice: 'Transacciones Generales',
  },
  {
    id: 'extract-key-terms',
    name: 'extract-key-terms',
    displayName: 'Extracción de Términos Clave',
    description: 'Extraiga los términos legales, comerciales y operativos clave de los documentos cargados.',
    type: 'assistant',
    availability: 'system',
    practice: 'Transacciones Generales',
  },
  {
    id: 'compare-documents',
    name: 'compare-documents',
    displayName: 'Comparar Documentos',
    description: 'Compare los documentos cargados en una tabla estructurada, destacando similitudes clave, diferencias, riesgos y puntos de seguimiento.',
    type: 'assistant',
    availability: 'system',
    practice: 'Transacciones Generales',
  },
  {
    id: 'proofread',
    name: 'proofread',
    displayName: 'Revisión de Documentos',
    description: 'Revise el documento cargado en busca de calidad de redacción, consistencia interna y errores mecánicos.',
    type: 'assistant',
    availability: 'system',
    practice: 'Transacciones Generales',
  },
  {
    id: 'draft-from-template',
    name: 'draft-from-template',
    displayName: 'Redactar desde Plantilla',
    description: 'Edite una copia de una plantilla cargada usando las instrucciones del usuario y materiales fuente mientras preserva el archivo original.',
    type: 'assistant',
    availability: 'system',
    practice: 'Transacciones Generales',
  },
  {
    id: 'obligation-tracking',
    name: 'obligation-tracking',
    displayName: 'Seguimiento de Obligaciones',
    description: 'Construya un registro de obligaciones a partir de contratos ejecutados, capturando cada obligación, fecha límite, ventana de aviso y consecuencia para su seguimiento hasta completar.',
    type: 'assistant',
    availability: 'add-on',
    practice: 'Transacciones Generales',
  },
  {
    id: 'commercial-agreement-tabular-review',
    name: 'commercial-agreement-tabular-review',
    displayName: 'Revisión Tabular de Acuerdos Comerciales',
    description: 'Revise documentos cargados y extraiga información estructurada en las columnas de revisión tabular definidas.',
    type: 'tabular',
    availability: 'system',
    practice: 'Transacciones Generales',
  },
];

const getWorkflowIcon = (type: string) => {
  if (type === 'tabular') return Table;
  return FileText;
};

export default function HomePage() {
  const [filter, setFilter] = useState<'all' | 'assistant' | 'tabular'>('all');

  const filteredWorkflows = workflows.filter((w) => {
    if (filter === 'all') return true;
    return w.type === filter;
  });

  return (
    <div className="min-h-screen">
      {/* Hero Section - LegOp official dark navy (#121a3a) */}
      <section className="bg-legop-900 text-white py-20 relative overflow-hidden">
        {/* Background animated logo mark */}
        <div className="absolute right-0 bottom-0 opacity-10 pointer-events-none">
          <svg className="w-[600px] h-[600px]" viewBox="0 0 48 48" fill="none">
            <path d="M11 39 Q11 13 34 13" fill="none" stroke="#a9c0ff" strokeWidth="2" strokeLinecap="round" />
            <circle cx="38.5" cy="13" r="3" fill="#a9c0ff" />
          </svg>
        </div>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
          <div className="text-center">
            <h1 className="text-4xl md:text-5xl font-semibold mb-6 tracking-tight">
              Flujos de Trabajo Legales Impulsados por IA
            </h1>
            <p className="text-xl text-legop-400 max-w-3xl mx-auto mb-8">
              Automatice la revisión de contratos, extracción de términos y análisis documental. 
              Diseñado para firmas de abogados y departamentos legales en Guatemala y Latinoamérica.
            </p>
            <div className="flex flex-wrap justify-center gap-4">
              <Link
                href="/demo"
                className="bg-legop-500 text-white px-8 py-3 rounded-full font-medium hover:bg-legop-600 transition-colors"
              >
                Ver Demo en Vivo
              </Link>
              <a
                href="https://thelegop.com"
                target="_blank"
                rel="noopener noreferrer"
                className="border border-legop-400/50 text-white px-8 py-3 rounded-full font-medium hover:bg-white/5 hover:border-white transition-colors"
              >
                Contactar LegOp
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="text-center p-6">
              <div className="bg-legop-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                <Sparkles className="h-8 w-8 text-legop-500" />
              </div>
              <h3 className="text-lg font-semibold mb-2 text-legop-900">IA Especializada</h3>
              <p className="text-legop-800/70">
                Flujos de trabajo diseñados por abogados para tareas legales específicas, no IA genérica.
              </p>
            </div>
            <div className="text-center p-6">
              <div className="bg-legop-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                <Shield className="h-8 w-8 text-legop-500" />
              </div>
              <h3 className="text-lg font-semibold mb-2 text-legop-900">Privilegio Primero</h3>
              <p className="text-legop-800/70">
                Cada despliegue comienza con confidencialidad y privilegio profesional.
              </p>
            </div>
            <div className="text-center p-6">
              <div className="bg-legop-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                <Clock className="h-8 w-8 text-legop-500" />
              </div>
              <h3 className="text-lg font-semibold mb-2 text-legop-900">Ahorro de Tiempo</h3>
              <p className="text-legop-800/70">
                Reduzca horas de revisión manual a minutos con análisis automatizado.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Workflows */}
      <section className="py-16 bg-legop-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-semibold text-legop-900 mb-4">Flujos de Trabajo Disponibles</h2>
            <p className="text-legop-800/70 max-w-2xl mx-auto">
              Explore nuestra biblioteca de flujos de trabajo legales. Cada uno está diseñado para una tarea específica 
              y puede ejecutarse con sus propios documentos.
            </p>
          </div>

          {/* Filter */}
          <div className="flex justify-center mb-8">
            <div className="inline-flex bg-white rounded-full p-1 shadow-sm border border-legop-200">
              <button
                onClick={() => setFilter('all')}
                className={`px-4 py-2 rounded-full font-medium transition-colors ${
                  filter === 'all'
                    ? 'bg-legop-500 text-white'
                    : 'text-legop-800 hover:text-legop-900'
                }`}
              >
                Todos
              </button>
              <button
                onClick={() => setFilter('assistant')}
                className={`px-4 py-2 rounded-full font-medium transition-colors ${
                  filter === 'assistant'
                    ? 'bg-legop-500 text-white'
                    : 'text-legop-800 hover:text-legop-900'
                }`}
              >
                Asistente
              </button>
              <button
                onClick={() => setFilter('tabular')}
                className={`px-4 py-2 rounded-full font-medium transition-colors ${
                  filter === 'tabular'
                    ? 'bg-legop-500 text-white'
                    : 'text-legop-800 hover:text-legop-900'
                }`}
              >
                Tabular
              </button>
            </div>
          </div>

          {/* Workflow Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredWorkflows.map((workflow) => {
              const Icon = getWorkflowIcon(workflow.type);
              return (
                <Link
                  key={workflow.id}
                  href={`/workflow/${workflow.id}`}
                  className="bg-white rounded-xl p-6 shadow-sm border border-legop-200 hover:shadow-md hover:border-legop-500 transition-all group"
                >
                  <div className="flex items-start justify-between mb-4">
                    <div className="bg-legop-100 p-3 rounded-lg group-hover:bg-legop-500/10 transition-colors">
                      <Icon className="h-6 w-6 text-legop-500" />
                    </div>
                    <span
                      className={`text-xs font-medium px-2 py-1 rounded-full ${
                        workflow.availability === 'system'
                          ? 'bg-legop-100 text-legop-700'
                          : 'bg-legop-800/10 text-legop-800'
                      }`}
                    >
                      {workflow.availability === 'system' ? 'Sistema' : 'Complemento'}
                    </span>
                  </div>
                  <h3 className="text-lg font-semibold text-legop-900 mb-2 group-hover:text-legop-500 transition-colors">
                    {workflow.displayName}
                  </h3>
                  <p className="text-legop-800/70 text-sm line-clamp-3">{workflow.description}</p>
                  <div className="mt-4 flex items-center text-sm text-legop-800/60">
                    <Scale className="h-4 w-4 mr-1" />
                    {workflow.practice}
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-16 bg-legop-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl font-semibold text-white mb-4">
            ¿Listo para modernizar su práctica legal?
          </h2>
          <p className="text-legop-400 mb-8 max-w-2xl mx-auto">
            Hable con nosotros sobre cómo implementar estos flujos de trabajo en su firma o departamento legal.
            La primera conversación es gratis.
          </p>
          <a
            href="https://thelegop.com"
            target="_blank"
            rel="noopener noreferrer"
            className="bg-legop-500 text-white px-8 py-3 rounded-full font-medium hover:bg-legop-600 transition-colors inline-block"
          >
            Agendar Consulta
          </a>
        </div>
      </section>
    </div>
  );
}
