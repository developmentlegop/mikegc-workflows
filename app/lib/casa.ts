// The house model: a review turned into rooms, lights and the words each light is about.
// Pure functions shared by the result screen, the reading screen, the export and the tests.

import { Decision, Finding, Section, Tone, clauseIndex, clauseTitle, norm, parseReport, passageFor, proposedWording, shortClause, toneOf } from './report';
import { ROOM_IDS, RoomId, roomFor } from './rooms';

export interface Item {
  key: string;
  /** 1-based, in reading order (room by room, strongest light first). */
  n: number;
  f: Finding;
  tone: Tone;
  room: RoomId;
  /** "7", "6.b" or a word such as "Partes". */
  ref: string;
  /** The clause's own title, when the document has one ("Terminación anticipada"). */
  title: string;
  passage: string;
  /** Wording proposed for the clause in the "Qué negociar" list, if any. */
  wording: string;
  section: string;
}

export interface Casa {
  intro: string;
  sections: Section[];
  items: Item[];
  byRoom: Record<RoomId, Item[]>;
  /** "Su posición" / "Resumen": the opening of the report. */
  position: Section | null;
  favor: Section | null;
  checklist: Section | null;
  /** Every other section, in the order the report gives them. */
  rest: Section[];
  counts: { high: number; mid: number; low: number; total: number; negotiate: number; refuse: number };
}

const TONE_RANK: Record<Tone, number> = { high: 0, mid: 1, low: 2 };

export function buildCasa(result: string, documentText: string): Casa {
  const { intro, sections } = parseReport(result);
  const index = clauseIndex(documentText);
  const wording = proposedWording(sections);
  const raw: Omit<Item, 'n'>[] = [];
  sections.forEach((s, si) => (s.findings || []).forEach((f, fi) => {
    const ref = shortClause(f.clause);
    const passage = passageFor(index, ref);
    const whole = index[ref.split('.')[0]] || passage;
    const title = clauseTitle(whole);
    raw.push({
      key: `${si}-${fi}`, f, tone: toneOf(f.level), ref, title, passage, section: s.title,
      wording: wording[ref] || wording[ref.split('.')[0]] || '',
      room: roomFor({ heading: title || (/^\d/.test(ref) ? '' : ref), passage, finding: f.finding, rule: f.rule, clause: ref }),
    });
  }));
  const ordered = raw
    .map((x, i) => ({ x, i }))
    .sort((a, b) => ROOM_IDS.indexOf(a.x.room) - ROOM_IDS.indexOf(b.x.room) || TONE_RANK[a.x.tone] - TONE_RANK[b.x.tone] || a.i - b.i)
    .map(({ x }, i) => ({ ...x, n: i + 1 }));
  const byRoom = Object.fromEntries(ROOM_IDS.map(r => [r, ordered.filter(x => x.room === r)])) as Record<RoomId, Item[]>;

  const plain = sections.map((s, i) => ({ s, i })).filter(({ s }) => !s.findings);
  const first = plain.find(({ s, i }) => i === 0 && /posici|resumen/.test(norm(s.title)));
  const favor = plain.find(({ s }) => /favorece|a tu favor|a su favor/.test(norm(s.title)));
  const checklist = plain.find(({ s }) => /antes de firmar/.test(norm(s.title)));
  const used = new Set([first?.i, favor?.i, checklist?.i]);
  const rest = plain.filter(({ i }) => !used.has(i)).map(({ s }) => s);

  return {
    intro, sections, items: ordered, byRoom, rest,
    position: first?.s || null, favor: favor?.s || null, checklist: checklist?.s || null,
    counts: {
      high: ordered.filter(x => x.tone === 'high').length,
      mid: ordered.filter(x => x.tone === 'mid').length,
      low: ordered.filter(x => x.tone === 'low').length,
      total: ordered.length,
      negotiate: ordered.filter(x => x.f.proposal === 'Negociar').length,
      refuse: ordered.filter(x => x.f.proposal === 'No firmar así').length,
    },
  };
}

