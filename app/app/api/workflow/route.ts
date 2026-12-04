import { NextRequest, NextResponse } from 'next/server';
import { checkRateLimit, getClientIP } from '../../../lib/rate-limit';
import { Perspective, validatePerspective } from '../../../lib/doc-types';
import { sanitizeProfile } from '../../../lib/profile';
import { buildInstructions, buildUserMessage, resolveWorkflow } from '../../../lib/prompts';
import { cleanOutput, generate, isOverloaded } from '../../../lib/llm';

const MAX_INPUT_LENGTH = 100000;

function sanitizePerspective(raw: any): Perspective | null {
  if (!raw || typeof raw !== 'object') return null;
  const mode = ['party', 'advisor', 'neutral', 'other'].includes(raw.mode) ? raw.mode : null;
  if (!mode) return null;
  const clip = (v: unknown, n: number) => (typeof v === 'string' ? v.replace(/[\u0000-\u001f"]/g, ' ').trim().slice(0, n) : undefined);
  return { mode, partyId: clip(raw.partyId, 40), customLabel: clip(raw.customLabel, 120), partyName: clip(raw.partyName, 80) };
}

export async function POST(request: NextRequest) {
  const rateLimit = checkRateLimit(`workflow:${getClientIP(request)}`);
  if (!rateLimit.allowed) {
    const wait = Math.ceil(rateLimit.resetIn / 1000);
    return NextResponse.json(
      { error: `Demasiadas solicitudes. Espere ${wait} segundos e intente de nuevo.`, retryAfter: wait },
      { status: 429, headers: { 'Retry-After': String(wait), 'X-RateLimit-Remaining': '0' } }
    );
  }

  let body: any;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Solicitud inválida.' }, { status: 400 });
  }

  const workflow = resolveWorkflow(body?.workflow || body?.workflowId);
  const documentText: string = typeof (body?.input ?? body?.documentText) === 'string' ? (body.input ?? body.documentText) : '';
  if (!workflow) return NextResponse.json({ error: 'Tipo de análisis no encontrado.' }, { status: 404 });
  if (!documentText.trim()) return NextResponse.json({ error: 'Se requiere el texto del documento.' }, { status: 400 });
  if (documentText.length > MAX_INPUT_LENGTH) {
    return NextResponse.json({ error: 'El documento es demasiado largo. Máximo 100,000 caracteres.' }, { status: 400 });
  }

  // The reader's seat is required: we never pick a side silently.
  const docTypeId = typeof body?.docType === 'string' ? body.docType : '';
  const perspective = sanitizePerspective(body?.perspective);
  const check = validatePerspective(docTypeId, perspective);
  if (!check.ok) return NextResponse.json({ error: check.error, code: 'PERSPECTIVE_REQUIRED' }, { status: 400 });

  const profile = sanitizeProfile(body?.profile);
  const today = new Date().toLocaleDateString('es-GT', { timeZone: 'America/Guatemala', day: 'numeric', month: 'long', year: 'numeric' });

  try {
    const instructions = buildInstructions({ workflow, docTypeId, perspective: perspective!, profile, today });
    const raw = await generate(instructions, buildUserMessage(documentText));
    return NextResponse.json({ result: cleanOutput(raw) }, { headers: { 'X-RateLimit-Remaining': String(rateLimit.remaining) } });
  } catch (error: any) {
    console.error('Workflow error:', error?.status || '', String(error?.message || '').slice(0, 300));
    if (error?.code === 'NOT_CONFIGURED') {
      return NextResponse.json({ error: 'El servicio de análisis no está configurado. Contacte al administrador.' }, { status: 503 });
    }
    if (isOverloaded(error)) {
      return NextResponse.json({ error: 'El servicio está recibiendo muchas solicitudes. Espere un minuto e intente de nuevo.', retryAfter: 30 }, { status: 429 });
    }
    return NextResponse.json({ error: 'No pudimos completar el análisis. Intente de nuevo en unos momentos.' }, { status: 500 });
  }
}
