'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { FileText, Upload, ClipboardPaste, ChevronRight, Sparkles, ArrowLeft, Building2, Scale, FileSignature, Zap } from 'lucide-react';
import { Button, Card, CardContent, Tabs, Badge, Alert } from '../components/ui';
import { FileUpload, TextPaste } from '../components/file-upload';
import { AnalysisResult, AnalysisLoading } from '../components/analysis-result';

// Demo contracts with realistic Guatemalan legal content
const demoContracts = [
  {
    id: 'arrendamiento',
    title: 'Contrato de Arrendamiento Comercial',
    description: 'Local comercial en Zona 10, Guatemala',
    icon: Building2,
    details: 'Q180,000/año • 5 años • Garantía incluida',
    content: `CONTRATO DE ARRENDAMIENTO COMERCIAL

PRIMERA: PARTES CONTRATANTES
ARRENDADOR: Inmobiliaria Centro Capital, S.A., representada por María Elena Rodríguez García, Notaria, con NIT 1234567-8
ARRENDATARIO: Comercializadora del Norte, Limitada, representada por Juan Carlos López Morales, con NIT 8765432-1

SEGUNDA: OBJETO DEL CONTRATO
El Arrendador da en arrendamiento al Arrendatario el local comercial ubicado en la 12 Avenida 15-85 Zona 10, Guatemala, con un área de 350 metros cuadrados, para uso exclusivo de oficinas administrativas y sala de exhibición.

TERCERA: PLAZO Y RENTA
El plazo del presente contrato es de CINCO (5) AÑOS, iniciando el uno de enero de dos mil veinticinco. La renta mensual será de QUINCE MIL QUETZALES (Q15,000.00), pagaderos los primeros cinco días de cada mes.

CUARTA: INCREMENTO ANUAL
La renta se incrementará anualmente en un OCHO POR CIENTO (8%) sobre la renta del año anterior, de forma automática sin necesidad de notificación previa.

QUINTA: DEPÓSITO EN GARANTÍA
El Arrendatario entrega en este acto la cantidad de CUARENTA Y CINCO MIL QUETZALES (Q45,000.00) equivalente a tres meses de renta, como depósito en garantía.

SEXTA: OBLIGACIONES DEL ARRENDATARIO
a) Pagar puntualmente la renta convenida
b) Mantener el local en buen estado de conservación
c) No subarrendar sin autorización escrita del Arrendador
d) Permitir inspecciones con 48 horas de anticipación
e) Pagar servicios de agua, luz, teléfono e internet
f) Contratar seguro contra incendio por un mínimo de Q500,000

SÉPTIMA: CLÁUSULA DE TERMINACIÓN ANTICIPADA
El Arrendatario podrá terminar anticipadamente el contrato pagando una penalización equivalente a SEIS (6) meses de renta vigente, con preaviso de 90 días.

OCTAVA: MEJORAS AL INMUEBLE
Cualquier mejora o modificación al inmueble requerirá autorización escrita del Arrendador. Las mejoras quedarán en beneficio del inmueble sin derecho a reembolso, salvo pacto en contrario.

NOVENA: JURISDICCIÓN
Para cualquier controversia derivada de este contrato, las partes se someten a los tribunales de Guatemala, renunciando expresamente a cualquier otro fuero.

Firmado en Guatemala, a los quince días del mes de diciembre de dos mil veinticuatro.`,
  },
  {
    id: 'servicios-legales',
    title: 'Contrato de Servicios Legales',
    description: 'Asesoría jurídica corporativa mensual',
    icon: Scale,
    details: 'Q25,000/mes • Honorarios contingentes • Confidencial',
    content: `CONTRATO DE PRESTACIÓN DE SERVICIOS LEGALES CORPORATIVOS

PRIMERA: COMPARECIENTES
CLIENTE: Exportadora de Productos Agrícolas de Guatemala, S.A. (EXPAGUA), representada por Roberto Alejandro Méndez Paz, Presidente del Consejo de Administración.
FIRMA LEGAL: Bufete Jurídico Centroamericano & Asociados, representado por Licda. Carmen Lucía Villanueva de Santos, Socia Directora.

SEGUNDA: OBJETO DEL CONTRATO
La Firma Legal se compromete a prestar servicios de asesoría jurídica integral al Cliente, incluyendo:
a) Consultoría legal corporativa permanente
b) Revisión de contratos comerciales nacionales e internacionales
c) Representación ante autoridades administrativas
d) Asesoría en materia laboral y tributaria
e) Gestión de propiedad intelectual y marcas

TERCERA: HONORARIOS
3.1 Cuota Mensual Fija: VEINTICINCO MIL QUETZALES (Q25,000.00) por servicios de consultoría permanente, pagaderos dentro de los primeros diez días de cada mes.
3.2 Honorarios Adicionales: Los litigios, trámites extraordinarios y servicios especializados se facturarán adicionalmente según la tabla de honorarios anexa.
3.3 Éxito en Litigios: En caso de litigios con sentencia favorable, se aplicará un honorario de éxito del QUINCE POR CIENTO (15%) sobre el monto recuperado o el valor del beneficio obtenido.

CUARTA: CONFIDENCIALIDAD
La Firma Legal se obliga a mantener absoluta confidencialidad sobre toda la información proporcionada por el Cliente, esta obligación sobrevivirá a la terminación del presente contrato por un período de DIEZ (10) AÑOS.

QUINTA: CONFLICTO DE INTERESES
La Firma Legal declara no tener relación profesional con competidores directos del Cliente y se compromete a abstenerse de representar intereses contrarios durante la vigencia de este contrato.

SEXTA: PLAZO Y TERMINACIÓN
El presente contrato tiene una vigencia de DOS (2) AÑOS, renovable automáticamente por períodos iguales. Cualquiera de las partes podrá darlo por terminado con preaviso de SESENTA (60) días.

SÉPTIMA: LIMITACIÓN DE RESPONSABILIDAD
La responsabilidad máxima de la Firma Legal por errores u omisiones profesionales estará limitada al monto de los honorarios percibidos durante los últimos DOCE (12) meses.

OCTAVA: PROPIEDAD INTELECTUAL DE TRABAJOS
Los documentos, opiniones legales y estrategias desarrolladas serán propiedad exclusiva del Cliente una vez cancelados los honorarios correspondientes.

NOVENA: SEGUROS
La Firma Legal mantiene vigente una póliza de seguro de responsabilidad profesional por un monto mínimo de UN MILLÓN DE QUETZALES (Q1,000,000.00).

Firmado en la Ciudad de Guatemala, el día veinte de noviembre de dos mil veinticuatro.`,
  },
  {
    id: 'compraventa',
    title: 'Contrato de Compraventa de Inmueble',
    description: 'Casa residencial en Santa Catarina Pinula',
    icon: FileSignature,
    details: 'Q2,850,000 • Escrituración • Financiamiento',
    content: `ESCRITURA PÚBLICA DE COMPRAVENTA DE BIEN INMUEBLE

NÚMERO VEINTITRÉS (23). En la ciudad de Guatemala, el día cinco de diciembre de dos mil veinticuatro, ANTE MÍ: JORGE ANTONIO CASTILLO ARÉVALO, Notario, comparecen:

VENDEDOR: ANA PATRICIA HERNÁNDEZ SOLÍS DE ESCOBAR, guatemalteca, casada, administradora de empresas, de este domicilio, quien se identifica con DPI 2345 67890 0101.

COMPRADORES: CARLOS ENRIQUE RAMÍREZ FUENTES y MARÍA JOSÉ MONTENEGRO DE RAMÍREZ, ambos guatemaltecos, casados entre sí, ingenieros civiles, vecinos de Guatemala, quienes se identifican con DPI 3456 78901 0102 y 4567 89012 0103 respectivamente.

PRIMERA: VENTA. La señora HERNÁNDEZ SOLÍS DE ESCOBAR VENDE a los señores RAMÍREZ FUENTES y MONTENEGRO DE RAMÍREZ, quienes COMPRAN para su patrimonio conyugal, el bien inmueble siguiente:

FINCA: Inscrita en el Registro de la Propiedad bajo número 45678, folio 234, libro 567 de Guatemala.
UBICACIÓN: 5a Calle 12-45 Residenciales Los Eucaliptos, Santa Catarina Pinula, Guatemala.
ÁREA: Seiscientos metros cuadrados de terreno.
CONSTRUCCIÓN: Casa de habitación de dos niveles con tres dormitorios, sala, comedor, cocina, estudio, tres baños completos, área de servicio, jardín y garaje para dos vehículos.

SEGUNDA: PRECIO Y FORMA DE PAGO.
El precio total de la compraventa es de DOS MILLONES OCHOCIENTOS CINCUENTA MIL QUETZALES (Q2,850,000.00), que se pagará así:
a) OCHOCIENTOS CINCUENTA MIL QUETZALES (Q850,000.00) que los compradores entregan en este acto mediante cheque de caja número 123456 del Banco Industrial.
b) DOS MILLONES DE QUETZALES (Q2,000,000.00) que los compradores pagarán mediante crédito hipotecario otorgado por Banco G&T Continental, según escritura 456 de fecha tres de diciembre del presente año.

TERCERA: GRAVÁMENES. La vendedora garantiza que el inmueble se encuentra libre de gravámenes, limitaciones, anotaciones o demandas, excepto la hipoteca que se constituye en esta misma fecha a favor de Banco G&T Continental.

CUARTA: POSESIÓN. La posesión material del inmueble se entregará a los compradores a más tardar el quince de enero de dos mil veinticinco, una vez cancelado el saldo mediante el crédito hipotecario.

QUINTA: GASTOS E IMPUESTOS. Los gastos de escrituración, impuestos de timbres fiscales, honorarios notariales y gastos de inscripción en el Registro de la Propiedad serán por cuenta de LOS COMPRADORES, estimados en Q95,000.00.

SEXTA: VICIOS OCULTOS. La vendedora garantiza el inmueble contra vicios ocultos por un período de UN (1) AÑO contado desde la fecha de entrega de la posesión.

SÉPTIMA: DECLARACIONES DE LA VENDEDORA.
La vendedora declara bajo juramento que:
a) Es la legítima y única propietaria del inmueble
b) No existen contratos de arrendamiento vigentes
c) Los impuestos IUSI están cancelados hasta la presente fecha
d) No existen deudas pendientes por servicios públicos
e) Los linderos y medidas son los que constan en el Registro

OCTAVA: ACEPTACIÓN. Los compradores aceptan la presente venta en los términos expresados.

DOY FE: de todo lo expuesto, de haber tenido a la vista los documentos relacionados, y de que las firmas que calzo son auténticas. Leo lo escrito a los comparecientes quienes enterados de su contenido, objeto, validez y efectos legales, lo ratifican, aceptan y firman.`,
  },
];

