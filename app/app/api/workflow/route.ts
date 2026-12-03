import { NextRequest, NextResponse } from 'next/server';
import Anthropic from '@anthropic-ai/sdk';
import OpenAI from 'openai';

const workflowInstructions: Record<string, string> = {
  'contract-intake': `You are a legal assistant specialized in contract intake and triage for in-house legal teams.

Analyze the provided contract or request and produce:

1. **Resumen del Contrato (Contract Summary)**
   - Contract type and whether it's on our paper or counterparty's
   - Counterparty and our contracting entity
   - Business purpose
   - Value and currency
   - Term and renewal rights
   - Key deadlines

2. **Indicadores de Riesgo (Risk Indicators)**
   Flag any of these if present:
   - Uncapped or unusually high liability
   - Broad indemnities
   - Personal data processing or cross-border transfers
   - Assignment or licensing of IP
   - Exclusivity, non-competes
   - Automatic renewal with long notice period
   - Unusual governing law or forum

3. **Nivel de Riesgo (Risk Tier)**
   - Bajo (Low): Standard form, no risk indicators
   - Medio (Medium): Counterparty paper, addressable risks
   - Alto (High): Needs specialist input or senior approval

4. **Ruta Recomendada (Recommended Route)**
   - Self-service / Auto-aprobación
   - Standard legal review
   - Senior legal or specialist review
   - Business input needed

5. **Información Faltante (Missing Information)**
   List any critical missing information.

Respond in Spanish. Use clear headings and bullet points.`,

  'contract-markup': `You are a legal assistant specialized in contract markup and negotiation.

Review the provided contract and provide:

1. **Resumen Ejecutivo (Executive Summary)**
   Brief overview of the contract and key terms.

2. **Cambios Recomendados (Recommended Changes)**
   For each issue identified, provide:
   - **Cláusula**: The clause or section
   - **Problema**: The issue or concern
   - **Cambio Propuesto**: The recommended change
   - **Justificación**: Why this change matters
   - **Posición Alternativa**: Fallback if counterparty rejects

3. **Prioridad de Cambios (Priority)**
   - Imprescindible (Must-have)
   - Importante (Important)
   - Deseable (Nice-to-have)

4. **Puntos para Discusión Comercial (Business Discussion Points)**
   Issues that need business input rather than legal changes.

Respond in Spanish. Focus on protecting the client's interests.`,

  'extract-key-terms': `You are a legal assistant specialized in extracting key terms from contracts.

Extract key terms from the provided document and present as a Markdown table with these columns:

| Término | Valor | Ubicación | Notas |
|---------|-------|-----------|-------|

Extract these terms where available:
- Partes y roles (Parties and roles)
- Fecha del documento y fecha efectiva (Document and effective dates)
- Término, vencimiento, renovación (Term, expiry, renewal)
- Alcance del trabajo o servicios (Scope of work/services)
- Honorarios, precios, términos de pago (Fees, pricing, payment terms)
- Condiciones precedentes (Conditions precedent)
- Garantías y representaciones (Warranties and representations)
- Confidencialidad (Confidentiality)
- Propiedad intelectual (IP ownership)
- Cesión y transferencia (Assignment and transfer)
- Derechos de terminación (Termination rights)
- Límites de responsabilidad (Liability caps)
- Indemnizaciones (Indemnities)
- Ley aplicable (Governing law)
- Resolución de disputas (Dispute resolution)

Include the best available clause, section, or page reference in the Location column.
If a key term is not found, include "No establecido" (Not stated).

Respond in Spanish.`,

  'compare-documents': `You are a legal assistant specialized in comparing legal documents.

Compare the documents and produce a Markdown table with:
- Tema (Topic)
- Document columns (use document names or labels)
- Diferencia (Difference)

After the table, include **Puntos Clave** (Key Takeaways) with up to 5 bullets.

Compare across topics including:
- Parties and roles
- Dates and term
- Scope and deliverables
- Pricing and payment
- Representations and warranties
- Confidentiality and IP
- Termination rights
- Liability and indemnities
- Governing law and disputes

Respond in Spanish.`,

  'proofread': `You are a legal proofreader performing a detailed quality review.

Review the document for:

1. **Definiciones (Definitions)**
   - Terms used consistently
   - All capitalized terms defined
   - No duplicate, conflicting, or circular definitions

2. **Referencias Cruzadas (Cross-References)**
   - All clause, section, schedule references exist
   - References point to correct places

3. **Consistencia Interna (Internal Consistency)**
   - Terms, dates, parties, amounts consistent throughout
   - No conflicting provisions

4. **Partes y Nombres (Parties and Entity Names)**
   - Party names, entity suffixes, addresses consistent
   - Signatory details correct

5. **Números, Fechas y Cálculos (Numbers, Dates, Calculations)**
   - Amounts, percentages, dates correct
   - Words match figures

6. **Gramática y Ortografía (Grammar and Spelling)**
   - Spelling, grammar, punctuation correct
   - No missing or duplicate words

7. **Numeración (Numbering)**
   - Clause, section numbering correct
   - No skipped, duplicate, or out-of-sequence numbers

8. **Formato (Formatting)**
   - Headings, lists, indentation consistent
   - Font and emphasis consistent

For each issue found, state:
- **Ubicación**: Where the issue is
- **Problema**: What the issue is
- **Recomendación**: How to fix it

Rate overall document quality: Excelente / Bueno / Necesita Revisión / Crítico

Respond in Spanish.`,

  'draft-from-template': `You are a legal assistant helping to draft from a template.

Review the template and:
1. Identify all placeholders and fields that need to be filled
2. List any missing information needed to complete the document
3. Suggest improvements or additions based on best practices

Respond in Spanish.`,

  'obligation-tracking': `You are a legal assistant building an obligations register.

Extract all obligations, conditions, and time-limited rights from the contract.

Create a Markdown table with these columns:

| Obligación | Responsable | Fecha Límite | Ventana de Aviso | Consecuencia | Cláusula | Notas |
|------------|-------------|--------------|------------------|--------------|----------|-------|

Include obligations related to:
- Pago y facturación (Payment and invoicing)
- Entrega y desempeño (Delivery and performance)
- Reportes y auditoría (Reporting and audit)
- Avisos y consentimientos (Notices and consents)
- Renovación y terminación (Renewal and termination)
- Cumplimiento regulatorio (Compliance)
- Confidencialidad (Confidentiality)
- Convenios restrictivos (Restrictive covenants)
- Obligaciones post-terminación (Post-termination obligations)

For each obligation with a calculable due date, include the calculation in Notes.

Respond in Spanish.`,

  'commercial-agreement-tabular-review': `You are a legal assistant performing a tabular review of commercial agreements.

Extract information into this structured format:

| Columna | Información Extraída |
|---------|---------------------|
| Partes | Full legal names, jurisdiction, roles |
| Alcance del Trabajo | Key deliverables, obligations, limitations |
| Modifica Acuerdo Anterior | Yes/No, if yes identify the earlier agreement |
| Fecha Efectiva | Effective or commencement date |
| Término | Duration, initial term length |
| Renovación | Auto/manual, renewal period, notice requirements |
| Precios | Fees, rates, payment schedule, currency |
| Ajustes de Precio | Indexation, volume adjustments, caps |
| Penalidades por Pago Tardío | Interest rates, suspension rights |
| Valor Estimado del Contrato | Total value with assumptions |
| Limitación de Responsabilidad | Caps, exclusions, carve-outs |
| Propiedad de PI | Pre-existing IP, new IP, licenses |
| Cambio de Control | Definition, consent requirements, rights |
| Fuerza Mayor | Qualifying events, suspension, termination rights |
| Derechos de Terminación | For convenience, for cause, cure periods |
| Daños Liquidados | Triggers, rate, cap, exclusivity |
| Ley Aplicable | Governing jurisdiction |
| Resolución de Disputas | Litigation/arbitration, forum, language |

Include clause references where available.

Respond in Spanish.`,
};

