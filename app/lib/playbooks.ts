// Starter playbooks that ship with the demo. Each one is a list of rules with three positions
// (Preferido, Alternativa, Inaceptable), written from one side of the table. In the product the
// legal team edits and publishes them (spec 07); here they are fixed and marked as HAUS starters.

export interface Rule {
  key: string;
  title: string;
  preferido: string;
  alternativa: string;
  inaceptable: string;
  /** The contract must have this clause; if it is missing the finding is "Falta". */
  requerida?: boolean;
  /** Clause HAUS suggests when it is missing. */
  clausula?: string;
  /** Any deviation goes to a lawyer (for example a personal guarantee). */
  escala?: boolean;
  /** Company risks this rule protects (see lib/company.ts). */
  riesgos: string[];
}

export interface Playbook { id: string; name: string; version: string; docType: string; roles: string[]; rules: Rule[]; }

const LAW_GT: Rule = {
  key: 'ley-foro', title: 'Ley y tribunales', riesgos: ['ley_extranjera'], requerida: true,
  preferido: 'Leyes de Guatemala y tribunales de la Ciudad de Guatemala, o arbitraje en el CENAC o la CRECIG.',
  alternativa: 'Otra ley latinoamericana o Nueva York, con arbitraje.',
  inaceptable: 'Tribunales de otro país sin arbitraje, o que la otra parte elija el foro sola.',
  clausula: 'Este contrato se rige por las leyes de la República de Guatemala. Las partes se someten a los tribunales de la Ciudad de Guatemala.',
};

const CONF: Rule = {
  key: 'confidencialidad', title: 'Confidencialidad', riesgos: ['confidencialidad'],
  preferido: 'Obligación mutua, mientras dure el contrato y tres años después.',
  alternativa: 'Hasta cinco años después del término.',
  inaceptable: 'Obligación solo para nosotros, o sin plazo y con multas fijas.',
};

