// HAUS review model: named outcomes, quote check, ordering and the deterministic recommendation.
// Plain code on purpose (spec 03, recommendation.ts): the model reads and proposes, this file decides.

export type Outcome = 'rechazar' | 'negociar' | 'falta' | 'aceptar';
export type Recommendation = 'firmable' | 'firmable_con_cambios' | 'requiere_abogado';
export type Depth = 'completa' | 'rapida';
export type PositionHit = 'preferido' | 'alternativa' | 'inaceptable' | 'sin_regla';
export type FindingStatus = 'pendiente' | 'aplicado' | 'editado' | 'descartado';
export type RiskLevel = 'alta' | 'vigilar' | 'no_aplica';

export const OUTCOME_ORDER: Outcome[] = ['rechazar', 'negociar', 'falta', 'aceptar'];
export const OUTCOME_LABEL: Record<Outcome, string> = { rechazar: 'Rechazar', negociar: 'Negociar', falta: 'Falta', aceptar: 'Aceptar' };
export const RECOMMENDATION_LABEL: Record<Recommendation, string> = {
  firmable: 'Firmable',
  firmable_con_cambios: 'Firmable con cambios',
  requiere_abogado: 'Requiere abogado',
};
export const RECOMMENDATION_CLASS: Record<Recommendation, string> = { firmable: 'r-firmable', firmable_con_cambios: 'r-cambios', requiere_abogado: 'r-abogado' };

export const DISMISS_REASONS = [
  { id: 'regla_no_aplica', label: 'La regla no aplica a este contrato' },
  { id: 'ya_negociado', label: 'Ya lo negociamos' },
  { id: 'riesgo_aceptado', label: 'Aceptamos el riesgo' },
  { id: 'error_de_lectura', label: 'HAUS leyó mal la cláusula' },
  { id: 'otro', label: 'Otro motivo' },
] as const;

export interface Redline { delete_text: string; insert_text: string; }
/** Position of a quote in the contract: paragraph index and character range inside it. */
export interface Anchor { p: number; start: number; end: number; }

export interface Finding {
  id: string;
  outcome: Outcome;
  rule_key: string;
  rule_title: string;
  position_hit: PositionHit;
  clause_ref: string;
  quote: string | null;
  anchor: Anchor | null;
  redline: Redline | null;
  redline_anchor: Anchor | null;
  title_es: string;
  why_es: string;
  fallback_es: string | null;
  note_counterparty_es: string | null;
  note_internal_es: string | null;
  suggested_clause_es: string | null;
  escalate: boolean;
  risk_keys: string[];
  priority_alta: boolean;
  status: FindingStatus;
  edited_insert?: string;
  dismiss_reason?: string;
  dismiss_note?: string;
}

export interface SnapshotField { value: string; clause_ref: string | null; }
export interface Snapshot {
  value: SnapshotField | null;
  start: SnapshotField | null;
  term: SnapshotField | null;
  renewal: SnapshotField | null;
  law: SnapshotField | null;
  forum: SnapshotField | null;
  personal_data: SnapshotField | null;
}
export const SNAPSHOT_LABELS: [keyof Snapshot, string][] = [
  ['value', 'Valor'], ['start', 'Inicio'], ['term', 'Plazo'], ['renewal', 'Renovación'], ['law', 'Ley aplicable'], ['forum', 'Tribunales'], ['personal_data', 'Datos personales'],
];

/* ---------- text ---------- */

export function paragraphs(text: string): string[] {
  return text.replace(/\r\n?/g, '\n').split('\n').map(l => l.replace(/\s+$/g, '')).filter(l => l.trim().length > 0);
}

