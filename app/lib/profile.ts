// Reader profile. Stored in the browser (localStorage) and sent with each analysis request.

export interface Profile {
  name: string;
  occupation: string;
  industry: string;
  country: string;
  tone: 'formal' | 'cercano';
  length: 'breve' | 'estandar' | 'detallado';
  language: 'sencillo' | 'tecnico';
  riskStance: 'conservador' | 'equilibrado' | 'comercial';
  priorities: string[];
  notes: string;
}

export const OCCUPATIONS = [
  'Abogado(a) en ejercicio',
  'Asesor(a) legal interno / gerente legal',
  'Empresario(a) o dueño(a) de negocio',
  'Gerencia, administración o compras',
  'Agente inmobiliario o corredor',
  'Recursos humanos',
  'Banca o finanzas',
  'Persona particular',
  'Estudiante de derecho',
];

export const COUNTRIES = ['Guatemala', 'El Salvador', 'Honduras', 'Nicaragua', 'Costa Rica', 'Panamá', 'México', 'Estados Unidos', 'Otro'];

export const PRIORITIES: { id: string; label: string }[] = [
  { id: 'dinero', label: 'Dinero: pagos, penalidades y costos ocultos' },
  { id: 'salida', label: 'Plazos, renovación y cómo salir del contrato' },
  { id: 'responsabilidad', label: 'Responsabilidad, garantías e indemnizaciones' },
  { id: 'cumplimiento', label: 'Cumplimiento legal y validez' },
  { id: 'relacion', label: 'Mantener una buena relación con la otra parte' },
];

export const DEFAULT_PROFILE: Profile = {
  name: '',
  occupation: '',
  industry: '',
  country: 'Guatemala',
  tone: 'formal',
  length: 'estandar',
  language: 'sencillo',
  riskStance: 'equilibrado',
  priorities: [],
  notes: '',
};

const clip = (v: unknown, n: number) => (typeof v === 'string' ? v.replace(/[\u0000-\u001f]/g, ' ').trim().slice(0, n) : '');
const oneOf = <T extends string>(v: unknown, allowed: readonly T[], d: T): T => (allowed.includes(v as T) ? (v as T) : d);

/** Never trust what the browser sends: clamp every field. */
export function sanitizeProfile(raw: any): Profile {
  const p = raw && typeof raw === 'object' ? raw : {};
  return {
    name: clip(p.name, 80),
    occupation: clip(p.occupation, 80),
    industry: clip(p.industry, 120),
    country: clip(p.country, 40) || 'Guatemala',
    tone: oneOf(p.tone, ['formal', 'cercano'] as const, 'formal'),
    length: oneOf(p.length, ['breve', 'estandar', 'detallado'] as const, 'estandar'),
    language: oneOf(p.language, ['sencillo', 'tecnico'] as const, 'sencillo'),
    riskStance: oneOf(p.riskStance, ['conservador', 'equilibrado', 'comercial'] as const, 'equilibrado'),
    priorities: Array.isArray(p.priorities) ? p.priorities.filter((x: unknown) => PRIORITIES.some(pr => pr.id === x)).slice(0, 5) : [],
    notes: clip(p.notes, 500),
  };
}

export function isProfileSet(p: Profile): boolean {
  return Boolean(p.name || p.occupation || p.industry || p.notes || p.priorities.length);
}

export const PROFILE_KEY = 'haus.profile.v1';
/** Storage key used before the HAUS rebrand; read once so a saved profile is not lost. */
const LEGACY_PROFILE_KEY = 'legop.profile.v1';
export const PROFILE_EVENT = 'haus-profile';

export function loadProfile(): Profile {
  if (typeof window === 'undefined') return DEFAULT_PROFILE;
  try {
    const raw = window.localStorage.getItem(PROFILE_KEY) ?? window.localStorage.getItem(LEGACY_PROFILE_KEY);
    return raw ? sanitizeProfile(JSON.parse(raw)) : DEFAULT_PROFILE;
  } catch {
    return DEFAULT_PROFILE;
  }
}

export function saveProfile(p: Profile) {
  window.localStorage.setItem(PROFILE_KEY, JSON.stringify(sanitizeProfile(p)));
  window.dispatchEvent(new Event(PROFILE_EVENT));
}

export const LENGTH_WORDS: Record<Profile['length'], number> = { breve: 450, estandar: 900, detallado: 1500 };

export function styleSummary(p: Profile): string[] {
  return [
    p.tone === 'formal' ? 'Formal (usted)' : 'Cercano (tú)',
    p.length === 'breve' ? 'Breve' : p.length === 'detallado' ? 'Detallado' : 'Extensión estándar',
    p.language === 'tecnico' ? 'Lenguaje técnico' : 'Lenguaje sencillo',
  ];
}

/** Quick starting points, used on the entry screen and in the profile page. */
export const PROFILE_PRESETS: { label: string; hint: string; p: Partial<Profile> }[] = [
  { label: 'Abogado(a)', hint: 'Técnico, detallado', p: { occupation: 'Abogado(a) en ejercicio', tone: 'formal', language: 'tecnico', length: 'detallado', riskStance: 'conservador' } },
  { label: 'Empresario(a)', hint: 'Sencillo, al grano', p: { occupation: 'Empresario(a) o dueño(a) de negocio', tone: 'cercano', language: 'sencillo', length: 'breve', riskStance: 'comercial' } },
  { label: 'Agente inmobiliario', hint: 'Sencillo, estándar', p: { occupation: 'Agente inmobiliario o corredor', tone: 'cercano', language: 'sencillo', length: 'estandar', riskStance: 'equilibrado' } },
  { label: 'Persona que firma', hint: 'Sin jerga, con el porqué', p: { occupation: 'Persona particular', tone: 'cercano', language: 'sencillo', length: 'detallado', riskStance: 'conservador' } },
];
