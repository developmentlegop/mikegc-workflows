// PRECIOS DE REFERENCIA. Mau confirmó el 7 de diciembre de 2026 que van a cambiar.
// Todo lo que muestra /planes sale de este archivo: cambiar un número aquí lo cambia en toda la app.
// En el producto los precios se leen de Stripe (spec 10), nunca quedan escritos en el código.

export const PRICING_IS_PLACEHOLDER = true;
export const PRICING_NOTE = 'Precios de referencia. Pueden cambiar antes del lanzamiento.';
export const CURRENCY = 'US$';
export const TRIAL_DAYS = 14;

export interface Plan {
  id: 'trae-tu-llave' | 'todo-incluido' | 'equipo';
  name: string;
  /** null means "a cotizar". */
  monthly: number | null;
  users: string;
  model: string;
  detail: string;
  trial: string;
}

export const PLANS: Plan[] = [
  {
    id: 'trae-tu-llave', name: 'Trae tu llave', monthly: 75, users: '1 a 5 personas por departamento',
    model: 'Tu propia llave de Anthropic, OpenAI, Google u otro proveedor',
    detail: 'Tus documentos quedan bajo tu propio contrato con ese proveedor.',
    trial: 'En la prueba agregas tu llave y la probamos antes de guardarla.',
  },
  {
    id: 'todo-incluido', name: 'Todo incluido', monthly: 300, users: '1 a 5 personas por departamento',
    model: 'El modelo de HAUS, sin configurar nada',
    detail: 'Incluye uso hasta un límite mensual que todavía estamos definiendo.',
    trial: 'La prueba incluye 10 revisiones completas.',
  },
  {
    id: 'equipo', name: 'Equipo o empresa', monthly: null, users: '6 personas o más',
    model: 'Tu llave o el modelo de HAUS', detail: 'Cotizamos por equipo, con factura y pago anual.', trial: 'Te armamos la prueba con tu equipo.',
  },
];

export function priceText(p: Plan): string {
  return p.monthly === null ? 'A cotizar' : `${CURRENCY}${p.monthly.toLocaleString('en-US')}`;
}