/** Normalizes for matching (case, accents kept, quotes, dashes, spaces) and keeps a map back to the original index. */
export function normalizeWithMap(s: string): { n: string; map: number[] } {
  let n = '';
  const map: number[] = [];
  let lastSpace = true;
  for (let i = 0; i < s.length; i++) {
    let c = s[i];
    if (c === '\u00ad') continue; // soft hyphen
    if (/[\u2018\u2019\u201a\u2032`´]/.test(c)) c = "'";
    else if (/[\u201c\u201d\u201e\u00ab\u00bb\u2033]/.test(c)) c = '"';
    else if (/[\u2010-\u2015\u2212]/.test(c)) c = '-';
    if (/\s/.test(c)) {
      if (lastSpace) continue;
      c = ' ';
      lastSpace = true;
    } else lastSpace = false;
    n += c.toLowerCase();
    map.push(i);
  }
  while (n.endsWith(' ')) { n = n.slice(0, -1); map.pop(); }
  return { n, map };
}

function trimQuote(q: string): string {
  return q.trim().replace(/^["'«“\s.…]+|["'»”\s…]+$/g, '').replace(/\.\.\.$/, '').trim();
}

/** Finds a quote in a paragraph. Returns the range in the original paragraph or null. */
export function findIn(paragraph: string, quote: string): { start: number; end: number } | null {
  const q = normalizeWithMap(trimQuote(quote)).n;
  if (q.length < 8) return null;
  const { n, map } = normalizeWithMap(paragraph);
  const at = n.indexOf(q);
  if (at < 0) return null;
  return { start: map[at], end: map[at + q.length - 1] + 1 };
}

/** Looks for the quote in the paragraph the model named, then in the whole document. */
export function locate(paras: string[], quote: string, hint?: number): Anchor | null {
  const order = typeof hint === 'number' && hint >= 0 && hint < paras.length ? [hint, ...paras.map((_, i) => i).filter(i => i !== hint)] : paras.map((_, i) => i);
  for (const p of order) {
    const r = findIn(paras[p], quote);
    if (r) return { p, ...r };
  }
  return null;
}

/* ---------- ordering and recommendation ---------- */

function clauseKey(ref: string): number[] {
  return (ref.match(/\d+/g) || ['9999']).slice(0, 3).map(Number);
}

export function orderFindings<T extends Pick<Finding, 'outcome' | 'priority_alta' | 'clause_ref' | 'anchor'>>(list: T[]): T[] {
  return [...list].sort((a, b) => {
    const o = OUTCOME_ORDER.indexOf(a.outcome) - OUTCOME_ORDER.indexOf(b.outcome);
    if (o) return o;
    if (a.priority_alta !== b.priority_alta) return a.priority_alta ? -1 : 1;
    const pa = a.anchor?.p ?? 1e6, pb = b.anchor?.p ?? 1e6;
    if (pa !== pb) return pa - pb;
    const ka = clauseKey(a.clause_ref), kb = clauseKey(b.clause_ref);
    for (let i = 0; i < 3; i++) if ((ka[i] ?? 0) !== (kb[i] ?? 0)) return (ka[i] ?? 0) - (kb[i] ?? 0);
    return 0;
  });
}

export interface RecommendationContext {
  hasPlaybook: boolean;
  sideConfirmed: boolean;
  neutral: boolean;
  counterparty: string;
}

const WORDS = ['cero', 'un', 'dos', 'tres', 'cuatro', 'cinco', 'seis', 'siete', 'ocho', 'nueve', 'diez'];
const count = (n: number, one: string, many: string) => `${n <= 10 ? WORDS[n] : n} ${n === 1 ? one : many}`;

/** spec 03 §Recommendation. Dismissed findings no longer count. */
export function recommend(findings: Finding[], ctx: RecommendationContext): { recommendation: Recommendation; reason: string } {
  const live = findings.filter(f => f.status !== 'descartado');
  const open = live.filter(f => f.outcome !== 'aceptar');
  const changes = open.filter(f => f.outcome === 'rechazar' || f.outcome === 'negociar');
  const missing = open.filter(f => f.outcome === 'falta');

  const lawyerReasons: string[] = [];
  if (ctx.neutral) lawyerReasons.push('es una lectura neutral, sin un lado que defender');
  if (!ctx.sideConfirmed) lawyerReasons.push('nadie confirmó el lado de la mesa');
  if (!ctx.hasPlaybook) lawyerReasons.push('no hay un playbook publicado para este tipo de contrato y este lado');
  const escalated = open.find(f => f.escalate);
  if (escalated) lawyerReasons.push(`la cláusula ${escalated.clause_ref || 'señalada'} toca una regla que tu playbook manda a un abogado`);
  const noClause = missing.find(f => !f.suggested_clause_es);
  if (noClause) lawyerReasons.push(`falta ${lower(noClause.title_es)} y no hay una cláusula sugerida`);
  const noRedline = changes.find(f => !f.redline);
  if (noRedline) lawyerReasons.push(`la cláusula ${noRedline.clause_ref || 'señalada'} necesita una redacción que HAUS no propuso`);

  if (!open.length && !lawyerReasons.length) {
    return { recommendation: 'firmable', reason: 'Firmable tal como está. Todo cumple tu playbook.' };
  }
  if (lawyerReasons.length) {
    return { recommendation: 'requiere_abogado', reason: `Requiere abogado porque ${lawyerReasons[0]}.` };
  }
  const parts: string[] = [];
  if (changes.length) parts.push(count(changes.length, 'cambio', 'cambios'));
  if (missing.length) parts.push(missing.length === 1 ? `la cláusula que falta` : `${count(missing.length, 'cláusula', 'cláusulas')} que faltan`);
  const who = ctx.counterparty || 'la otra parte';
  return { recommendation: 'firmable_con_cambios', reason: `Firmable si ${who} acepta ${parts.join(' y ')}.` };
}

function lower(s: string): string {
  const t = s.replace(/\.$/, '');
  return t.charAt(0).toLowerCase() + t.slice(1);
}

/** Text of a finding's change as it would go into the contract. */
export function insertText(f: Finding): string {
  return (f.edited_insert ?? f.redline?.insert_text ?? '').trim();
}
