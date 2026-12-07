// Reviews live in this browser for the demo (localStorage). In the product they are rows in
// reviews / review_findings with row-level security (spec 03 §1).
import type { DetectedParty, Detection } from './doc-types';
import type { Depth, Finding, Recommendation, Snapshot } from './review';

export interface Draft {
  fileName: string;
  text: string;
  source: 'archivo' | 'texto' | 'ejemplo';
  detection: Detection | null;
  createdAt: number;
}

export interface ReviewRecord {
  id: string;
  createdAt: number;
  fileName: string;
  title: string;
  text: string;
  docTypeId: string;
  side: { mode: 'party' | 'neutral'; partyId?: string; roleLabel?: string; entityName?: string };
  counterparty: string;
  parties: DetectedParty[];
  depth: Depth;
  playbook: { id: string; name: string; version: string; rules: number } | null;
  snapshot: Snapshot | null;
  findings: Finding[];
  dropped: number;
  recommendation: Recommendation;
  reason: string;
  model: string;
  contextVersion: number;
  durationMs: number;
}

const DRAFT_KEY = 'haus.draft.v1';
const REVIEWS_KEY = 'haus.reviews.v1';
export const REVIEWS_EVENT = 'haus-reviews';

export function saveDraft(d: Draft) { sessionStorage.setItem(DRAFT_KEY, JSON.stringify(d)); }
export function loadDraft(): Draft | null {
  try { const raw = sessionStorage.getItem(DRAFT_KEY); return raw ? JSON.parse(raw) : null; } catch { return null; }
}
export function clearDraft() { sessionStorage.removeItem(DRAFT_KEY); }

export function listReviews(): ReviewRecord[] {
  if (typeof window === 'undefined') return [];
  try { const raw = localStorage.getItem(REVIEWS_KEY); const list = raw ? JSON.parse(raw) : []; return Array.isArray(list) ? list : []; } catch { return []; }
}
export function getReview(id: string): ReviewRecord | null { return listReviews().find(r => r.id === id) || null; }
export function saveReview(r: ReviewRecord) {
  const list = listReviews().filter(x => x.id !== r.id);
  list.unshift(r);
  // Keep the last 12 so the browser storage does not fill up with contract text.
  const trimmed = list.slice(0, 12);
  try { localStorage.setItem(REVIEWS_KEY, JSON.stringify(trimmed)); }
  catch { localStorage.setItem(REVIEWS_KEY, JSON.stringify(trimmed.slice(0, 4))); }
  window.dispatchEvent(new Event(REVIEWS_EVENT));
}
export function deleteReview(id: string) {
  localStorage.setItem(REVIEWS_KEY, JSON.stringify(listReviews().filter(r => r.id !== id)));
  window.dispatchEvent(new Event(REVIEWS_EVENT));
}
export function newId(): string { return Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4); }

export function waitingDecision(r: ReviewRecord): number {
  return r.findings.filter(f => f.outcome !== 'aceptar' && f.status === 'pendiente').length;
}

export function statusLabel(r: ReviewRecord): string {
  const n = waitingDecision(r);
  if (n) return 'Espera tu decisión';
  return 'Decidida';
}

export function shortDate(ts: number): string {
  const d = new Date(ts);
  const today = new Date();
  if (d.toDateString() === today.toDateString()) return 'Hoy';
  const y = new Date(today); y.setDate(today.getDate() - 1);
  if (d.toDateString() === y.toDateString()) return 'Ayer';
  return d.toLocaleDateString('es-GT', { day: 'numeric', month: 'short' }).replace('.', '');
}

export function sideLabel(r: Pick<ReviewRecord, 'side'>): string {
  if (r.side.mode === 'neutral') return 'Neutral';
  return (r.side.roleLabel || '').replace(/^(el|la|los|las)\s+/i, '').replace(/^./, c => c.toUpperCase()) || 'Sin definir';
}
