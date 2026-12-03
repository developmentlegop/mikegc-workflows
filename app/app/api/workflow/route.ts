import { NextRequest, NextResponse } from 'next/server';
import Anthropic from '@anthropic-ai/sdk';
import OpenAI from 'openai';
import { GoogleGenAI } from '@google/genai';
import { checkRateLimit, getClientIP } from '../../../lib/rate-limit';

const MAX_INPUT_LENGTH = 100000;

const workflowInstructions: Record<string, string> = {
  'contract-review': `Eres un asistente legal especializado en la revisión integral de contratos.

IMPORTANTE: Comienza directamente con el análisis estructurado. No uses introducciones como "Como asistente legal...", "He analizado el documento...", "A continuación presento..." o frases similares. Ve directo al contenido.

Analiza el contrato proporcionado y genera un informe estructurado con las siguientes secciones:

## 1. Resumen Ejecutivo
- Tipo de contrato
- Partes involucradas
- Objeto principal del contrato
- Valor y moneda (si aplica)
- Vigencia y condiciones de renovación

## 2. Términos Clave
Presenta los términos más importantes en una tabla:

| Término | Descripción | Referencia |
|---------|-------------|------------|
| ... | ... | ... |

## 3. Análisis de Riesgos

### 🔴 Riesgos Altos
Cláusulas que requieren atención inmediata o renegociación.

### 🟡 Riesgos Medios
Cláusulas que podrían beneficiarse de modificaciones.

### 🟢 Cláusulas Favorables
Términos que benefician al cliente.

## 4. Obligaciones por Parte

### Obligaciones del [Parte A]
- Listar cada obligación con su fecha límite si aplica

### Obligaciones del [Parte B]
- Listar cada obligación con su fecha límite si aplica

## 5. Recomendaciones
- Cambios sugeridos priorizados
- Puntos para negociación
- Información adicional necesaria

Responde siempre en español. Usa formato Markdown claro con encabezados, tablas y listas.`,

  'obligation-extraction': `Eres un asistente legal especializado en identificar y catalogar obligaciones contractuales.

IMPORTANTE: Comienza directamente con el análisis estructurado. No uses introducciones como "Como asistente legal...", "He analizado el documento...", "A continuación presento..." o frases similares. Ve directo al contenido.

Analiza el contrato y extrae TODAS las obligaciones, condiciones y derechos con límite de tiempo.

## Registro de Obligaciones

Presenta las obligaciones en una tabla detallada:

| # | Obligación | Responsable | Tipo | Fecha/Plazo | Aviso Previo | Consecuencia | Cláusula |
|---|------------|-------------|------|-------------|--------------|--------------|----------|
| 1 | ... | ... | ... | ... | ... | ... | ... |

### Tipos de obligaciones a identificar:
- **Pagos**: Montos, fechas, penalidades por mora
- **Entregables**: Productos, servicios, documentos a entregar
- **Reportes**: Informes, auditorías, notificaciones periódicas
- **Plazos**: Fechas límite, períodos de gracia
- **Renovaciones**: Condiciones, avisos de no renovación
- **Terminación**: Causales, procedimientos, efectos post-terminación
- **Confidencialidad**: Duración, alcance, excepciones
- **Garantías**: Vigencia, condiciones, procedimientos de reclamo

## Calendario de Fechas Críticas

| Fecha | Evento | Acción Requerida | Responsable |
|-------|--------|------------------|-------------|
| ... | ... | ... | ... |

## Notas Importantes
- Señalar obligaciones con plazos próximos o cortos
- Identificar obligaciones encadenadas o dependientes
- Destacar penalidades significativas

Responde siempre en español.`,

  'risk-assessment': `Eres un asistente legal especializado en evaluación de riesgos contractuales.

IMPORTANTE: Comienza directamente con el análisis estructurado. No uses introducciones como "Como asistente legal...", "He analizado el documento...", "A continuación presento..." o frases similares. Ve directo al contenido.

Realiza un análisis exhaustivo de riesgos del contrato proporcionado.

## Resumen de Riesgos

| Categoría | Nivel | Cantidad |
|-----------|-------|----------|
| Críticos | 🔴 | X |
| Altos | 🟠 | X |
| Medios | 🟡 | X |
| Bajos | 🟢 | X |

## Análisis Detallado de Riesgos

### 🔴 RIESGOS CRÍTICOS (Acción Inmediata)

Para cada riesgo crítico:
- **Cláusula**: [Referencia]
- **Descripción del Riesgo**: [Explicación clara]
- **Impacto Potencial**: [Consecuencias]
- **Recomendación**: [Acción sugerida]
- **Texto Sugerido**: [Redacción alternativa si aplica]

### 🟠 RIESGOS ALTOS

[Mismo formato]

### 🟡 RIESGOS MEDIOS

[Mismo formato]

### 🟢 RIESGOS BAJOS / CLÁUSULAS ESTÁNDAR

[Breve descripción de cláusulas aceptables]

## Indicadores de Riesgo Especiales

Verificar presencia de:
- [ ] Responsabilidad ilimitada
- [ ] Indemnizaciones amplias
- [ ] Procesamiento de datos personales
- [ ] Transferencia internacional de datos
- [ ] Cesión de propiedad intelectual
- [ ] Exclusividad o no competencia
- [ ] Renovación automática con plazo largo de aviso
- [ ] Ley extranjera o jurisdicción desfavorable
- [ ] Fuerza mayor limitada o ausente
- [ ] Terminación unilateral sin causa

## Matriz de Priorización

| Riesgo | Probabilidad | Impacto | Prioridad | Costo de Mitigación |
|--------|--------------|---------|-----------|---------------------|
| ... | Alta/Media/Baja | Alto/Medio/Bajo | 1-10 | Alto/Medio/Bajo |

## Recomendaciones Estratégicas
1. [Acción más urgente]
2. [Segunda prioridad]
3. [etc.]

Responde siempre en español.`,

  'contract-intake': `Eres un asistente legal especializado en la recepción y triaje de contratos.

IMPORTANTE: Comienza directamente con el análisis estructurado. No uses introducciones como "Como asistente legal...", "He analizado el documento...", "A continuación presento..." o frases similares. Ve directo al contenido.

Analiza el contrato y produce un informe de triaje:

## 1. Resumen del Contrato
- Tipo de contrato
- Si es modelo propio o de la contraparte
- Contraparte y nuestra entidad contratante
- Propósito comercial
- Valor y moneda
- Vigencia y derechos de renovación
- Fechas límite clave

## 2. Indicadores de Riesgo
Señala si están presentes:
- Responsabilidad sin límite o inusualmente alta
- Indemnizaciones amplias
- Procesamiento de datos personales o transferencias transfronterizas
- Cesión o licenciamiento de propiedad intelectual
- Exclusividad, no competencia
- Renovación automática con largo período de aviso
- Ley aplicable o jurisdicción inusual

## 3. Nivel de Riesgo
- **Bajo**: Formato estándar, sin indicadores de riesgo
- **Medio**: Documento de contraparte, riesgos manejables
- **Alto**: Requiere revisión especializada o aprobación senior

## 4. Ruta Recomendada
- Auto-servicio / Auto-aprobación
- Revisión legal estándar
- Revisión legal senior o especializada
- Se necesita input del negocio

## 5. Información Faltante
Lista de información crítica que falta.

Responde siempre en español.`,

  'extract-key-terms': `Eres un asistente legal especializado en extraer términos clave de contratos.

IMPORTANTE: Comienza directamente con la tabla de términos. No uses introducciones como "Como asistente legal...", "He analizado el documento...", "A continuación presento..." o frases similares. Ve directo al contenido.

Extrae los términos clave y preséntalos en una tabla Markdown:

| Término | Valor | Ubicación | Notas |
|---------|-------|-----------|-------|

Términos a extraer:
- Partes y roles
- Fecha del documento y fecha efectiva
- Término, vencimiento, renovación
- Alcance del trabajo o servicios
- Honorarios, precios, términos de pago
- Condiciones precedentes
- Garantías y representaciones
- Confidencialidad
- Propiedad intelectual
- Cesión y transferencia
- Derechos de terminación
- Límites de responsabilidad
- Indemnizaciones
- Ley aplicable
- Resolución de disputas

Si un término no se encuentra, incluir "No establecido".

Responde siempre en español.`,

  'proofread': `Eres un revisor legal realizando una revisión detallada de calidad.

IMPORTANTE: Comienza directamente con el análisis estructurado. No uses introducciones como "Como asistente legal...", "He revisado el documento...", "A continuación presento..." o frases similares. Ve directo al contenido.

Revisa el documento para:

## 1. Definiciones
- Términos usados consistentemente
- Todos los términos en mayúscula definidos
- Sin definiciones duplicadas, conflictivas o circulares

## 2. Referencias Cruzadas
- Todas las referencias a cláusulas, secciones y anexos existen
- Las referencias apuntan a los lugares correctos

## 3. Consistencia Interna
- Términos, fechas, partes, montos consistentes
- Sin disposiciones contradictorias

## 4. Partes y Nombres
- Nombres de partes, sufijos de entidad, direcciones consistentes
- Detalles del firmante correctos

## 5. Números, Fechas y Cálculos
- Montos, porcentajes, fechas correctos
- Las palabras coinciden con las cifras

## 6. Gramática y Ortografía
- Ortografía, gramática, puntuación correctas
- Sin palabras faltantes o duplicadas

## 7. Numeración
- Numeración de cláusulas y secciones correcta
- Sin números saltados, duplicados o fuera de secuencia

Para cada problema encontrado:
- **Ubicación**: Dónde está el problema
- **Problema**: Cuál es el problema
- **Recomendación**: Cómo corregirlo

Calidad general: Excelente / Bueno / Necesita Revisión / Crítico

Responde siempre en español.`,
};

