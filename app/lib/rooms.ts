// The house: every finding lives in one room. Rooms are clause categories that exist in every contract type
// the app reads; each type names them in its own words. Anything that matches nothing goes to "reglas",
// so no finding is ever lost.

import { norm } from './report';

export type RoomId = 'dinero' | 'salida' | 'obligaciones' | 'garantias' | 'responsabilidad' | 'reglas';
export const ROOM_IDS: RoomId[] = ['dinero', 'salida', 'obligaciones', 'garantias', 'responsabilidad', 'reglas'];
export const FALLBACK_ROOM: RoomId = 'reglas';

/** Words that place a clause in a room (accents removed, lower case; prefixes allowed). */
const WORDS: Record<RoomId, string[]> = {
  dinero: ['renta', 'precio', 'pago', 'pagar', 'pagad', 'salario', 'sueldo', 'honorario', 'interes', 'mora', 'recargo', 'iva', 'incremento', 'aumento', 'comision',
    'bonifica', 'bono', 'tarifa', 'cuota', 'monto', 'costo', 'gasto', 'impuesto', 'factura', 'quetzal', 'descuento', 'anticipo', 'cobro', 'reembolso', 'viatico', 'aguinaldo'],
  salida: ['terminacion', 'terminar', 'rescision', 'rescindir', 'despido', 'renuncia', 'plazo', 'prorroga', 'renovacion', 'vigencia', 'vencimiento', 'desocupa',
    'preaviso', 'aviso previo', 'duracion', 'resolucion', 'salida', 'finaliza', 'periodo de prueba', 'devolucion de la informacion', 'retracto'],
  obligaciones: ['reparacion', 'mantenimiento', 'mejora', 'obra', 'uso del', 'uso de la', 'destino', 'subarr', 'inspeccion', 'jornada', 'horario', 'horas extra',
    'funciones', 'puesto', 'entrega', 'entregable', 'alcance', 'servicio', 'prestacion', 'vicio', 'estado del', 'estado de', 'traslado', 'lugar de trabajo', 'obligaciones del', 'escritura', 'inscripcion'],
  garantias: ['deposito', 'fianza', 'fiador', 'garantia', 'hipoteca', 'aval', 'codeudor', 'prenda', 'seguro', 'poliza', 'caucion', 'gravamen', 'solidari'],
  responsabilidad: ['responsabilidad', 'indemniza', 'danos', 'perjuicio', 'pena convencional', 'penalidad', 'confidencial', 'propiedad intelectual', 'creacion',
    'invencion', 'obra creada', 'no competencia', 'competir', 'exclusividad', 'divulga', 'secreto', 'saneamiento', 'eviccion', 'limitacion de responsabilidad', 'culpa', 'titulo ejecutivo', 'liquida y exigible', 'adeudad'],
  reglas: ['jurisdiccion', 'ley aplicable', 'tribunal', 'notificacion', 'arbitraje', 'domicilio', 'cesion', 'representa', 'firma', 'comparec', 'partes', 'fuero', 'idioma', 'anexo', 'modificacion'],
};

function score(text: string, room: RoomId): number {
  const t = ` ${norm(text)} `;
  return WORDS[room].reduce((s, w) => s + (t.includes(w) ? 1 : 0), 0);
}

/** Which room a finding belongs to. The clause's own heading weighs most, then the passage, then the finding and its rule. */
export function roomFor(input: { heading?: string; passage?: string; finding?: string; rule?: string; clause?: string }): RoomId {
  if (input.clause && /^partes?$/i.test(input.clause.trim()) && !/(fiador|garant|codeudor|aval)/i.test(norm(`${input.finding} ${input.rule}`))) return 'reglas';
  let best: RoomId = FALLBACK_ROOM;
  let bestScore = 0;
  for (const r of ROOM_IDS) {
    const s = score(input.heading || '', r) * 6 + score(input.passage || '', r) * 2 + score(input.finding || '', r) + score(input.rule || '', r);
    // Ties keep the earlier room; "reglas" is last on purpose, it is the room for whatever is left.
    if (s > bestScore) { best = r; bestScore = s; }
  }
  return best;
}

