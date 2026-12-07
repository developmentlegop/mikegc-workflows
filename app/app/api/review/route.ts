import { NextRequest, NextResponse } from 'next/server';
import { checkRateLimit, getClientIP } from '../../../lib/rate-limit';
import { generate, isOverloaded } from '../../../lib/llm';
import { getDocType } from '../../../lib/doc-types';
import { getPlaybook } from '../../../lib/playbooks';
import { sanitizeCompany } from '../../../lib/company';
import { buildReviewSystem, buildReviewUser, ReviewSide } from '../../../lib/review-prompt';
import { Depth, Finding, locate, orderFindings, paragraphs, recommend } from '../../../lib/review';

// One review run: the model reads against the playbook, this route checks every quote,
// drops what it cannot find, orders the findings and computes the recommendation in code.

const MAX_INPUT_LENGTH = 100000;
const clip = (v: unknown, n: number): string | null => (typeof v === 'string' && v.trim() ? v.replace(/[\u0000-\u0008\u000b-\u001f]/g, ' ').replace(/\s*—\s*/g, ', ').trim().slice(0, n) : null);

function sanitizeSide(raw: any): ReviewSide | null {
  if (!raw || typeof raw !== 'object') return null;
  if (raw.mode === 'neutral') return { mode: 'neutral' };
  if (raw.mode !== 'party') return null;
  return { mode: 'party', partyId: clip(raw.partyId, 40) || undefined, roleLabel: clip(raw.roleLabel, 60) || undefined, entityName: clip(raw.entityName, 120) || undefined };
}