/** A room's light: the strongest among the findings still waiting for a decision. */
export function roomLamp(items: Item[], decisions: Record<string, Decision | undefined>): 'high' | 'mid' | 'low' | 'done' | 'off' {
  if (!items.length) return 'off';
  const open = items.filter(x => !decisions[x.key]);
  if (!open.length) return 'done';
  return open.some(x => x.tone === 'high') ? 'high' : open.some(x => x.tone === 'mid') ? 'mid' : 'low';
}

const WORDS = ['Ninguna', 'Una', 'Dos', 'Tres', 'Cuatro', 'Cinco', 'Seis', 'Siete', 'Ocho', 'Nueve', 'Diez'];
export const countWord = (n: number) => WORDS[n] || String(n);

/** The headline: how many lights, and what to do about them. */
export function verdict(c: Casa['counts']): { lights: string; line: string; sub: string; tone: 'high' | 'mid' | 'calm' } | null {
  if (!c.total) return null;
  const lights = c.high ? `${countWord(c.high)} ${c.high === 1 ? 'luz roja' : 'luces rojas'}.`
    : c.mid ? `${countWord(c.mid)} ${c.mid === 1 ? 'luz ámbar' : 'luces ámbar'}.`
    : `${countWord(c.total)} ${c.total === 1 ? 'luz tenue' : 'luces tenues'}.`;
  if (c.refuse) return { lights, line: 'No lo firmes así.', sub: `${c.refuse === 1 ? 'Un punto no conviene aceptarlo' : `${c.refuse} puntos no conviene aceptarlos`} tal como está${c.refuse === 1 ? '' : 'n'} redactado${c.refuse === 1 ? '' : 's'}${c.negotiate ? `, y ${c.negotiate === 1 ? 'otro se puede negociar' : `otros ${c.negotiate} se pueden negociar`}` : ''}.`, tone: 'high' };
  if (c.negotiate) return { lights, line: 'Negócialo antes de firmar.', sub: `${c.negotiate === 1 ? 'Un punto merece' : `${c.negotiate} puntos merecen`} una contrapropuesta.`, tone: c.high ? 'high' : 'mid' };
  if (c.high) return { lights, line: 'Revísalo antes de firmar.', sub: `${c.high === 1 ? 'Un punto de riesgo alto pide' : `${c.high} puntos de riesgo alto piden`} atención antes de firmar.`, tone: 'high' };
  return { lights, line: 'Se puede firmar, con atención.', sub: 'No encontramos puntos que pidan negociar.', tone: 'calm' };
}

/** The sentence of the passage that the finding is most about, so it can be marked. */
export function markSentence(passage: string, finding: string): { before: string; mark: string; after: string } {
  const parts = passage.match(/[^.;]+[.;]?/g) || [passage];
  if (parts.length < 2) return { before: '', mark: passage, after: '' };
  const words = new Set(norm(finding).split(/[^a-z0-9ñ]+/).filter(w => w.length > 4));
  let best = 1, bestScore = -1;
  const isHeading = (p: string) => /^\s*[^a-záéíóúñ]{3,}[:.]\s*$/.test(p) || /^\s*[A-ZÁÉÍÓÚÑ\s]{3,}:\s*[A-ZÁÉÍÓÚÑ\s]{3,}\.\s*$/.test(p);
  parts.forEach((p, i) => {
    if (i === 0 && (parts.length > 2 || isHeading(p))) return; // the first sentence is usually the clause heading
    const sc = norm(p).split(/[^a-z0-9ñ]+/).filter(w => words.has(w)).length;
    if (sc > bestScore) { best = i; bestScore = sc; }
  });
  return { before: parts.slice(0, best).join(''), mark: parts[best], after: parts.slice(best + 1).join('') };
}

/** For the reading screen: the document's own clauses, placed in rooms before the review comes back. */
export function clauseRooms(text: string): Record<RoomId, string[]> {
  const index = clauseIndex(text);
  const out = Object.fromEntries(ROOM_IDS.map(r => [r, [] as string[]])) as Record<RoomId, string[]>;
  for (const [ref, passage] of Object.entries(index)) {
    const title = clauseTitle(passage) || `Cláusula ${ref}`;
    out[roomFor({ heading: clauseTitle(passage), passage, clause: ref })].push(title);
  }
  return out;
}
