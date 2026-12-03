'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import ReactMarkdown from 'react-markdown';
import { ArrowLeft, FileText, Upload, Loader2, CheckCircle, AlertCircle, Sparkles } from 'lucide-react';

interface WorkflowData {
  id: string;
  displayName: string;
  description: string;
  type: 'assistant' | 'tabular';
  availability: 'system' | 'add-on';
  practice: string;
  instructions: string;
}

const workflowsData: Record<string, WorkflowData> = {
  'contract-intake': {
    id: 'contract-intake',
    displayName: 'Recepción de Contratos',
    description: 'Clasifique una nueva solicitud de contrato o contrato entrante.',
    type: 'assistant',
    availability: 'add-on',
    practice: 'Transacciones Generales',
    instructions: `# Recepción de Contratos

## Instrucciones

Clasifique una nueva solicitud de contrato para un equipo legal interno. La entrada puede ser un contrato cargado o borrador, una solicitud comercial como un correo electrónico o formulario de admisión, o ambos.

### Capturar estos hechos:
- Tipo de contrato, y si está en nuestro formato o el del contraparte
- Contraparte, nuestra entidad contratante, y el solicitante
- Propósito comercial y materia
- Valor, moneda, y si pagamos o nos pagan
- Término, renovación, y derechos de terminación
- Fecha de firma solicitada u otra fecha límite
- Datos personales, información confidencial o propiedad intelectual involucrada

### Indicadores de Riesgo:
- Responsabilidad sin límite o inusualmente alta
- Indemnizaciones amplias
- Procesamiento de datos personales o transferencias transfronterizas
- Cesión o licenciamiento de nuestra propiedad intelectual
- Exclusividad, no competencia
- Renovación automática con largo período de aviso
- Compromisos grandes o multianuales
- Ley aplicable o foro inusual`,
  },
  'contract-markup': {
    id: 'contract-markup',
    displayName: 'Marcado de Contratos',
    description: 'Marque un contrato con cambios rastreados y comentarios.',
    type: 'assistant',
    availability: 'add-on',
    practice: 'Transacciones Generales',
    instructions: `# Marcado de Contratos

## Instrucciones

Si el usuario no ha proporcionado un contrato, solicite que cargue uno. Si no está claro qué parte representa el usuario, pregunte antes de marcar.

Lea todo el contrato, incluyendo definiciones, anexos y exhibiciones, antes de cambiar algo. Un término definido o anexo puede cambiar cómo opera una cláusula.

### Niveles de Marcado:
- **Ligero** — Solo cambios imprescindibles
- **Estándar** — Cambios imprescindibles e importantes
- **Completo** — Cambios imprescindibles, importantes y deseables

En todos los niveles, no redacte por estilo.

Haga cada cambio como un cambio rastreado para que la contraparte pueda verlo, y agregue un breve comentario al margen explicando la razón de cada cambio significativo.`,
  },
  'extract-key-terms': {
    id: 'extract-key-terms',
    displayName: 'Extracción de Términos Clave',
    description: 'Extraiga los términos legales, comerciales y operativos clave.',
    type: 'assistant',
    availability: 'system',
    practice: 'Transacciones Generales',
    instructions: `# Extracción de Términos Clave

## Instrucciones

Extraiga los términos legales, comerciales y operativos clave de los documentos cargados. Presente el resultado como una tabla Markdown concisa.

### Columnas de la tabla:
- Término
- Valor
- Ubicación
- Notas

### Términos a extraer (donde estén disponibles):
- Partes y roles
- Fecha del documento y fecha efectiva
- Término, vencimiento, renovación y derechos de extensión
- Alcance del trabajo, servicios, entregables o materia
- Honorarios, precios, términos de pago, intereses, penalidades y moneda
- Condiciones precedentes, aprobaciones, consentimientos y avisos
- Representaciones, garantías, convenios y restricciones
- Confidencialidad, propiedad de PI, protección de datos y derechos de uso
- Cesión, transferencia, cambio de control y subcontratación
- Derechos de terminación, derechos de suspensión, períodos de cura y consecuencias
- Límites de responsabilidad, indemnizaciones, exclusiones, seguros y remedios
- Ley aplicable, jurisdicción, resolución de disputas y notificación de procesos`,
  },
  'compare-documents': {
    id: 'compare-documents',
    displayName: 'Comparar Documentos',
    description: 'Compare documentos en una tabla estructurada.',
    type: 'assistant',
    availability: 'system',
    practice: 'Transacciones Generales',
    instructions: `# Comparar Documentos

## Instrucciones

Compare los documentos cargados para un revisor legal o de negocios. Enfóquese en las disposiciones, términos, riesgos y puntos comerciales que difieren entre los documentos.

Produzca la comparación como una tabla Markdown con estas columnas:
- Tema
- Una columna por cada documento cargado
- Diferencia

### Temas a comparar:
- Partes y roles
- Fecha del documento y fecha efectiva
- Término, vencimiento, renovación y derechos de extensión
- Alcance del trabajo, servicios, entregables o materia
- Honorarios, precios, términos de pago, penalidades y moneda
- Condiciones precedentes, aprobaciones, consentimientos y avisos
- Representaciones, garantías, convenios y restricciones
- Confidencialidad, propiedad de PI, protección de datos y derechos de uso
- Cesión, transferencia, cambio de control y subcontratación
- Derechos de terminación, derechos de suspensión, períodos de cura y consecuencias
- Límites de responsabilidad, indemnizaciones, exclusiones, seguros y remedios
- Ley aplicable, jurisdicción, resolución de disputas y notificación de procesos

Después de la tabla, incluya una sección breve de **Puntos Clave** con no más de cinco viñetas resumiendo las diferencias más importantes y acciones de seguimiento.`,
  },
  'proofread': {
    id: 'proofread',
    displayName: 'Revisión de Documentos',
    description: 'Revise documentos en busca de calidad y consistencia.',
    type: 'assistant',
    availability: 'system',
    practice: 'Transacciones Generales',
    instructions: `# Revisión de Documentos

## Instrucciones

Revise el documento cargado en busca de calidad de redacción, consistencia interna y errores mecánicos. Enfóquese en problemas que un abogado o revisor debería corregir antes de que el documento sea circulado, firmado o presentado.

### Categorías de Revisión:
| Categoría | Qué Revisar |
| --- | --- |
| Definiciones | Términos definidos usados consistentemente; todos los términos en mayúscula definidos; sin definiciones duplicadas, conflictivas o circulares |
| Referencias Cruzadas | Cada cláusula, sección, anexo existe y apunta al lugar correcto |
| Consistencia Interna | Términos, secciones, fechas, partes, montos que no conflictúan |
| Partes y Nombres | Nombres de partes, sufijos de entidad, detalles de registro usados consistentemente |
| Números, Fechas y Cálculos | Montos monetarios, porcentajes, fechas, plazos correctos |
| Gramática y Ortografía | Ortografía, gramática, puntuación, palabras faltantes |
| Numeración | Numeración de cláusulas, secciones, sub-cláusulas correcta |
| Formato | Encabezados, formato de listas, indentación, espaciado, fuentes consistentes |`,
  },
  'draft-from-template': {
    id: 'draft-from-template',
    displayName: 'Redactar desde Plantilla',
    description: 'Edite una plantilla con instrucciones específicas.',
    type: 'assistant',
    availability: 'system',
    practice: 'Transacciones Generales',
    instructions: `# Redactar desde Plantilla

## Instrucciones

Si el usuario no ha proporcionado un archivo de plantilla, solicite que cargue uno.

Cree una copia de la plantilla cargada y edite esa copia directamente. No recree el archivo a partir de su texto extraído, y nunca modifique la plantilla original. Preserve el formato, diseño, estilos, numeración, orden de secciones, estructura de cláusulas y otro contenido del archivo copiado a menos que el usuario solicite un cambio.

Reemplace marcadores de posición y texto de plantilla usando las instrucciones del usuario y cualquier material de apoyo. Mantenga definiciones, referencias cruzadas, nombres, fechas, anexos y exhibiciones internamente consistentes. No invente hechos faltantes; solicite información esencial o deje un marcador de posición claro donde sea apropiado.

Devuelva la copia completada en el mismo formato de archivo que la plantilla cargada.`,
  },
  'obligation-tracking': {
    id: 'obligation-tracking',
    displayName: 'Seguimiento de Obligaciones',
    description: 'Construya un registro de obligaciones a partir de contratos.',
    type: 'assistant',
    availability: 'add-on',
    practice: 'Transacciones Generales',
    instructions: `# Seguimiento de Obligaciones

## Instrucciones

Construya un registro de obligaciones a partir de los contratos cargados para que el equipo legal interno pueda rastrear qué debe hacerse, por quién y cuándo.

### Obligaciones a capturar:
- Pago, facturación y ajustes de honorarios
- Entrega, desempeño, niveles de servicio y aceptación
- Reportes, registros y auditoría
- Avisos y consentimientos, incluyendo cambio de control y cesión
- Ventanas de aviso de renovación, vencimiento y terminación
- Cumplimiento, incluyendo protección de datos, seguridad, seguros y requisitos regulatorios
- Confidencialidad, y devolución o destrucción de información
- Convenios restrictivos, como exclusividad, no solicitación y no competencia
- Obligaciones que sobreviven a la terminación o vencimiento

### Formato de Salida:
Tabla con columnas:
- Obligación
- Responsable
- Fecha Límite o Frecuencia
- Ventana de Aviso
- Consecuencia de Incumplimiento
- Referencia de Cláusula
- Notas`,
  },
  'commercial-agreement-tabular-review': {
    id: 'commercial-agreement-tabular-review',
    displayName: 'Revisión Tabular de Acuerdos Comerciales',
    description: 'Extraiga información estructurada en formato tabular.',
    type: 'tabular',
    availability: 'system',
    practice: 'Transacciones Generales',
    instructions: `# Revisión Tabular de Acuerdos Comerciales

## Propósito

Use este flujo de trabajo para revisar documentos cargados y extraer información estructurada en las columnas de revisión tabular definidas.

## Columnas:
1. **Partes** - Identifique todas las partes del acuerdo
2. **Alcance del Trabajo** - Resuma el alcance del trabajo o servicios
3. **Modifica Acuerdo Anterior** - ¿Modifica, complementa o reemplaza un acuerdo anterior?
4. **Fecha Efectiva** - Fecha efectiva o de comienzo
5. **Término** - Duración o término del acuerdo
6. **Renovación** - Provisiones de renovación
7. **Precios** - Estructura de precios
8. **Ajustes de Precio** - Mecanismos de ajuste de precio
9. **Penalidades por Pago Tardío** - Penalidades por pago tardío
10. **Valor Estimado del Contrato** - Valor total estimado
11. **Limitación de Responsabilidad** - Límites de responsabilidad
12. **Propiedad y Licenciamiento de PI** - Propiedad intelectual
13. **Cambio de Control** - Provisión de cambio de control
14. **Fuerza Mayor** - Cláusula de fuerza mayor
15. **Derechos de Terminación** - Derechos de terminación de cada parte
16. **Daños Liquidados** - Provisiones de daños liquidados
17. **Ley Aplicable** - Ley que rige el acuerdo
18. **Resolución de Disputas** - Cómo se resuelven las disputas`,
  },
};

