// Parsing the Markdown a review comes back as: sections, the risk table, the clause text and the proposed wording.
// Pure functions, shared by the result screen, the exported report and the tests.

export type Decision = 'Aceptar' | 'Negociar' | 'No firmar así';
export const DECISIONS: Decision[] = ['Aceptar', 'Negociar', 'No firmar así'];

export interface Finding { clause: string; finding: string; rule: string; level: string; proposal: Decision | ''; affects: string; }
export interface Section { title: string; body: string; before?: string; findings?: Finding[]; after?: string; }
export type Tone = 'high' | 'mid' | 'low';

export const norm = (s: string) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim();
export const clean = (s: string) => s.replace(/\*\*/g, '').replace(/^\s*_|_\s*$/g, '').trim();
export const toneOf = (level: string): Tone => (/^(alto|alta|critico|critica)/.test(norm(clean(level))) ? 'high' : /^(medio|media|moderado)/.test(norm(clean(level))) ? 'mid' : 'low');

function splitRow(line: string): string[] {
  return line.trim().replace(/^\|/, '').replace(/\|$/, '').split(/(?<!\\)\|/).map(c => c.replace(/\\\|/g, '|').trim());
}

const ORDINALS = ['primera', 'segunda', 'tercera', 'cuarta', 'quinta', 'sexta', 'septima', 'octava', 'novena', 'decima',
  'decima primera', 'decima segunda', 'decima tercera', 'decima cuarta', 'decima quinta'];

/** "Cláusula Séptima" or "SEXTA.b" -> "7", "6.b": the short reference a lawyer writes in the margin. */
export function shortClause(raw: string): string {
  const c = clean(raw).replace(/^cl[aá]usulas?\s+/i, '').replace(/^cl\.\s*/i, '');
  const n = norm(c);
  for (let i = ORDINALS.length - 1; i >= 0; i--) {
    const m = n.match(new RegExp(`^${ORDINALS[i].replace(' ', '[\\s-]?')}\\b[\\s.,(]*(?:(?:literal|inciso|letra)\\s*)?([a-z])?\\)?$`));
    if (m) return m[1] ? `${i + 1}.${m[1]}` : String(i + 1);
  }
  const num = n.match(/^(\d{1,2})\s*[.,(\s]\s*(?:(?:literal|inciso|letra)\s*)?([a-z])\)?$/);
  if (num) return `${Number(num[1])}.${num[2]}`;
  return c || '—';
}

export function asDecision(raw: string): Decision | '' {
  const n = norm(clean(raw));
  if (n.startsWith('acept')) return 'Aceptar';
  if (n.startsWith('negoc')) return 'Negociar';
  if (n.startsWith('no firmar') || n.startsWith('rechaz')) return 'No firmar así';
  return '';
}

/** Turns a risk table (a finding column and a level column) into findings; null for any other table. */
export function parseFindings(body: string): { findings: Finding[]; before: string; after: string } | null {
  const lines = body.split('\n');
  const start = lines.findIndex((l, i) => l.trim().startsWith('|') && /^\s*\|?\s*:?-{3,}/.test(lines[i + 1] || ''));
  if (start < 0) return null;
  const head = splitRow(lines[start]).map(norm);
  const col = (re: RegExp) => head.findIndex(h => re.test(h));
  const iLevel = col(/^nivel/), iFind = col(/hallazgo|^riesgo/), iClause = col(/clausula/);
  if (iLevel < 0 || iFind < 0) return null;
  const iRule = col(/^regla|por que/), iProp = col(/propuesta|decision/), iAff = col(/afecta a/);
  let end = start + 2;
  const findings: Finding[] = [];
  for (; end < lines.length && lines[end].trim().startsWith('|'); end++) {
    const c = splitRow(lines[end]);
    if (!c[iFind]) continue;
    findings.push({
      clause: iClause >= 0 ? shortClause(c[iClause] || '') : '—',
      finding: clean(c[iFind] || ''),
      rule: iRule >= 0 ? clean(c[iRule] || '') : '',
      level: clean(c[iLevel] || ''),
      proposal: iProp >= 0 ? asDecision(c[iProp] || '') : '',
      affects: iAff >= 0 ? clean(c[iAff] || '') : '',
    });
  }
  if (!findings.length) return null;
  return { findings, before: lines.slice(0, start).join('\n').trim(), after: lines.slice(end).join('\n').trim() };
}