type LLMProvider = 'anthropic' | 'openai';

function getProvider(): { provider: LLMProvider; apiKey: string } | null {
  const anthropicKey = process.env.ANTHROPIC_API_KEY;
  const openaiKey = process.env.OPENAI_API_KEY;

  if (anthropicKey) {
    return { provider: 'anthropic', apiKey: anthropicKey };
  }
  if (openaiKey) {
    return { provider: 'openai', apiKey: openaiKey };
  }
  return null;
}

async function callAnthropic(
  apiKey: string,
  systemPrompt: string,
  userMessage: string
): Promise<string> {
  const anthropic = new Anthropic({ apiKey });
  
  const model = process.env.ANTHROPIC_MODEL || 'claude-3-haiku-20240307';
  
  const message = await anthropic.messages.create({
    model,
    max_tokens: 4096,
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
  try {
    const body = await request.json();
    const { workflowId, documentText } = body;

    if (!workflowId || !documentText) {
      return NextResponse.json(
        { error: 'Se requiere el ID del flujo de trabajo y el texto del documento' },
        { status: 400 }
      );
    }

    const instructions = workflowInstructions[workflowId];
    if (!instructions) {
      return NextResponse.json(
        { error: 'Flujo de trabajo no encontrado' },
        { status: 404 }
      );
    }

    const providerConfig = getProvider();
    if (!providerConfig) {
      return NextResponse.json(
        { 
          error: 'API key no configurada. Configure ANTHROPIC_API_KEY o OPENAI_API_KEY para habilitar el análisis con IA.',
          details: 'Esta demo requiere una API key de Anthropic Claude (preferido) u OpenAI. Contacte a LegOp para una demostración completa.',
        },
        { status: 503 }
      );
    }

    const { provider, apiKey } = providerConfig;
    const userMessage = `Analice el siguiente documento:\n\n${documentText}`;

    let result: string;
    
    if (provider === 'anthropic') {
      result = await callAnthropic(apiKey, instructions, userMessage);
    } else {
      result = await callOpenAI(apiKey, instructions, userMessage);
    }

    return NextResponse.json({ result, provider });
  } catch (error: any) {
    console.error('Workflow API error:', error);

    if (error?.status === 401 || error?.message?.includes('401')) {
      return NextResponse.json(
        { error: 'API key inválida. Verifique su configuración.' },
        { status: 401 }
      );
    }

    if (error?.status === 429 || error?.message?.includes('rate')) {
      return NextResponse.json(
        { error: 'Límite de tasa excedido. Intente de nuevo en unos momentos.' },
        { status: 429 }
      );
    }

    return NextResponse.json(
      { error: 'Error interno del servidor al procesar el documento' },
      { status: 500 }
    );
  }
}