export interface RoomLabel { name: string; hint: string; }
const DEFAULT_LABELS: Record<RoomId, RoomLabel> = {
  dinero: { name: 'Dinero', hint: 'pagos, precios y recargos' },
  salida: { name: 'Salida', hint: 'plazos y cómo terminar' },
  obligaciones: { name: 'Obligaciones', hint: 'lo que cada parte debe hacer' },
  garantias: { name: 'Garantías', hint: 'depósitos, fianzas y seguros' },
  responsabilidad: { name: 'Responsabilidad', hint: 'daños, penas y secretos' },
  reglas: { name: 'Reglas', hint: 'partes, firmas, tribunales y lo demás' },
};
const BY_TYPE: Record<string, Partial<Record<RoomId, RoomLabel>>> = {
  arrendamiento: {
    dinero: { name: 'Renta', hint: 'renta, recargos e incrementos' },
    salida: { name: 'Salida', hint: 'plazo, prórroga y terminación' },
    obligaciones: { name: 'Obras y uso', hint: 'reparaciones, mejoras y uso del local' },
    garantias: { name: 'Garantías', hint: 'depósito, fiador y seguro' },
    responsabilidad: { name: 'Daños', hint: 'daños y quién responde' },
  },
  laboral: {
    dinero: { name: 'Salario', hint: 'salario, bonos y descuentos' },
    salida: { name: 'Salida', hint: 'prueba, despido y renuncia' },
    obligaciones: { name: 'Jornada', hint: 'horario, funciones y lugar' },
    garantias: { name: 'Garantías', hint: 'fianzas, préstamos y seguros' },
    responsabilidad: { name: 'Creaciones', hint: 'secretos, inventos y no competencia' },
  },
  servicios: {
    dinero: { name: 'Honorarios', hint: 'honorarios, gastos y forma de pago' },
    salida: { name: 'Salida', hint: 'plazo, renovación y terminación' },
    obligaciones: { name: 'El servicio', hint: 'alcance, entregables y plazos' },
    responsabilidad: { name: 'Responsabilidad', hint: 'errores, daños y límites' },
  },
  compraventa: {
    dinero: { name: 'Precio', hint: 'precio y forma de pago' },
    salida: { name: 'Plazos', hint: 'escritura, entrega y resolución' },
    obligaciones: { name: 'El inmueble', hint: 'estado, vicios y entrega' },
    garantias: { name: 'Hipoteca', hint: 'hipoteca y garantías' },
    responsabilidad: { name: 'Saneamiento', hint: 'evicción, vicios y daños' },
  },
  confidencialidad: {
    dinero: { name: 'Dinero', hint: 'penas y costos' },
    salida: { name: 'Vigencia', hint: 'plazo y devolución' },
    obligaciones: { name: 'Uso', hint: 'qué se puede hacer con la información' },
    responsabilidad: { name: 'Secretos', hint: 'qué es confidencial y quién responde' },
  },
  prestamo: {
    dinero: { name: 'Intereses', hint: 'intereses, mora y pagos' },
    salida: { name: 'Vencimiento', hint: 'plazo y vencimiento anticipado' },
    garantias: { name: 'Garantías', hint: 'fiador y garantías' },
    responsabilidad: { name: 'Cobro', hint: 'costos de cobro y saldos' },
  },
};
export function roomLabel(docTypeId: string, room: RoomId): RoomLabel {
  return BY_TYPE[docTypeId]?.[room] || DEFAULT_LABELS[room];
}

/** Assigns every item to exactly one room (tested: no item is dropped or duplicated). */
export function groupByRoom<T>(items: T[], roomOf: (t: T) => RoomId): Record<RoomId, T[]> {
  const out = Object.fromEntries(ROOM_IDS.map(r => [r, [] as T[]])) as Record<RoomId, T[]>;
  for (const it of items) {
    const r = roomOf(it);
    (out[r] || out[FALLBACK_ROOM]).push(it);
  }
  return out;
}