export default function WorkflowPage() {
  const params = useParams();
  const router = useRouter();
  const workflowId = params.id as string;
  const workflow = workflowsData[workflowId];

  const [documentText, setDocumentText] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [result, setResult] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  if (!workflow) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16 text-center">
        <h1 className="text-2xl font-bold text-gray-900 mb-4">Flujo de trabajo no encontrado</h1>
        <button
          onClick={() => router.push('/')}
          className="text-legop-600 hover:text-legop-700 font-medium"
        >
          ← Volver al inicio
        </button>
      </div>
    );
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!documentText.trim()) {
      setError('Por favor ingrese el texto del documento para analizar.');
      return;
    }

    setIsProcessing(true);
    setError(null);
    setResult(null);

    try {
      const response = await fetch('/api/workflow', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          workflowId: workflow.id,
          documentText: documentText,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Error al procesar el documento');
      }

      setResult(data.result);
    } catch (err: any) {
      setError(err.message || 'Error al procesar el documento');
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <button
            onClick={() => router.push('/')}
            className="flex items-center text-gray-600 hover:text-legop-600 mb-4 transition-colors"
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Volver a flujos de trabajo
          </button>
          <div className="flex items-start justify-between">
            <div>
              <div className="flex items-center gap-3 mb-2">
                <div className="bg-legop-100 p-2 rounded-lg">
                  <FileText className="h-6 w-6 text-legop-600" />
                </div>
                <h1 className="text-2xl font-bold text-gray-900">{workflow.displayName}</h1>
              </div>
              <p className="text-gray-600 max-w-2xl">{workflow.description}</p>
            </div>
            <span
              className={`text-xs font-medium px-3 py-1 rounded-full ${
                workflow.availability === 'system'
                  ? 'bg-blue-100 text-blue-700'
                  : 'bg-purple-100 text-purple-700'
              }`}
            >
              {workflow.availability === 'system' ? 'Sistema' : 'Complemento'}
            </span>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Instructions Panel */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Instrucciones del Flujo</h2>
            <div className="prose prose-sm max-w-none markdown-content">
              <ReactMarkdown>{workflow.instructions}</ReactMarkdown>
            </div>
          </div>

          {/* Input Panel */}
          <div className="space-y-6">
            <form onSubmit={handleSubmit} className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Ejecutar Flujo de Trabajo</h2>
              
              <div className="mb-4">
                <label htmlFor="document" className="block text-sm font-medium text-gray-700 mb-2">
                  Texto del Documento
                </label>
                <textarea
                  id="document"
                  rows={12}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-legop-500 focus:border-legop-500 transition-colors"
                  placeholder="Pegue aquí el texto del contrato o documento que desea analizar..."
                  value={documentText}
                  onChange={(e) => setDocumentText(e.target.value)}
                />
              </div>

              {error && (
                <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-lg flex items-start">
                  <AlertCircle className="h-5 w-5 text-red-500 mr-3 flex-shrink-0 mt-0.5" />
                  <p className="text-red-700 text-sm">{error}</p>
                </div>
              )}

              <button
                type="submit"
                disabled={isProcessing}
                className="w-full bg-legop-600 text-white py-3 px-6 rounded-lg font-semibold hover:bg-legop-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors flex items-center justify-center"
              >
                {isProcessing ? (
                  <>
                    <Loader2 className="h-5 w-5 mr-2 animate-spin" />
                    Procesando...
                  </>
                ) : (
                  <>
                    <Sparkles className="h-5 w-5 mr-2" />
                    Ejecutar Análisis
                  </>
                )}
              </button>
            </form>

            {/* Results */}
            {result && (
              <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                <div className="flex items-center mb-4">
                  <CheckCircle className="h-5 w-5 text-green-500 mr-2" />
                  <h2 className="text-lg font-semibold text-gray-900">Resultado del Análisis</h2>
                </div>
                <div className="prose prose-sm max-w-none markdown-content bg-gray-50 p-4 rounded-lg overflow-auto max-h-[600px]">
                  <ReactMarkdown>{result}</ReactMarkdown>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