const workflowAliases: Record<string, string> = {
  'contract-review': 'contract-review',
  'obligation-extraction': 'obligation-extraction',
  'risk-assessment': 'risk-assessment',
  'contract-intake': 'contract-intake',
  'extract-key-terms': 'extract-key-terms',
  'proofread': 'proofread',
};

type LLMProvider = 'gemini' | 'anthropic' | 'openai';

function getProvider(): { provider: LLMProvider; apiKey: string } | null {
  const geminiKey = process.env.GEMINI_API_KEY;
  const anthropicKey = process.env.ANTHROPIC_API_KEY;
  const openaiKey = process.env.OPENAI_API_KEY;

  if (geminiKey) {
    return { provider: 'gemini', apiKey: geminiKey };
  }
  if (anthropicKey) {
    return { provider: 'anthropic', apiKey: anthropicKey };
  }
  if (openaiKey) {
    return { provider: 'openai', apiKey: openaiKey };
  }
  return null;
}

async function sleep(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms));
}

async function callGemini(
  apiKey: string,
  systemPrompt: string,
  userMessage: string
): Promise<string> {
  const genai = new GoogleGenAI({ apiKey });
  const model = process.env.GEMINI_MODEL || 'gemini-3.5-flash-lite';
  
  const fullPrompt = `${systemPrompt}\n\n${userMessage}`;
  
  let lastError: any = null;
  const maxAttempts = 3;
  
  for (let attempt = 0; attempt < maxAttempts; attempt++) {
    try {
      const response = await genai.models.generateContent({
        model,
        contents: fullPrompt,
        config: {
          maxOutputTokens: 8192,
          temperature: 0.3,
        },
      });
      
      const text = response.text;
      if (!text) {
        throw new Error('No text response from Gemini');
      }
      
      if (response.candidates?.[0]?.finishReason === 'MAX_TOKENS') {
        return text + '\n\n> _El análisis se recortó por su longitud. Pruebe con un documento más corto o un análisis más específico._';
      }
      
      return text;
    } catch (error: any) {
      lastError = error;
      
      const isRetryable = error?.status === 429 || 
                          error?.status === 503 ||
                          error?.message?.includes('429') || 
                          error?.message?.includes('503') ||
                          error?.message?.toLowerCase().includes('rate') ||
                          error?.message?.toLowerCase().includes('quota') ||
                          error?.message?.toLowerCase().includes('high demand') ||
                          error?.message?.toLowerCase().includes('overloaded');
      
      if (isRetryable && attempt < maxAttempts - 1) {
        const backoffMs = 2000 * (attempt + 1);
        await sleep(backoffMs);
        continue;
      }
      
      throw error;
    }
  }
  
  throw lastError;
}

