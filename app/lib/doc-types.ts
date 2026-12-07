// Document types the analyzer understands and the realistic parties in each one.
// Shared by the browser (role picker) and the server (prompt + validation).

export interface Party {
  id: string;
  label: string;
  /** Short explanation shown under the option so the reader can recognise themselves. */
  hint: string;
  /** Words that identify this party inside a document (used by the local detector). */
  aliases: string[];
  /** Party that may legitimately be absent from the text (an agent, a guarantor). */
  optional?: boolean;
}

export interface DocType {
  id: string;
  label: string;
  /** Keywords used by the local detector, checked against the first part of the text. */
  keywords: string[];
  parties: Party[];
  /** Clauses whose validity is often doubtful in this kind of document; the prompt asks to check them. */
  doubtful?: string[];
}

export const DOC_TYPES: DocType[] = [
  {
    id: 'arrendamiento',
    label: 'Arrendamiento (alquiler de inmueble)',
    keywords: ['arrendamiento', 'arrendatario', 'arrendante', 'arrendador', 'renta mensual', 'inquilino', 'alquiler'],
    doubtful: ['reparaciones estructurales o mayores, o todas las reparaciones, a cargo del inquilino', 'recargos por mora muy por encima del interés legal (por ejemplo, 5% mensual)', 'penalidad por terminación anticipada de varios meses de renta', 'depósito cuya deducción decide solo una de las partes o un tercero vinculado a ella'],
    parties: [
      { id: 'arrendatario', label: 'Arrendatario (inquilino)', hint: 'Usa el inmueble y paga la renta', aliases: ['arrendatario', 'inquilino'] },
      { id: 'arrendante', label: 'Arrendante (propietario)', hint: 'Es dueño del inmueble y cobra la renta', aliases: ['arrendante', 'arrendador', 'propietario'] },
      { id: 'inmobiliaria', label: 'Inmobiliaria, corredor o administrador', hint: 'Intermedia, administra o cobra una comisión', aliases: ['inmobiliaria', 'corredor', 'administrador', 'administradora', 'agente'], optional: true },
      { id: 'fiador', label: 'Fiador o codeudor', hint: 'Garantiza las obligaciones del inquilino', aliases: ['fiador', 'codeudor', 'garante'], optional: true },
    ],
  },
  {
    id: 'servicios',
    label: 'Prestación de servicios',
    keywords: ['prestación de servicios', 'servicios profesionales', 'honorarios', 'prestador', 'consultoría'],
    doubtful: ['limitaciones de responsabilidad muy bajas frente a errores profesionales'],
    parties: [
      { id: 'cliente', label: 'Cliente (contrata el servicio)', hint: 'Recibe el servicio y paga los honorarios', aliases: ['cliente', 'contratante'] },
      { id: 'prestador', label: 'Prestador del servicio', hint: 'Presta el servicio y cobra', aliases: ['prestador', 'proveedor', 'firma legal', 'consultor', 'contratista'] },
    ],
  },
  {
    id: 'compraventa',
    label: 'Compraventa',
    keywords: ['compraventa', 'vende', 'compran', 'comprador', 'vendedor', 'precio total'],
    parties: [
      { id: 'comprador', label: 'Comprador', hint: 'Adquiere el bien y paga el precio', aliases: ['comprador', 'compradores', 'adquirente'] },
      { id: 'vendedor', label: 'Vendedor', hint: 'Transfiere el bien y recibe el precio', aliases: ['vendedor', 'vendedora', 'enajenante'] },
      { id: 'banco', label: 'Banco o acreedor hipotecario', hint: 'Financia la compra con garantía sobre el bien', aliases: ['banco', 'acreedor hipotecario', 'hipoteca'], optional: true },
      { id: 'corredor', label: 'Corredor o inmobiliaria', hint: 'Intermedia la venta a cambio de comisión', aliases: ['corredor', 'inmobiliaria', 'comisión'], optional: true },
    ],
  },
  {
    id: 'confidencialidad',
    label: 'Confidencialidad (NDA)',
    keywords: ['confidencialidad', 'información confidencial', 'reveladora', 'receptora', 'no divulgación'],
    doubtful: ['penalidad fija acumulable con daños y perjuicios'],
    parties: [
      { id: 'reveladora', label: 'Parte que revela la información', hint: 'Comparte información y quiere protegerla', aliases: ['reveladora', 'revelador', 'divulgante'] },
      { id: 'receptora', label: 'Parte que recibe la información', hint: 'Recibe información y debe protegerla', aliases: ['receptora', 'receptor'] },
    ],
  },
  {
    id: 'laboral',
    label: 'Contrato de trabajo',
    keywords: ['contrato individual de trabajo', 'código de trabajo', 'patrono', 'trabajador', 'empleador', 'salario', 'jornada'],
    doubtful: ['cesión al empleador de lo que el trabajador crea fuera de la jornada y sin recursos del empleador', 'horas extra que se dan por pagadas dentro del salario', 'no competencia posterior al contrato amplia o sin compensación', 'descuentos de prestaciones o renuncias a derechos laborales irrenunciables', 'despido por causas subjetivas no previstas en el Código de Trabajo'],
    parties: [
      { id: 'trabajador', label: 'Trabajador(a)', hint: 'Presta el trabajo y recibe el salario', aliases: ['trabajador', 'trabajadora', 'empleado', 'colaborador'] },
      { id: 'empleador', label: 'Empleador (patrono)', hint: 'Contrata, dirige y paga', aliases: ['patrono', 'empleador', 'empresa', 'entidad empleadora'] },
    ],
  },
  {
    id: 'prestamo',
    label: 'Préstamo o mutuo',
    keywords: ['mutuo', 'préstamo', 'mutuante', 'mutuario', 'intereses', 'deudor', 'acreedor'],
    doubtful: ['intereses o recargos moratorios que pueden considerarse usurarios', 'saldo que fija unilateralmente el acreedor sin rendir cuentas', 'vencimiento anticipado a juicio subjetivo del acreedor', 'cobro de intereses no devengados por pago anticipado'],
    parties: [
      { id: 'deudor', label: 'Deudor (recibe el dinero)', hint: 'Recibe el préstamo y debe devolverlo', aliases: ['deudor', 'mutuario', 'prestatario'] },
      { id: 'acreedor', label: 'Acreedor (presta el dinero)', hint: 'Presta el dinero y cobra intereses', aliases: ['acreedor', 'mutuante', 'prestamista'] },
      { id: 'fiador', label: 'Fiador o garante', hint: 'Responde si el deudor no paga', aliases: ['fiador', 'garante', 'codeudor', 'avalista'], optional: true },
    ],
  },
  {
    id: 'otro',
    label: 'Otro tipo de documento',
    keywords: [],
    parties: [],
  },
];