export async function POST(request: NextRequest) {
  const rate = checkRateLimit(`review:${getClientIP(request)}`, 6);
  if (!rate.allowed) {
    const wait = Math.ceil(rate.resetIn / 1000);
    return NextResponse.json({ error: `Demasiadas revisiones seguidas. Espera ${wait} segundos y vuelve a intentarlo.` }, { status: 429, headers: { 'Retry-After': String(wait) } });
  }
  let body: any;
  try { body = await request.json(); } catch { return NextResponse.json({ error: 'Solicitud inválida.' }, { status: 400 }); }

  const text = typeof body?.input === 'string' ? body.input : '';
  if (text.trim().length < 50) return NextResponse.json({ error: 'El documento es demasiado corto para revisarlo.' }, { status: 400 });
  if (text.length > MAX_INPUT_LENGTH) return NextResponse.json({ error: 'El documento supera los 100,000 caracteres.' }, { status: 400 });
  const docTypeId = getDocType(body?.docType) ? body.docType : 'otro';
  const side = sanitizeSide(body?.side);
  if (!side) return NextResponse.json({ error: 'Confirma tu lado de la mesa antes de revisar.' }, { status: 400 });
  const depth: Depth = body?.depth === 'rapida' ? 'rapida' : 'completa';
  const company = sanitizeCompany(body?.company);
  const playbook = side.mode === 'party' ? getPlaybook(body?.playbookId) : null;
  const counterparty = clip(body?.counterparty, 120) || '';
  const today = new Date().toLocaleDateString('es-GT', { timeZone: 'America/Guatemala', day: 'numeric', month: 'long', year: 'numeric' });
  const paras = paragraphs(text);
  const started = Date.now();

  let raw: any;
  try {
    const out = await generate(buildReviewSystem({ docTypeId, side, counterparty, playbook, depth, company, today }), buildReviewUser(paras), { json: true, maxTokens: 12000, temperature: 0.2 });
    raw = JSON.parse(out.replace(/^```(?:json)?\s*/i, '').replace(/```\s*$/, ''));
  } catch (error: any) {
    console.error('Review error:', error?.status || '', String(error?.message || '').slice(0, 300));
    if (error?.code === 'NOT_CONFIGURED') return NextResponse.json({ error: 'El servicio de revisión no está configurado.' }, { status: 503 });
    if (isOverloaded(error)) return NextResponse.json({ error: 'El motor de revisión está ocupado. Vuelve a intentarlo en un minuto.' }, { status: 503 });
    if (error instanceof SyntaxError) return NextResponse.json({ error: 'La revisión salió incompleta. Vuelve a intentarlo.' }, { status: 502 });
    return NextResponse.json({ error: 'No pudimos terminar la revisión. Vuelve a intentarlo.' }, { status: 500 });
  }

  const ruleOf = (key: string) => playbook?.rules.find(r => r.key === key) || null;
  const isAlta = (keys: string[]) => keys.some(k => company.risks[k] === 'alta');
  const findings: Finding[] = [];
  let dropped = 0;
  const seen = new Set<string>();

  for (const f of Array.isArray(raw?.findings) ? raw.findings.slice(0, 20) : []) {
    const outcome = ['rechazar', 'negociar', 'aceptar'].includes(f?.outcome) ? f.outcome : null;
    const quote = clip(f?.quote, 600);
    const title = clip(f?.title_es, 200);
    if (!outcome || !quote || !title) { dropped++; continue; }
    const hint = Number.isFinite(Number(f?.paragraph_id)) ? Number(f.paragraph_id) : undefined;
    const anchor = locate(paras, quote, hint);
    if (!anchor) { dropped++; console.warn('finding_dropped', clip(f?.rule_key, 40)); continue; }
    const key = `${anchor.p}:${anchor.start}:${outcome}`;
    if (seen.has(key)) continue;
    seen.add(key);
    const rule = ruleOf(String(f?.rule_key || ''));
    let redline = null, redline_anchor = null;
    if (outcome !== 'aceptar' && f?.redline && typeof f.redline === 'object') {
      const del = clip(f.redline.delete_text, 1200);
      const ins = clip(f.redline.insert_text, 1500);
      const at = del ? locate(paras, del, anchor.p) : null;
      if (del && ins && at && at.p === anchor.p) { redline = { delete_text: paras[at.p].slice(at.start, at.end), insert_text: ins }; redline_anchor = at; }
    }
    const risk_keys = rule?.riesgos || [];
    findings.push({
      id: `f${findings.length + 1}`,
      outcome,
      rule_key: rule?.key || 'general',
      rule_title: rule?.title || 'Revisión general',
      position_hit: rule ? (['preferido', 'alternativa', 'inaceptable'].includes(f?.position_hit) ? f.position_hit : outcome === 'aceptar' ? 'preferido' : outcome === 'rechazar' ? 'inaceptable' : 'alternativa') : 'sin_regla',
      clause_ref: clip(f?.clause_ref, 40) || '',
      quote: paras[anchor.p].slice(anchor.start, anchor.end),
      anchor,
      redline,
      redline_anchor,
      title_es: title,
      why_es: clip(f?.why_es, 600) || '',
      fallback_es: outcome === 'aceptar' ? null : clip(f?.fallback_es, 500),
      note_counterparty_es: outcome === 'aceptar' ? null : clip(f?.note_counterparty_es, 600),
      note_internal_es: clip(f?.note_internal_es, 400),
      suggested_clause_es: null,
      escalate: !!rule?.escala && outcome !== 'aceptar',
      risk_keys,
      priority_alta: outcome !== 'aceptar' && isAlta(risk_keys),
      status: 'pendiente',
    });
  }

  const missingKeys = new Set<string>();
  for (const m of Array.isArray(raw?.missing) ? raw.missing.slice(0, 6) : []) {
    const rule = ruleOf(String(m?.rule_key || ''));
    const title = clip(m?.title_es, 200) || (rule ? `Falta la cláusula de ${rule.title.toLowerCase()}.` : null);
    if (!title) continue;
    if (rule && (missingKeys.has(rule.key) || findings.some(f => f.rule_key === rule.key))) continue;
    if (rule) missingKeys.add(rule.key);
    const risk_keys = rule?.riesgos || [];
    findings.push({
      id: `f${findings.length + 1}`, outcome: 'falta', rule_key: rule?.key || 'general', rule_title: rule?.title || 'Revisión general', position_hit: rule ? 'inaceptable' : 'sin_regla',
      clause_ref: '', quote: null, anchor: null, redline: null, redline_anchor: null, title_es: title, why_es: clip(m?.why_es, 600) || '',
      fallback_es: null, note_counterparty_es: null, note_internal_es: null, suggested_clause_es: rule?.clausula || null,
      escalate: !!rule?.escala, risk_keys, priority_alta: isAlta(risk_keys), status: 'pendiente',
    });
  }

  const ordered = orderFindings(findings).map((f, i) => ({ ...f, id: `f${i + 1}` }));
  const { recommendation, reason } = recommend(ordered, { hasPlaybook: !!playbook, sideConfirmed: true, neutral: side.mode === 'neutral', counterparty });
  return NextResponse.json({
    findings: ordered, dropped, recommendation, reason,
    playbook: playbook ? { id: playbook.id, name: playbook.name, version: playbook.version, rules: playbook.rules.length } : null,
    model: 'Equilibrado', contextVersion: company.version, depth, durationMs: Date.now() - started,
  });
}
