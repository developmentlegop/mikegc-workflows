// What HAUS knows about the company (screen 9 of the PRD). Stored in this browser for the demo.
import type { RiskLevel } from './review';

export const RISKS: { key: string; label: string; hint: string }[] = [
  { key: 'datos_personales', label: 'Datos personales', hint: 'Datos de clientes, empleados o tarjetahabientes' },
  { key: 'limite_responsabilidad', label: 'Límite de responsabilidad', hint: 'Cuánto puedes reclamar o te pueden reclamar' },
  { key: 'pagos', label: 'Pagos y flujo de caja', hint: 'Plazos de pago, aumentos, depósitos' },
  { key: 'renovacion_automatica', label: 'Renovaciones automáticas', hint: 'Contratos que se renuevan sin que nadie decida' },
  { key: 'terminacion', label: 'Salida del contrato', hint: 'Poder terminar a tiempo y sin penalidades' },
  { key: 'garantias_personales', label: 'Garantías personales', hint: 'Fianzas de socios o representantes' },
  { key: 'propiedad_intelectual', label: 'Propiedad intelectual', hint: 'Marcas, software, contenidos' },
  { key: 'confidencialidad', label: 'Confidencialidad', hint: 'Información comercial y secretos' },
  { key: 'penalidades', label: 'Multas y penalidades', hint: 'Montos fijos por incumplir' },
  { key: 'ley_extranjera', label: 'Ley y tribunales de otro país', hint: 'Litigar fuera de Guatemala' },
  { key: 'laboral', label: 'Temas laborales', hint: 'Personal, no contratación, prestaciones' },
];

export const LEVELS: { id: RiskLevel; label: string }[] = [
  { id: 'alta', label: 'Prioridad alta' },
  { id: 'vigilar', label: 'Vigilar' },
  { id: 'no_aplica', label: 'No aplica' },
];

export interface Company {
  name: string;
  legalName: string;
  industry: string;
  country: string;
  reviewer: string;
  reviewerRole: string;
  risks: Record<string, RiskLevel>;
  notes: string;
  version: number;
  publishedAt: string;
}

export const DEFAULT_COMPANY: Company = {
  name: 'Altamira Pagos',
  legalName: 'Altamira Pagos, S.A.',
  industry: 'Procesamiento de pagos con tarjeta para comercios',
  country: 'Guatemala',
  reviewer: 'Lucía Méndez',
  reviewerRole: 'Directora Legal',
  risks: {
    datos_personales: 'alta', limite_responsabilidad: 'alta', pagos: 'vigilar', renovacion_automatica: 'vigilar', terminacion: 'vigilar',
    garantias_personales: 'alta', propiedad_intelectual: 'vigilar', confidencialidad: 'vigilar', penalidades: 'vigilar', ley_extranjera: 'vigilar', laboral: 'no_aplica',
  },
  notes: '',
  version: 1,
  publishedAt: '2026-12-02',
};

export const COMPANY_KEY = 'haus.company.v1';
export const COMPANY_EVENT = 'haus-company';

const clip = (v: unknown, n: number, d = '') => (typeof v === 'string' ? v.replace(/[\u0000-\u001f]/g, ' ').trim().slice(0, n) : d);

export function sanitizeCompany(raw: any): Company {
  const c = raw && typeof raw === 'object' ? raw : {};
  const risks: Record<string, RiskLevel> = { ...DEFAULT_COMPANY.risks };
  if (c.risks && typeof c.risks === 'object') for (const r of RISKS) if (['alta', 'vigilar', 'no_aplica'].includes(c.risks[r.key])) risks[r.key] = c.risks[r.key];
  return {
    name: clip(c.name, 80) || DEFAULT_COMPANY.name,
    legalName: clip(c.legalName, 120) || clip(c.name, 80) || DEFAULT_COMPANY.legalName,
    industry: clip(c.industry, 160),
    country: clip(c.country, 40) || 'Guatemala',
    reviewer: clip(c.reviewer, 60) || DEFAULT_COMPANY.reviewer,
    reviewerRole: clip(c.reviewerRole, 60),
    risks,
    notes: clip(c.notes, 1200),
    version: Number.isFinite(c.version) ? Math.max(1, Math.min(999, Math.floor(c.version))) : 1,
    publishedAt: clip(c.publishedAt, 20) || DEFAULT_COMPANY.publishedAt,
  };
}

export function loadCompany(): Company {
  if (typeof window === 'undefined') return DEFAULT_COMPANY;
  try { const raw = localStorage.getItem(COMPANY_KEY); return raw ? sanitizeCompany(JSON.parse(raw)) : DEFAULT_COMPANY; } catch { return DEFAULT_COMPANY; }
}

export function saveCompany(c: Company) {
  localStorage.setItem(COMPANY_KEY, JSON.stringify(c));
  window.dispatchEvent(new Event(COMPANY_EVENT));
}

export function initials(name: string): string {
  return name.split(/\s+/).filter(Boolean).slice(0, 2).map(w => w[0]!.toUpperCase()).join('') || 'H';
}