export const PLAYBOOKS: Playbook[] = [
  {
    id: 'servicios-cliente', name: 'Servicios como cliente', version: 'v1', docType: 'servicios', roles: ['cliente'],
    rules: [
      { key: 'datos', title: 'Uso de nuestros datos', riesgos: ['datos_personales'], escala: false,
        preferido: 'El proveedor usa los datos solo para prestar el servicio. No entrena modelos ni crea productos con ellos, ni agregados ni anónimos.',
        alternativa: 'Métricas técnicas del servicio, sin datos de clientes ni de personas.',
        inaceptable: 'Cualquier uso de los datos para fines propios del proveedor.' },
      { key: 'anexo-datos', title: 'Anexo de tratamiento de datos', riesgos: ['datos_personales'], requerida: true,
        preferido: 'Si el proveedor trata datos personales, el contrato incluye un anexo de tratamiento con medidas de seguridad, subencargados y aviso de incidentes en 72 horas.',
        alternativa: 'Una cláusula de protección de datos con esos mismos puntos.',
        inaceptable: 'Tratar datos personales sin ninguna regla escrita.',
        clausula: 'El Proveedor tratará los datos personales que reciba del Cliente únicamente por cuenta de este, aplicará medidas de seguridad razonables, no los compartirá con terceros sin autorización escrita y notificará cualquier incidente dentro de las setenta y dos horas siguientes a su detección.' },
      { key: 'responsabilidad', title: 'Límite de responsabilidad', riesgos: ['limite_responsabilidad'],
        preferido: 'El límite es al menos dos veces lo pagado en doce meses, sin límite para datos, confidencialidad y dolo.',
        alternativa: 'Doce meses de honorarios.',
        inaceptable: 'Menos de seis meses de honorarios, o un límite que también cubra el mal uso de datos.' },
      { key: 'renovacion', title: 'Renovación', riesgos: ['renovacion_automatica'],
        preferido: 'Renovación expresa, o automática con aviso de no renovación de 90 días.',
        alternativa: 'Automática con aviso de 60 días.',
        inaceptable: 'Automática con aviso menor a 30 días o con aumento de precio libre.' },
      { key: 'terminacion', title: 'Terminación anticipada', riesgos: ['terminacion'],
        preferido: 'Podemos terminar sin causa con 30 días de aviso, pagando solo lo prestado.',
        alternativa: 'Terminación sin causa con 60 días de aviso.',
        inaceptable: 'Penalidad por terminar o pago del plazo completo.' },
      { key: 'pago', title: 'Plazo de pago', riesgos: ['pagos'],
        preferido: '30 días desde la factura.', alternativa: '15 días.', inaceptable: 'Pago por adelantado de más de un trimestre.' },
      LAW_GT,
    ],
  },
  {
    id: 'servicios-prestador', name: 'Servicios como proveedor', version: 'v1', docType: 'servicios', roles: ['prestador'],
    rules: [
      { key: 'alcance', title: 'Alcance del servicio', riesgos: ['terminacion'], requerida: true,
        preferido: 'El servicio está descrito en un anexo con entregables y lo que no incluye.',
        alternativa: 'Una descripción general con un procedimiento para cambios de alcance.',
        inaceptable: 'Alcance abierto o definido solo por el cliente.',
        clausula: 'El alcance de los servicios es el descrito en el Anexo A. Cualquier servicio adicional se cotizará por separado y requerirá aceptación escrita de ambas partes.' },
      { key: 'responsabilidad', title: 'Límite de responsabilidad', riesgos: ['limite_responsabilidad'],
        preferido: 'Hasta lo cobrado en los últimos doce meses, sin lucro cesante.',
        alternativa: 'Hasta dos veces lo cobrado en doce meses.',
        inaceptable: 'Responsabilidad ilimitada o daños indirectos.' },
      { key: 'pago', title: 'Pago y mora', riesgos: ['pagos'],
        preferido: 'Pago a 30 días, con interés por mora y derecho a suspender el servicio.',
        alternativa: 'Pago a 45 días.', inaceptable: 'Pago sujeto a aprobación libre del cliente.' },
      { key: 'pi', title: 'Propiedad intelectual', riesgos: ['propiedad_intelectual'],
        preferido: 'Conservamos nuestras herramientas y conocimiento. El cliente recibe licencia sobre los entregables pagados.',
        alternativa: 'El cliente es dueño de los entregables hechos a la medida, una vez pagados.',
        inaceptable: 'Ceder nuestras herramientas previas o recibir la cesión antes del pago.' },
      { key: 'penalidades', title: 'Penalidades', riesgos: ['penalidades'],
        preferido: 'Sin penalidades. Créditos de servicio con tope del 10% mensual.',
        alternativa: 'Penalidades con tope del 10% del valor anual.',
        inaceptable: 'Penalidades sin tope o que se sumen a los daños.' },
      LAW_GT,
    ],
  },
  {
    id: 'arrendamiento-arrendatario', name: 'Arrendamiento comercial como arrendatario', version: 'v1', docType: 'arrendamiento', roles: ['arrendatario'],
    rules: [
      { key: 'renta', title: 'Renta y aumentos', riesgos: ['pagos'],
        preferido: 'Renta fija el primer año y aumentos anuales de hasta 5% o la inflación.',
        alternativa: 'Aumentos de hasta 7% anual.', inaceptable: 'Aumentos que fija solo el arrendante.' },
      { key: 'deposito', title: 'Depósito', riesgos: ['pagos'],
        preferido: 'Un mes de renta, devuelto en 30 días con detalle de descuentos.',
        alternativa: 'Dos meses de renta.', inaceptable: 'Depósito que no se devuelve o sin plazo de devolución.' },
      { key: 'fiador', title: 'Garantías personales', riesgos: ['garantias_personales'], escala: true,
        preferido: 'Sin fianza personal de socios ni representantes.',
        alternativa: 'Fianza limitada a seis meses de renta y al primer año.',
        inaceptable: 'Fianza personal solidaria e ilimitada del representante.' },
      { key: 'terminacion', title: 'Salida anticipada', riesgos: ['terminacion'],
        preferido: 'Podemos salir con 90 días de aviso después del primer año, con penalidad de hasta un mes.',
        alternativa: 'Penalidad de hasta tres meses.', inaceptable: 'Pagar todas las rentas pendientes del plazo.' },
      { key: 'reparaciones', title: 'Reparaciones y mejoras', riesgos: ['pagos'],
        preferido: 'Las reparaciones estructurales y mayores son del arrendante.',
        alternativa: 'Reparaciones menores hasta un monto fijo a nuestro cargo.', inaceptable: 'Todas las reparaciones a nuestro cargo.' },
      LAW_GT,
    ],
  },
  {
    id: 'arrendamiento-arrendante', name: 'Arrendamiento comercial como arrendante', version: 'v1', docType: 'arrendamiento', roles: ['arrendante'],
    rules: [
      { key: 'garantia', title: 'Garantía de pago', riesgos: ['pagos'], requerida: true,
        preferido: 'Depósito de dos meses y un fiador solvente o una fianza de compañía afianzadora.',
        alternativa: 'Depósito de dos meses sin fiador.',
        inaceptable: 'Sin depósito ni garantía.',
        clausula: 'El Arrendatario entrega en este acto un depósito equivalente a dos meses de renta, que el Arrendante devolverá dentro de los treinta días siguientes a la entrega del inmueble, previa deducción de rentas o daños pendientes.' },
      { key: 'mora', title: 'Mora y desocupación', riesgos: ['pagos'],
        preferido: 'Dos rentas atrasadas permiten terminar el contrato y pedir la desocupación, con interés por mora.',
        alternativa: 'Tres rentas atrasadas.', inaceptable: 'Sin consecuencia clara por falta de pago.' },
      { key: 'aumentos', title: 'Aumentos de renta', riesgos: ['pagos'],
        preferido: 'Aumento anual pactado de al menos 5%.', alternativa: 'Aumento por inflación.', inaceptable: 'Renta fija por todo el plazo de más de tres años.' },
      { key: 'uso', title: 'Uso del inmueble y subarriendo', riesgos: ['terminacion'],
        preferido: 'Uso definido. Subarrendar o ceder requiere nuestra autorización escrita.',
        alternativa: 'Subarriendo parcial a empresas del mismo grupo.', inaceptable: 'Subarriendo libre.' },
      { key: 'seguro', title: 'Seguros', riesgos: ['limite_responsabilidad'],
        preferido: 'El arrendatario asegura su contenido y su responsabilidad civil frente a terceros.',
        alternativa: 'Seguro de responsabilidad civil solamente.', inaceptable: 'Daños de terceros a cargo del arrendante.' },
      LAW_GT,
    ],
  },
  {
    id: 'nda-mutuo', name: 'NDA mutuo', version: 'v1', docType: 'confidencialidad', roles: ['reveladora', 'receptora'],
    rules: [
      CONF,
      { key: 'definicion', title: 'Qué es información confidencial', riesgos: ['confidencialidad'],
        preferido: 'Lo que se marque como confidencial o que por su naturaleza lo sea, con las exclusiones usuales.',
        alternativa: 'Toda la información compartida, con exclusiones.', inaceptable: 'Sin exclusiones de información pública o ya conocida.' },
      { key: 'penalidades', title: 'Multas', riesgos: ['penalidades'], preferido: 'Sin multa fija. Daños probados.', alternativa: 'Multa con tope razonable.', inaceptable: 'Multa fija alta sin tope.' },
      { key: 'no-contratar', title: 'No contratación de personal', riesgos: ['laboral'], preferido: 'No existe en un NDA.', alternativa: 'Doce meses, solo para quienes participaron.', inaceptable: 'Más de doce meses o para todo el personal.' },
      LAW_GT,
    ],
  },
  {
    id: 'laboral-empleador', name: 'Contrato de trabajo como empleador', version: 'v1', docType: 'laboral', roles: ['empleador'],
    rules: [
      { key: 'jornada', title: 'Jornada y salario', riesgos: ['laboral'], requerida: true,
        preferido: 'Jornada, horario, salario y forma de pago claros, dentro del Código de Trabajo.',
        alternativa: 'Jornada flexible por escrito con horas extra pagadas.', inaceptable: 'Salario o jornada sin definir.',
        clausula: 'La jornada ordinaria será de lunes a viernes de ocho a diecisiete horas. El salario mensual se pagará en quetzales el último día hábil de cada mes.' },
      { key: 'confidencialidad', title: 'Confidencialidad', riesgos: ['confidencialidad'], preferido: 'Durante la relación y dos años después.', alternativa: 'Durante la relación.', inaceptable: 'Sin obligación de confidencialidad.' },
      { key: 'pi', title: 'Propiedad intelectual', riesgos: ['propiedad_intelectual'], preferido: 'Lo creado en el trabajo es del empleador.', alternativa: 'Licencia exclusiva para el empleador.', inaceptable: 'El trabajador conserva lo creado para la empresa.' },
      { key: 'renuncias', title: 'Renuncia de derechos', riesgos: ['laboral'], escala: true, preferido: 'Ninguna renuncia a derechos laborales.', alternativa: 'No hay alternativa.', inaceptable: 'Cualquier renuncia a prestaciones, que además sería nula.' },
    ],
  },
  {
    id: 'compraventa-comprador', name: 'Compraventa como comprador', version: 'v1', docType: 'compraventa', roles: ['comprador'],
    rules: [
      { key: 'saneamiento', title: 'Saneamiento y gravámenes', riesgos: ['garantias_personales'], requerida: true,
        preferido: 'El vendedor responde por evicción y vicios ocultos y declara que no hay gravámenes.',
        alternativa: 'Declaración de gravámenes con certificación registral reciente.', inaceptable: 'Renuncia al saneamiento.',
        clausula: 'El Vendedor declara que el bien está libre de gravámenes, anotaciones y limitaciones, y se obliga al saneamiento de ley.' },
      { key: 'pago', title: 'Precio y pago', riesgos: ['pagos'], preferido: 'Pago contra entrega o escritura.', alternativa: 'Anticipo de hasta 30%.', inaceptable: 'Pago total antes de la entrega sin garantía.' },
      { key: 'entrega', title: 'Entrega', riesgos: ['terminacion'], preferido: 'Fecha cierta con penalidad por atraso.', alternativa: 'Fecha cierta sin penalidad.', inaceptable: 'Fecha a criterio del vendedor.' },
      LAW_GT,
    ],
  },
  {
    id: 'prestamo-deudor', name: 'Préstamo como deudor', version: 'v1', docType: 'prestamo', roles: ['deudor'],
    rules: [
      { key: 'interes', title: 'Tasa e intereses', riesgos: ['pagos'], preferido: 'Tasa fija anual y sin capitalizar intereses.', alternativa: 'Tasa variable con tope.', inaceptable: 'Tasa que el acreedor cambia solo.' },
      { key: 'prepago', title: 'Pago anticipado', riesgos: ['pagos'], preferido: 'Prepago sin penalidad.', alternativa: 'Penalidad de hasta 2%.', inaceptable: 'Prepago prohibido.' },
      { key: 'vencimiento', title: 'Vencimiento anticipado', riesgos: ['terminacion'], preferido: 'Solo por dos cuotas atrasadas, con aviso y plazo para ponerse al día.', alternativa: 'Una cuota atrasada con aviso.', inaceptable: 'A criterio del acreedor.' },
      { key: 'fianza', title: 'Garantías personales', riesgos: ['garantias_personales'], escala: true, preferido: 'Sin fianza personal.', alternativa: 'Fianza limitada en monto y tiempo.', inaceptable: 'Fianza solidaria e ilimitada.' },
      LAW_GT,
    ],
  },
];

export function playbookFor(docType: string, role: string | undefined): Playbook | null {
  if (!role) return null;
  return PLAYBOOKS.find(p => p.docType === docType && p.roles.includes(role)) || null;
}

export function getPlaybook(id: string | undefined | null): Playbook | null {
  return PLAYBOOKS.find(p => p.id === id) || null;
}