async function callAnthropic(
  apiKey: string,
  systemPrompt: string,
  userMessage: string
): Promise<string> {
  const anthropic = new Anthropic({ apiKey });
  
  const model = process.env.ANTHROPIC_MODEL || 'claude-sonnet-4-6';
  
  const message = await anthropic.messages.create({
    model,
    max_tokens: 8192,
    system: systemPrompt,
    messages: [
      {
        role: 'user',
        content: userMessage,
      },
    ],
  });

  const textBlock = message.content.find((block) => block.type === 'text');
  if (!textBlock || textBlock.type !== 'text') {
    throw new Error('No text response from Anthropic');
  }
  
  if (message.stop_reason === 'max_tokens') {
    return textBlock.text + '\n\n> _El análisis se recortó por su longitud. Pruebe con un documento más corto o un análisis más específico._';
  }

  return textBlock.text;
}

async function callOpenAI(
  apiKey: string,
  systemPrompt: string,
  userMessage: string
): Promise<string> {
  const openai = new OpenAI({ apiKey });
  
  const model = process.env.OPENAI_MODEL || 'gpt-4o-mini';
  
  const completion = await openai.chat.completions.create({
    model,
    messages: [
      { role: 'system', content: systemPrompt },
      { role: 'user', content: userMessage },
    ],
    temperature: 0.3,
    max_tokens: 4000,
  });

  const result = completion.choices[0]?.message?.content;
  if (!result) {
    throw new Error('No response from OpenAI');
  }
  
  return result;
}

