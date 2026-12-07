// Sidebar of the mockups (PRD §4). Modules not in this demo say so on their own page.
export interface NavItem { href: string; label: string; icon: string; soon?: boolean; what?: string; }
export interface NavGroup { label?: string; items: NavItem[]; }

export const NAV: NavGroup[] = [
  { items: [{ href: '/', label: 'Inicio', icon: 'home' }] },
  { label: 'Revisar', items: [
    { href: '/revisiones', label: 'Revisiones', icon: 'file-check' },
    { href: '/modulo/contratos', label: 'Contratos', icon: 'archive', soon: true, what: 'El repositorio de contratos firmados, con fechas clave, renovaciones, obligaciones y alertas.' },
    { href: '/modulo/tablas', label: 'Tablas', icon: 'table', soon: true, what: 'Revisión en tabla de muchos contratos a la vez, con columnas que define tu equipo.' },
  ] },
  { label: 'Producir', items: [
    { href: '/modulo/documentos', label: 'Documentos', icon: 'file-plus', soon: true, what: 'Generadores hechos con tus propias plantillas, para que Ventas o Compras armen un documento sin pedirlo a Legal.' },
    { href: '/biblioteca', label: 'Biblioteca', icon: 'library' },
  ] },
  { label: 'Atender', items: [
    { href: '/modulo/solicitudes', label: 'Solicitudes', icon: 'inbox', soon: true, what: 'La mesa de entrada de Legal: lo que piden Ventas, Compras y el resto, con su estado y fecha.' },
    { href: '/modulo/asistente', label: 'Asistente', icon: 'message', soon: true, what: 'Preguntas legales con respuestas que citan tus documentos y tu perfil.' },
    { href: '/modulo/proyectos', label: 'Proyectos', icon: 'folder', soon: true, what: 'Asuntos con sus documentos, abogados externos invitados y permisos propios.' },
  ] },
  { label: 'Mejorar', items: [
    { href: '/modulo/mejoras', label: 'Mejoras', icon: 'bulb', soon: true, what: 'Sugerencias para tus playbooks a partir de lo que tu equipo acepta y descarta, con la evidencia de cada una.' },
    { href: '/modulo/informes', label: 'Informes', icon: 'chart', soon: true, what: 'El informe mensual: qué se revisó, qué se negoció y qué cláusulas cuestan más.' },
  ] },
];

export const FOOT: NavItem[] = [
  { href: '/mi-empresa', label: 'Mi empresa', icon: 'building' },
  { href: '/configuracion', label: 'Configuración', icon: 'sliders' },
  { href: '/planes', label: 'Planes y precios', icon: 'tag' },
];

export function moduleBySlug(slug: string): NavItem | undefined {
  return NAV.flatMap(g => g.items).find(i => i.href === `/modulo/${slug}`);
}