/** Positions that make sense for any document. */
export const GENERIC_ROLES = {
  advisor: { id: 'asesor', label: 'Asesoro a una de las partes', hint: 'Revisa como abogado(a) o asesor(a) de alguien' },
  neutral: { id: 'neutral', label: 'Revisión neutral', hint: 'Sin tomar partido: riesgos y equilibrio para cada parte' },
  other: { id: 'otro', label: 'Otra posición', hint: 'Por ejemplo un socio, un tercero afectado o un comprador futuro' },
};

export type PerspectiveMode = 'party' | 'advisor' | 'neutral' | 'other';

export interface Perspective {
  mode: PerspectiveMode;
  /** Party id from the doc type (mode party or advisor). */
  partyId?: string;
  /** Free label when the doc type is "otro" or the mode is "other". */
  customLabel?: string;
  /** Name of the party in this document, when known (e.g. "Comercializadora del Norte"). */
  partyName?: string;
}

export function getDocType(id: string | undefined | null): DocType | undefined {
  return DOC_TYPES.find(d => d.id === id);
}

export function getParty(docTypeId: string, partyId: string | undefined): Party | undefined {
  return getDocType(docTypeId)?.parties.find(p => p.id === partyId);
}

/** Human description of the reader's seat, e.g. "Asesor(a) de: Arrendatario (inquilino)". */
export function describePerspective(docTypeId: string, p: Perspective | null | undefined): string {
  if (!p) return '';
  const party = getParty(docTypeId, p.partyId);
  const who = party?.label || p.customLabel || '';
  const name = p.partyName ? ` — ${p.partyName}` : '';
  switch (p.mode) {
    case 'party':
      return `${who}${name}`;
    case 'advisor':
      return `Asesor(a) de: ${who}${name}`;
    case 'neutral':
      return 'Revisión neutral';
    case 'other':
      return p.customLabel ? `Otra posición: ${p.customLabel}` : 'Otra posición';
  }
}