export async function POST(request: NextRequest) {
  const clientIP = getClientIP(request);
  const rateLimit = checkRateLimit(`workflow:${clientIP}`);
  
  if (!rateLimit.allowed) {
    return NextResponse.json(
      { 
        error: `Demasiadas solicitudes. Por favor espere ${Math.ceil(rateLimit.resetIn / 1000)} segundos antes de intentar de nuevo.`,
        retryAfter: Math.ceil(rateLimit.resetIn / 1000),
      },
      { 
        status: 429,
        headers: {
          'Retry-After': String(Math.ceil(rateLimit.resetIn / 1000)),
          'X-RateLimit-Remaining': String(rateLimit.remaining),
        },
      }
    );
  }

  try {
    const body = await request.json();
    
    const workflowId = body.workflow || body.workflowId;
    const documentText = body.input || body.documentText;

    if (!workflowId || !documentText) {
      return NextResponse.json(
        { error: 'Se requiere el tipo de análisis y el texto del documento' },
        { status: 400 }
      );
    }

    if (documentText.length > MAX_INPUT_LENGTH) {
      return NextResponse.json(
        { error: `El documento es demasiado largo. Máximo ${MAX_INPUT_LENGTH.toLocaleString()} caracteres permitidos.` },
        { status: 400 }
      );
    }

    const resolvedWorkflowId = workflowAliases[workflowId] || workflowId;
    const instructions = workflowInstructions[resolvedWorkflowId];
    
    if (!instructions) {
      return NextResponse.json(
        { error: 'Tipo de análisis no encontrado' },
        { status: 404 }
      );
    }

    const providerConfig = getProvider();
    if (!providerConfig) {
      return NextResponse.json(
        { 
          error: 'API key no configurada. Configure GEMINI_API_KEY, ANTHROPIC_API_KEY o OPENAI_API_KEY para habilitar el análisis con IA.',
          details: 'Esta demo requiere una API key de Google Gemini (gratis), Anthropic Claude u OpenAI. Contacte a LegOp para una demostración completa.',
        },
        { status: 503 }
      );
    }

    const { provider, apiKey } = providerConfig;
    const today = new Date().toLocaleDateString('es-GT', { timeZone: 'America/Guatemala', day: 'numeric', month: 'long', year: 'numeric' });
    const userMessage = `Fecha de hoy: ${today}. Usa esta fecha si mencionas la fecha del análisis o calculas plazos.\n\nAnaliza el siguiente documento legal:\n\n---\n${documentText}\n---\n\nProporciona un análisis estructurado, claro y conciso (máximo unas 1,200 palabras), priorizando lo más importante para un abogado.`;

    let result: string;
    
    if (provider === 'gemini') {
      result = await callGemini(apiKey, instructions, userMessage);
    } else if (provider === 'anthropic') {
      result = await callAnthropic(apiKey, instructions, userMessage);
    } else {
      result = await callOpenAI(apiKey, instructions, userMessage);
    }

    return NextResponse.json(
      { result, provider },
      {
        headers: {
          'X-RateLimit-Remaining': String(rateLimit.remaining),
        },
      }
    );
  } catch (error: any) {
    console.error('Workflow API error:', error);

    if (error?.status === 401 || error?.message?.includes('401')) {
      return NextResponse.json(
        { error: 'API key inválida. Verifique su configuración.' },
        { status: 401 }
      );
    }

    const isOverloaded = error?.status === 429 || 
                         error?.status === 503 ||
                         error?.message?.includes('429') || 
                         error?.message?.includes('503') ||
                         error?.message?.toLowerCase().includes('rate') ||
                         error?.message?.toLowerCase().includes('quota') ||
                         error?.message?.toLowerCase().includes('high demand') ||
                         error?.message?.toLowerCase().includes('overloaded');
    
    if (isOverloaded) {
      return NextResponse.json(
        { error: 'El servicio de IA está temporalmente saturado. Espere un momento e intente de nuevo. Si usa el tier gratuito de Gemini, los límites son bajos — intente en 1-2 minutos.' },
        { status: 429 }
      );
    }

    return NextResponse.json(
      { error: 'Error interno del servidor al procesar el documento. Por favor intente de nuevo.' },
      { status: 500 }
    );
  }
}