export function parseReport(md: string): { intro: string; sections: Section[] } {
  const parts = md.split(/^##\s+/m);
  const intro = parts.shift()?.trim() || '';
  const sections = parts.map(p => {
    const nl = p.indexOf('\n');
    const title = (nl < 0 ? p : p.slice(0, nl)).trim();
    const body = nl < 0 ? '' : p.slice(nl + 1).trim();
    const f = parseFindings(body);
    return f ? { title, body: '', before: f.before, findings: f.findings, after: f.after } : { title, body };
  });
  return { intro, sections };
}

// ---------- the contract's own text, by clause ----------

const ORD_WORDS = '(PRIMERA|SEGUNDA|TERCERA|CUARTA|QUINTA|SEXTA|S[ÉE]PTIMA|OCTAVA|NOVENA|D[ÉE]CIMA(?:[\\s-]+(?:PRIMERA|SEGUNDA|TERCERA|CUARTA|QUINTA))?)';
const HEAD_RE = new RegExp(`^(?:CL[ÁA]USULA\\s+)?${ORD_WORDS}\\s*[:.\\-–—]`, 'i');
const NUM_HEAD_RE = /^(?:CL[ÁA]USULA\s+)?(\d{1,2})[.):\-–]\s+\S/i;

/** Splits the document into its clauses, keyed by number ("7"), so a finding can show the words it is about. */
export function clauseIndex(text: string): Record<string, string> {
  const out: Record<string, string> = {};
  let key: string | null = null;
  let buf: string[] = [];
  const flush = () => { if (key && !out[key]) out[key] = buf.join(' ').replace(/\s+/g, ' ').trim(); };
  for (const raw of text.split(/\n/)) {
    const t = raw.trim();
    if (!t) continue;
    const m = t.match(HEAD_RE);
    const n = !m ? t.match(NUM_HEAD_RE) : null;
    if (m || n) {
      flush();
      key = m ? shortClause(m[1]) : String(Number(n![1]));
      buf = [t];
    } else if (key) buf.push(t);
  }
  flush();
  return out;
}

/** The clause's own title: "SÉPTIMA: TERMINACIÓN ANTICIPADA." -> "Terminación anticipada". */
export function clauseTitle(passage: string): string {
  const m = passage.match(/^[^:.\-–—]+[:.\-–—]\s*([^.;:]{3,60})[.;:]/);
  if (!m) return '';
  const t = m[1].trim().toLowerCase();
  return t.charAt(0).toUpperCase() + t.slice(1);
}

/** The passage for "7" or "6.b" (the b) item inside clause 6). */
export function passageFor(index: Record<string, string>, ref: string): string {
  const m = ref.match(/^(\d{1,2})(?:\.([a-z]))?/i);
  if (!m) return '';
  const whole = index[m[1]];
  if (!whole) return '';
  if (!m[2]) return whole;
  const re = new RegExp(`(?:^|[\\s;:,.])${m[2]}\\)\\s*([\\s\\S]*?)(?=[\\s;:,.][a-z]\\)\\s|$)`, 'i');
  const sub = whole.match(re);
  return sub ? `${m[2]}) ${sub[1].trim().replace(/;$/, '')}` : whole;
}

/** Proposed wording from the "Qué negociar" / "Cómo mitigarlos" lists, keyed by clause ("6.b"). */
export function proposedWording(sections: Section[]): Record<string, string> {
  const out: Record<string, string> = {};
  for (const s of sections) {
    if (!/negociar|mitigar|aclarar|equilibrar/i.test(norm(s.title))) continue;
    const items = s.body.split(/\n(?=\s*\d+[.)]\s)/);
    for (const it of items) {
      const quote = it.match(/propuesta[:*_\s]*[“"]([^”"]{12,})[”"]/i) || it.match(/[“"]([^”"]{30,})[”"]/);
      if (!quote) continue;
      const refs = Array.from(it.matchAll(/cl[aá]usulas?\s+([^,):*]+?)(?=[,):*]|\s+y\s)/gi)).map(r => shortClause(r[1]));
      const more = it.match(/cl[aá]usulas?\s+[^,):*]+?\s+y\s+([^,):*]+?)[):*]/i);
      if (more) refs.push(shortClause(more[1]));
      for (const r of refs) if (r && !out[r]) out[r] = quote[1].trim();
    }
  }
  return out;
}