export type PerspectiveCheck = { ok: true } | { ok: false; error: string };

/** Server-side guard: the analysis never runs without a seat that fits the document. */
export function validatePerspective(docTypeId: string, p: Perspective | null | undefined): PerspectiveCheck {
  const docType = getDocType(docTypeId);
  if (!docType) return { ok: false, error: 'Indica qué tipo de documento es antes de continuar.' };
  if (!p || !p.mode) return { ok: false, error: 'Indica desde qué posición lees este documento.' };
  if (p.mode === 'neutral') return { ok: true };
  if (p.mode === 'other') {
    return p.customLabel && p.customLabel.trim().length >= 2
      ? { ok: true }
      : { ok: false, error: 'Describe en pocas palabras tu posición frente al documento.' };
  }
  // party or advisor: needs a party that exists for this doc type (or a free label for "otro")
  if (docType.parties.length === 0) {
    return p.customLabel && p.customLabel.trim().length >= 2
      ? { ok: true }
      : { ok: false, error: 'Indica cuál de las partes eres tú (o tu cliente).' };
  }
  if (!docType.parties.some(x => x.id === p.partyId)) {
    return { ok: false, error: `Esa posición no aplica a un documento de tipo "${docType.label}". Elige una de las partes de este documento.` };
  }
  return { ok: true };
}

export interface DetectedParty { partyId: string | null; name: string; defined_as?: string | null; clause_ref?: string | null; quote?: string | null; }
export interface Detection {
  docTypeId: string;
  confidence: 'alta' | 'media' | 'baja';
  isLegalDocument: boolean;
  title?: string;
  parties: DetectedParty[];
  snapshot?: import('./review').Snapshot;
  source: 'local' | 'model';
}

function count(text: string, word: string): number {
  const re = new RegExp(word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'gi');
  return (text.match(re) || []).length;
}

/** Free, instant keyword detector. Used for demo documents and as a fallback. */
export function detectLocally(text: string): Detection {
  const head = text.slice(0, 15000);
  const scores = DOC_TYPES.filter(d => d.keywords.length).map(d => ({
    id: d.id,
    score: d.keywords.reduce((s, k) => s + count(head, k), 0) + (count(head.slice(0, 400), d.keywords[0]) ? 6 : 0),
  })).sort((a, b) => b.score - a.score);
  const best = scores[0];
  const second = scores[1];
  const legalHints = ['cláusula', 'primera', 'segunda', 'contrato', 'partes', 'comparecen', 'escritura', 'obligaciones'].reduce((s, k) => s + count(head, k), 0);
  const isLegalDocument = legalHints >= 2;
  if (!best || best.score < 2) {
    return { docTypeId: 'otro', confidence: 'baja', isLegalDocument, parties: [], source: 'local' };
  }
  const confidence = best.score >= 6 && best.score >= (second?.score || 0) * 2 ? 'alta' : best.score >= 3 ? 'media' : 'baja';
  const docType = getDocType(best.id)!;
  const parties: DetectedParty[] = docType.parties
    .filter(p => p.aliases.some(a => count(head, a) > 0))
    .map(p => ({ partyId: p.id, name: '' }));
  return { docTypeId: best.id, confidence, isLegalDocument, parties, source: 'local' };
}

/** Occupation from the profile → party we pre-select (still shown and confirmed, never applied silently). */
export function suggestedParty(docTypeId: string, occupation: string | undefined): string | undefined {
  if (!occupation) return undefined;
  const o = occupation.toLowerCase();
  if (docTypeId === 'arrendamiento' && /(inmobiliari|corredor|bienes ra)/.test(o)) return 'inmobiliaria';
  if (docTypeId === 'compraventa' && /(inmobiliari|corredor|bienes ra)/.test(o)) return 'corredor';
  if (docTypeId === 'compraventa' && /banc/.test(o)) return 'banco';
  if (docTypeId === 'laboral' && /(recursos humanos|rrhh|talento)/.test(o)) return 'empleador';
  return undefined;
}