// Available workflows
const workflows = [
  {
    id: 'contract-review',
    name: 'Revisión de Contratos',
    description: 'Análisis integral de términos, cláusulas y riesgos legales',
  },
  {
    id: 'obligation-extraction',
    name: 'Extracción de Obligaciones',
    description: 'Identificación de todas las obligaciones de cada parte',
  },
  {
    id: 'risk-assessment',
    name: 'Evaluación de Riesgos',
    description: 'Análisis de riesgos y cláusulas problemáticas',
  },
];

type InputMode = 'demo' | 'upload' | 'paste';
type AnalysisState = 'idle' | 'uploading' | 'processing' | 'analyzing' | 'complete' | 'error';

export default function AnalysisPage() {
  const [inputMode, setInputMode] = useState<InputMode>('demo');
  const [selectedDemo, setSelectedDemo] = useState<string | null>(null);
  const [uploadedContent, setUploadedContent] = useState('');
  const [uploadedFileName, setUploadedFileName] = useState('');
  const [pastedContent, setPastedContent] = useState('');
  const [selectedWorkflow, setSelectedWorkflow] = useState(workflows[0].id);
  const [analysisState, setAnalysisState] = useState<AnalysisState>('idle');
  const [analysisResult, setAnalysisResult] = useState<string | null>(null);
  const [analysisError, setAnalysisError] = useState<string | null>(null);
  const [progress, setProgress] = useState(0);
  const [startTime, setStartTime] = useState<number | null>(null);
  const [processingTime, setProcessingTime] = useState<number | null>(null);

  const MAX_INPUT_LENGTH = 100000;

  const getActiveContent = (): { content: string; name: string } | null => {
    if (inputMode === 'demo' && selectedDemo) {
      const demo = demoContracts.find(d => d.id === selectedDemo);
      return demo ? { content: demo.content, name: demo.title } : null;
    }
    if (inputMode === 'upload' && uploadedContent) {
      return { content: uploadedContent, name: uploadedFileName };
    }
    if (inputMode === 'paste' && pastedContent.trim().length >= 50 && pastedContent.length <= MAX_INPUT_LENGTH) {
      return { content: pastedContent, name: 'Documento pegado' };
    }
    return null;
  };

  const isPasteOverLimit = inputMode === 'paste' && pastedContent.length > MAX_INPUT_LENGTH;
  const canAnalyze = getActiveContent() !== null && !isPasteOverLimit;

  const handleAnalysis = async () => {
    const activeContent = getActiveContent();
    if (!activeContent) return;

    setAnalysisState('analyzing');
    setAnalysisError(null);
    setAnalysisResult(null);
    setProgress(0);
    const startedAt = Date.now();
    setStartTime(startedAt);
    setProcessingTime(null);

    // Simulate progress
    const progressInterval = setInterval(() => {
      setProgress(prev => Math.min(prev + Math.random() * 15, 90));
    }, 500);

    try {
      const response = await fetch('/api/workflow', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          workflow: selectedWorkflow,
          input: activeContent.content,
        }),
      });

      clearInterval(progressInterval);

      if (!response.ok) {
        const data = await response.json().catch(() => ({}));
        throw new Error(data.error || 'El servicio tardó demasiado o no está disponible. Por favor intente de nuevo en unos momentos.');
      }

      const data = await response.json();
      setProgress(100);
      setProcessingTime(Date.now() - startedAt);
      
      setTimeout(() => {
        setAnalysisResult(data.result);
        setAnalysisState('complete');
      }, 300);
    } catch (err: any) {
      clearInterval(progressInterval);
      setAnalysisError(err.message || 'Error al procesar el análisis. Por favor intente de nuevo.');
      setAnalysisState('error');
    }
  };

  const resetAnalysis = () => {
    setAnalysisState('idle');
    setAnalysisResult(null);
    setAnalysisError(null);
    setProgress(0);
    setProcessingTime(null);
  };

  const handleFileSelect = (content: string, fileName: string) => {
    setUploadedContent(content);
    setUploadedFileName(fileName);
  };

  // If analysis is complete, show results
  if (analysisState === 'complete' && analysisResult) {
    const activeContent = getActiveContent();
    const workflowInfo = workflows.find(w => w.id === selectedWorkflow);
    
    return (
      <main className="min-h-screen bg-gray-50">
        {/* Header */}
        <header className="bg-white border-b border-gray-200">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center justify-between h-16">
              <Link href="/" className="flex items-center gap-2">
                <LegOpLogo className="h-8 w-8" />
                <span className="font-bold text-xl text-legop-900">LegOp</span>
              </Link>
              <Button variant="outline" size="sm" onClick={resetAnalysis}>
                <ArrowLeft className="w-4 h-4 mr-2" />
                Nuevo Análisis
              </Button>
            </div>
          </div>
        </header>

        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <AnalysisResult
            result={analysisResult}
            workflowName={workflowInfo?.name || 'Análisis'}
            documentName={activeContent?.name}
            processingTime={processingTime || undefined}
          />
        </div>
      </main>
    );
  }

  // If analysis is in progress, show loading
  if (analysisState === 'analyzing') {
    return (
      <main className="min-h-screen bg-gray-50">
        <header className="bg-white border-b border-gray-200">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center h-16">
              <Link href="/" className="flex items-center gap-2">
                <LegOpLogo className="h-8 w-8" />
                <span className="font-bold text-xl text-legop-900">LegOp</span>
              </Link>
            </div>
          </div>
        </header>

        <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <AnalysisLoading stage="analyzing" progress={progress} />
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <Link href="/" className="flex items-center gap-2">
              <LegOpLogo className="h-8 w-8" />
              <span className="font-bold text-xl text-legop-900">LegOp</span>
            </Link>
            <Link href="/" className="text-sm text-gray-500 hover:text-gray-700">
              Volver al inicio
            </Link>
          </div>
        </div>
      </header>

      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Page Title */}
        <div className="mb-8">
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-2">
            Analizar Contrato
          </h1>
          <p className="text-gray-600">
            Seleccione un contrato de demostración o suba su propio documento para análisis con IA
          </p>
        </div>

        {/* Error Alert */}
        {analysisState === 'error' && analysisError && (
          <Alert variant="error" title="Error en el análisis" className="mb-6">
            {analysisError}
            <button
              onClick={resetAnalysis}
              className="text-red-700 font-medium underline ml-2"
            >
              Intentar de nuevo
            </button>
          </Alert>
        )}

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Left Column - Input Selection */}
          <div className="lg:col-span-2 space-y-6">
            {/* Input Mode Tabs */}
            <Tabs
              tabs={[
                { id: 'demo', label: 'Demostración', icon: <Sparkles className="w-4 h-4" /> },
                { id: 'upload', label: 'Subir Archivo', icon: <Upload className="w-4 h-4" /> },
                { id: 'paste', label: 'Pegar Texto', icon: <ClipboardPaste className="w-4 h-4" /> },
              ]}
              activeTab={inputMode}
              onChange={(id) => {
                setInputMode(id as InputMode);
                resetAnalysis();
              }}
            />

            {/* Demo Contracts */}
            {inputMode === 'demo' && (
              <div className="space-y-4">
                <p className="text-sm text-gray-600">
                  Seleccione uno de estos contratos guatemaltecos de ejemplo para ver el análisis en acción:
                </p>
                <div className="grid gap-4">
                  {demoContracts.map((contract) => {
                    const Icon = contract.icon;
                    const isSelected = selectedDemo === contract.id;
                    return (
                      <Card
                        key={contract.id}
                        hover
                        className={`cursor-pointer transition-all ${
                          isSelected ? 'ring-2 ring-legop-500 border-legop-500' : ''
                        }`}
                      >
                        <button
                          className="w-full p-5 text-left"
                          onClick={() => setSelectedDemo(contract.id)}
                        >
                          <div className="flex items-start gap-4">
                            <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${
                              isSelected ? 'bg-legop-100' : 'bg-gray-100'
                            }`}>
                              <Icon className={`w-6 h-6 ${isSelected ? 'text-legop-600' : 'text-gray-500'}`} />
                            </div>
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center gap-2 mb-1">
                                <h3 className="font-semibold text-gray-900">{contract.title}</h3>
                                {isSelected && <Badge variant="info">Seleccionado</Badge>}
                              </div>
                              <p className="text-sm text-gray-600 mb-2">{contract.description}</p>
                              <p className="text-xs text-gray-500">{contract.details}</p>
                            </div>
                            <ChevronRight className={`w-5 h-5 mt-1 ${isSelected ? 'text-legop-500' : 'text-gray-300'}`} />
                          </div>
                        </button>
                      </Card>
                    );
                  })}
                </div>
              </div>
            )}

            {/* File Upload */}
            {inputMode === 'upload' && (
              <FileUpload
                onFileSelect={handleFileSelect}
                maxSizeMB={5}
              />
            )}

            {/* Text Paste */}
            {inputMode === 'paste' && (
              <TextPaste
                value={pastedContent}
                onChange={setPastedContent}
                placeholder="Pegue el texto completo de su contrato aquí...

Por ejemplo, copie y pegue el contenido de un PDF o documento Word que contenga el contrato que desea analizar."
                maxLength={100000}
              />
            )}
          </div>

          {/* Right Column - Workflow Selection & Action */}
          <div className="space-y-6">
            {/* Workflow Selection */}
            <Card>
              <CardContent className="p-5">
                <h3 className="font-semibold text-gray-900 mb-4">Tipo de Análisis</h3>
                <div className="space-y-3">
                  {workflows.map((workflow) => (
                    <label
                      key={workflow.id}
                      className={`flex items-start gap-3 p-3 rounded-xl border cursor-pointer transition-all ${
                        selectedWorkflow === workflow.id
                          ? 'border-legop-500 bg-legop-50'
                          : 'border-gray-200 hover:border-gray-300'
                      }`}
                    >
                      <input
                        type="radio"
                        name="workflow"
                        value={workflow.id}
                        checked={selectedWorkflow === workflow.id}
                        onChange={() => setSelectedWorkflow(workflow.id)}
                        className="mt-1 h-4 w-4 text-legop-600 focus:ring-legop-500"
                      />
                      <div>
                        <p className="font-medium text-gray-900 text-sm">{workflow.name}</p>
                        <p className="text-xs text-gray-500 mt-0.5">{workflow.description}</p>
                      </div>
                    </label>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Analyze Button */}
            <Button
              variant="primary"
              size="lg"
              className="w-full"
              disabled={!canAnalyze}
              onClick={handleAnalysis}
            >
              <Zap className="w-5 h-5 mr-2" />
              Analizar con IA
            </Button>

            {!canAnalyze && (
              <p className={`text-xs text-center ${isPasteOverLimit ? 'text-red-600 font-medium' : 'text-gray-500'}`}>
                {inputMode === 'demo' && 'Seleccione un contrato de demostración'}
                {inputMode === 'upload' && 'Suba un archivo para continuar'}
                {inputMode === 'paste' && isPasteOverLimit && 'El texto excede el límite de 100,000 caracteres'}
                {inputMode === 'paste' && !isPasteOverLimit && 'Pegue al menos 50 caracteres de texto'}
              </p>
            )}

            {/* Info Box */}
            <div className="bg-legop-50 rounded-xl p-4 border border-legop-100">
              <div className="flex gap-3">
                <Sparkles className="w-5 h-5 text-legop-600 flex-shrink-0 mt-0.5" />
                <div className="text-sm">
                  <p className="font-medium text-legop-900 mb-1">Potenciado por IA</p>
                  <p className="text-legop-700 text-xs">
                    Análisis inteligente que identifica términos clave, riesgos potenciales y obligaciones contractuales.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}

// LegOp Logo Component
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
