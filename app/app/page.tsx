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
      {/* Hero Section */}
      <section className="bg-gradient-to-br from-legop-600 via-legop-700 to-accent-700 text-white py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <h1 className="text-4xl md:text-5xl font-bold mb-6">
              Flujos de Trabajo Legales Impulsados por IA
            </h1>
            <p className="text-xl text-legop-100 max-w-3xl mx-auto mb-8">
              Automatice la revisión de contratos, extracción de términos y análisis documental. 
              Diseñado para firmas de abogados y departamentos legales en Guatemala y Latinoamérica.
            </p>
            <div className="flex flex-wrap justify-center gap-4">
              <Link
                href="/demo"
                className="bg-white text-legop-700 px-8 py-3 rounded-lg font-semibold hover:bg-gray-100 transition-colors"
              >
                Ver Demo en Vivo
              </Link>
              <a
                href="https://thelegop.com"
                target="_blank"
                rel="noopener noreferrer"
                className="border-2 border-white text-white px-8 py-3 rounded-lg font-semibold hover:bg-white/10 transition-colors"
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
                <Sparkles className="h-8 w-8 text-legop-600" />
              </div>
              <h3 className="text-lg font-semibold mb-2">IA Especializada</h3>
              <p className="text-gray-600">
                Flujos de trabajo diseñados por abogados para tareas legales específicas, no IA genérica.
              </p>
            </div>
            <div className="text-center p-6">
              <div className="bg-legop-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                <Shield className="h-8 w-8 text-legop-600" />
              </div>
              <h3 className="text-lg font-semibold mb-2">Privilegio Primero</h3>
              <p className="text-gray-600">
                Cada despliegue comienza con confidencialidad y privilegio profesional.
              </p>
            </div>
            <div className="text-center p-6">
              <div className="bg-legop-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                <Clock className="h-8 w-8 text-legop-600" />
              </div>
              <h3 className="text-lg font-semibold mb-2">Ahorro de Tiempo</h3>
              <p className="text-gray-600">
                Reduzca horas de revisión manual a minutos con análisis automatizado.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Workflows */}
      <section className="py-16 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">Flujos de Trabajo Disponibles</h2>
            <p className="text-gray-600 max-w-2xl mx-auto">
              Explore nuestra biblioteca de flujos de trabajo legales. Cada uno está diseñado para una tarea específica 
              y puede ejecutarse con sus propios documentos.
            </p>
          </div>

          {/* Filter */}
          <div className="flex justify-center mb-8">
            <div className="inline-flex bg-white rounded-lg p-1 shadow-sm border border-gray-200">
              <button
                onClick={() => setFilter('all')}
                className={`px-4 py-2 rounded-md font-medium transition-colors ${
                  filter === 'all'
                    ? 'bg-legop-600 text-white'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                Todos
              </button>
              <button
                onClick={() => setFilter('assistant')}
                className={`px-4 py-2 rounded-md font-medium transition-colors ${
                  filter === 'assistant'
                    ? 'bg-legop-600 text-white'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                Asistente
              </button>
              <button
                onClick={() => setFilter('tabular')}
                className={`px-4 py-2 rounded-md font-medium transition-colors ${
                  filter === 'tabular'
                    ? 'bg-legop-600 text-white'
                    : 'text-gray-600 hover:text-gray-900'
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
                  className="bg-white rounded-xl p-6 shadow-sm border border-gray-200 hover:shadow-md hover:border-legop-300 transition-all group"
                >
                  <div className="flex items-start justify-between mb-4">
                    <div className="bg-legop-100 p-3 rounded-lg group-hover:bg-legop-200 transition-colors">
                      <Icon className="h-6 w-6 text-legop-600" />
                    </div>
                    <span
                      className={`text-xs font-medium px-2 py-1 rounded-full ${
                        workflow.availability === 'system'
                          ? 'bg-blue-100 text-blue-700'
                          : 'bg-purple-100 text-purple-700'
                      }`}
                    >
                      {workflow.availability === 'system' ? 'Sistema' : 'Complemento'}
                    </span>
                  </div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-2 group-hover:text-legop-600 transition-colors">
                    {workflow.displayName}
                  </h3>
                  <p className="text-gray-600 text-sm line-clamp-3">{workflow.description}</p>
                  <div className="mt-4 flex items-center text-sm text-gray-500">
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
      <section className="py-16 bg-legop-600">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl font-bold text-white mb-4">
            ¿Listo para modernizar su práctica legal?
          </h2>
          <p className="text-legop-100 mb-8 max-w-2xl mx-auto">
            Hable con nosotros sobre cómo implementar estos flujos de trabajo en su firma o departamento legal.
            La primera conversación es gratis.
          </p>
          <a
            href="https://thelegop.com"
            target="_blank"
            rel="noopener noreferrer"
            className="bg-white text-legop-700 px-8 py-3 rounded-lg font-semibold hover:bg-gray-100 transition-colors inline-block"
          >
            Agendar Consulta
          </a>
        </div>
      </section>
    </div>
  );
}
