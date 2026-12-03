'use client';

import { useState } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { Copy, Check, Download, ChevronDown, ChevronUp, AlertTriangle, CheckCircle2, Info, Clock } from 'lucide-react';
import { Button, Badge, Card } from './ui';

interface AnalysisResultProps {
  result: string;
  workflowName: string;
  documentName?: string;
  processingTime?: number;
}

export function AnalysisResult({ result, workflowName, documentName, processingTime }: AnalysisResultProps) {
  const [copied, setCopied] = useState(false);
  const [expandedSections, setExpandedSections] = useState<Set<string>>(new Set(['all']));

  const handleCopy = async () => {
    await navigator.clipboard.writeText(result);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleExport = () => {
    const blob = new Blob([result], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `analisis-${documentName || 'contrato'}-${new Date().toISOString().split('T')[0]}.md`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const toggleSection = (section: string) => {
    const newExpanded = new Set(expandedSections);
    if (newExpanded.has(section)) {
      newExpanded.delete(section);
    } else {
      newExpanded.add(section);
    }
    setExpandedSections(newExpanded);
  };

  return (
    <Card className="overflow-hidden">
      {/* Header */}
      <div className="bg-gradient-to-r from-green-50 to-emerald-50 border-b border-green-100 px-6 py-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-green-100 rounded-xl flex items-center justify-center">
              <CheckCircle2 className="w-5 h-5 text-green-600" />
            </div>
            <div>
              <h3 className="font-semibold text-gray-900">Análisis Completado</h3>
              <p className="text-sm text-gray-600">{workflowName}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {processingTime && (
              <Badge variant="default" size="md">
                <Clock className="w-3 h-3 mr-1" />
                {(processingTime / 1000).toFixed(1)}s
              </Badge>
            )}
            <Button
              variant="ghost"
              size="sm"
              onClick={handleCopy}
              className="text-gray-600"
            >
              {copied ? (
                <>
                  <Check className="w-4 h-4 mr-1" />
                  Copiado
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4 mr-1" />
                  Copiar
                </>
              )}
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={handleExport}
            >
              <Download className="w-4 h-4 mr-1" />
              Exportar
            </Button>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="p-6">
        <div className="prose prose-sm max-w-none
          prose-headings:text-gray-900 prose-headings:font-semibold
          prose-h1:text-xl prose-h1:border-b prose-h1:border-gray-200 prose-h1:pb-3 prose-h1:mb-4
          prose-h2:text-lg prose-h2:mt-6 prose-h2:mb-3
          prose-h3:text-base prose-h3:mt-4 prose-h3:mb-2
          prose-p:text-gray-600 prose-p:leading-relaxed
          prose-li:text-gray-600 prose-li:my-1
          prose-strong:text-gray-900 prose-strong:font-semibold
          prose-table:border-collapse prose-table:w-full prose-table:text-sm
          prose-th:bg-gray-50 prose-th:border prose-th:border-gray-200 prose-th:px-4 prose-th:py-2 prose-th:text-left prose-th:font-semibold prose-th:text-gray-700
          prose-td:border prose-td:border-gray-200 prose-td:px-4 prose-td:py-2 prose-td:text-gray-600
          prose-code:bg-gray-100 prose-code:px-1.5 prose-code:py-0.5 prose-code:rounded prose-code:text-sm prose-code:font-mono
          prose-blockquote:border-l-4 prose-blockquote:border-legop-500 prose-blockquote:bg-legop-50 prose-blockquote:py-2 prose-blockquote:px-4 prose-blockquote:not-italic
          prose-ul:my-2 prose-ol:my-2
        ">
          <ReactMarkdown
            remarkPlugins={[remarkGfm]}
            components={{
              h2: ({ children }) => {
                const text = String(children);
                const isRisk = text.toLowerCase().includes('riesgo') || text.toLowerCase().includes('risk');
                const isWarning = text.toLowerCase().includes('advertencia') || text.toLowerCase().includes('warning');
                
                return (
                  <h2 className={`flex items-center gap-2 ${isRisk || isWarning ? 'text-amber-700' : ''}`}>
                    {(isRisk || isWarning) && <AlertTriangle className="w-5 h-5 text-amber-500" />}
                    {children}
                  </h2>
                );
              },
              table: ({ children }) => (
                <div className="overflow-x-auto my-4 rounded-lg border border-gray-200">
                  <table className="min-w-full">{children}</table>
                </div>
              ),
              a: ({ href, children }) => (
                <a href={href} className="text-legop-600 hover:text-legop-700 underline" target="_blank" rel="noopener noreferrer">
                  {children}
                </a>
              ),
            }}
          >
            {result}
          </ReactMarkdown>
        </div>
      </div>

      {/* Footer Disclaimer */}
      <div className="bg-amber-50 border-t border-amber-100 px-6 py-3">
        <div className="flex items-start gap-2 text-amber-800 text-xs">
          <Info className="w-4 h-4 mt-0.5 flex-shrink-0" />
          <p>
            <strong>Aviso Legal:</strong> Este análisis es generado por inteligencia artificial con fines demostrativos. 
            No constituye asesoría legal. Consulte siempre con un abogado calificado antes de tomar decisiones legales.
          </p>
        </div>
      </div>
    </Card>
  );
}

// Loading State Component
interface AnalysisLoadingProps {
  stage: 'uploading' | 'processing' | 'analyzing';
  progress?: number;
}

export function AnalysisLoading({ stage, progress = 0 }: AnalysisLoadingProps) {
  const stages = {
    uploading: { label: 'Cargando documento...', description: 'Procesando su archivo' },
    processing: { label: 'Extrayendo texto...', description: 'Preparando contenido para análisis' },
    analyzing: { label: 'Analizando contrato...', description: 'Claude está revisando su documento' },
  };

  const { label, description } = stages[stage];

  return (
    <Card className="p-8">
      <div className="flex flex-col items-center text-center">
        {/* Animated Logo */}
        <div className="relative w-20 h-20 mb-6">
          <svg
            className="w-full h-full animate-pulse"
            viewBox="0 0 48 48"
            fill="none"
          >
            <path
              d="M8 40 Q8 10 26 10"
              fill="none"
              stroke="#2563EB"
              strokeWidth="4"
              strokeLinecap="round"
              className="animate-[dash_2s_ease-in-out_infinite]"
              strokeDasharray="60"
              strokeDashoffset="0"
            />
            <circle cx="29" cy="10" r="4" fill="#0F1E33" className="animate-pulse" />
          </svg>
        </div>

        <h3 className="text-lg font-semibold text-gray-900 mb-1">{label}</h3>
        <p className="text-sm text-gray-500 mb-6">{description}</p>

        {/* Progress Bar */}
        <div className="w-full max-w-xs">
          <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
            <div 
              className="h-full bg-gradient-to-r from-legop-500 to-legop-400 rounded-full transition-all duration-300"
              style={{ width: `${progress}%` }}
            />
          </div>
          {progress > 0 && (
            <p className="text-xs text-gray-400 mt-2">{Math.round(progress)}% completado</p>
          )}
        </div>

        <p className="text-xs text-gray-400 mt-6">
          Esto suele tomar entre 30 segundos y 1 minuto y medio, según el tamaño del documento
        </p>
      </div>
    </Card>
  );
}
