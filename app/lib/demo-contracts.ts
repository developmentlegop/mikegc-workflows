// Example documents (Guatemalan law) with their type and parties pre-identified.
import type { DetectedParty } from './doc-types';

export interface DemoContract { id: string; docType: string; title: string; description: string; details: string; parties: DetectedParty[]; content: string; }

export const DEMO_CONTRACTS: DemoContract[] = [
  {
    "id": "arrendamiento",
    "docType": "arrendamiento",
    "title": "Arrendamiento de local comercial",
    "description": "Local en Zona 10 con inmobiliaria administradora y fiador",
    "details": "Q15,000/mes · 5 años · 4 partes",
    "content": "CONTRATO DE ARRENDAMIENTO DE LOCAL COMERCIAL\n\nEn la Ciudad de Guatemala, el quince de diciembre de dos mil veinticinco, comparecen:\n\nARRENDANTE: Inversiones Reforma Diez, S.A., propietaria del inmueble, representada por su Gerente General, Luis Fernando Arriola Castañeda, con NIT 1234567-8.\nARRENDATARIO: Comercializadora del Norte, Limitada, representada por Juan Carlos López Morales, con NIT 8765432-1.\nADMINISTRADORA: Inmobiliaria Centro Capital, S.A., representada por María Elena Rodríguez García, quien interviene como corredora y administradora del inmueble por mandato del Arrendante.\nFIADOR: Juan Carlos López Morales, en lo personal, quien se constituye fiador solidario y mancomunado de todas las obligaciones del Arrendatario.\n\nPRIMERA: OBJETO. El Arrendante da en arrendamiento al Arrendatario el local comercial ubicado en la 12 Avenida 15-85 Zona 10, Guatemala, de 350 metros cuadrados, para uso exclusivo de oficinas administrativas y sala de exhibición.\n\nSEGUNDA: PLAZO. CINCO (5) AÑOS a partir del uno de enero de dos mil veintiséis. Al vencimiento, el contrato se prorrogará automáticamente por períodos de un año si ninguna de las partes da aviso por escrito con noventa (90) días de anticipación.\n\nTERCERA: RENTA. QUINCE MIL QUETZALES (Q15,000.00) mensuales, más IVA, pagaderos dentro de los primeros cinco días de cada mes en las cuentas que indique la Administradora. La mora causará un recargo del cinco por ciento (5%) mensual sobre la renta atrasada.\n\nCUARTA: INCREMENTO ANUAL. La renta se incrementará automáticamente un OCHO POR CIENTO (8%) cada año, sin necesidad de aviso.\n\nQUINTA: DEPÓSITO. El Arrendatario entrega CUARENTA Y CINCO MIL QUETZALES (Q45,000.00), equivalentes a tres meses de renta, que quedan en custodia de la Administradora. El depósito se devolverá dentro de los sesenta días siguientes a la entrega del local, previa deducción de daños, rentas o servicios pendientes, según el dictamen que emita la propia Administradora.\n\nSEXTA: OBLIGACIONES DEL ARRENDATARIO. a) Pagar puntualmente la renta; b) mantener el local en buen estado y realizar a su costa todas las reparaciones, incluidas las estructurales que resulten del uso; c) no subarrendar ni ceder sin autorización escrita del Arrendante; d) permitir inspecciones con 24 horas de aviso; e) pagar agua, luz, teléfono, internet y la cuota de mantenimiento del edificio; f) contratar un seguro contra incendio por Q500,000.00 con el Arrendante como beneficiario.\n\nSÉPTIMA: TERMINACIÓN ANTICIPADA. El Arrendatario podrá terminar el contrato con noventa (90) días de aviso, pagando una penalización equivalente a SEIS (6) meses de la renta vigente. El Arrendante podrá dar por terminado el contrato y exigir la desocupación inmediata si el Arrendatario se atrasa en el pago de dos rentas.\n\nOCTAVA: MEJORAS. Toda mejora requiere autorización escrita del Arrendante y quedará a beneficio del inmueble sin derecho a reembolso.\n\nNOVENA: ADMINISTRACIÓN Y COMISIÓN. La Administradora cobrará las rentas, custodiará el depósito y coordinará el mantenimiento. Por la colocación del inquilino, el Arrendante pagará a la Administradora una comisión equivalente a un mes de renta, y un cinco por ciento (5%) de cada renta cobrada durante la vigencia del contrato y de sus prórrogas. La Administradora no responde por el incumplimiento de ninguna de las partes.\n\nDÉCIMA: JURISDICCIÓN. Las partes se someten a los tribunales de la Ciudad de Guatemala y señalan como lugar para recibir notificaciones las direcciones indicadas en este contrato. El Arrendatario renuncia al fuero de su domicilio.\n\nLeído lo escrito, los comparecientes lo aceptan, ratifican y firman.",
    "parties": [
      {
        "partyId": "arrendante",
        "name": "Inversiones Reforma Diez, S.A."
      },
      {
        "partyId": "arrendatario",
        "name": "Comercializadora del Norte, Limitada"
      },
      {
        "partyId": "inmobiliaria",
        "name": "Inmobiliaria Centro Capital, S.A."
      },
      {
        "partyId": "fiador",
        "name": "Juan Carlos López Morales"
      }
    ]
  },
  {
    "id": "servicios-legales",
    "docType": "servicios",
    "title": "Servicios legales corporativos",
    "description": "Iguala mensual con un bufete",
    "details": "Q25,000/mes · Honorario de éxito · 2 años",
    "content": "CONTRATO DE PRESTACIÓN DE SERVICIOS LEGALES CORPORATIVOS\n\nPRIMERA: COMPARECIENTES\nCLIENTE: Exportadora de Productos Agrícolas de Guatemala, S.A. (EXPAGUA), representada por Roberto Alejandro Méndez Paz, Presidente del Consejo de Administración.\nFIRMA LEGAL: Bufete Jurídico Centroamericano & Asociados, representado por Licda. Carmen Lucía Villanueva de Santos, Socia Directora.\n\nSEGUNDA: OBJETO DEL CONTRATO\nLa Firma Legal se compromete a prestar servicios de asesoría jurídica integral al Cliente, incluyendo:\na) Consultoría legal corporativa permanente\nb) Revisión de contratos comerciales nacionales e internacionales\nc) Representación ante autoridades administrativas\nd) Asesoría en materia laboral y tributaria\ne) Gestión de propiedad intelectual y marcas\n\nTERCERA: HONORARIOS\n3.1 Cuota Mensual Fija: VEINTICINCO MIL QUETZALES (Q25,000.00) por servicios de consultoría permanente, pagaderos dentro de los primeros diez días de cada mes.\n3.2 Honorarios Adicionales: Los litigios, trámites extraordinarios y servicios especializados se facturarán adicionalmente según la tabla de honorarios anexa.\n3.3 Éxito en Litigios: En caso de litigios con sentencia favorable, se aplicará un honorario de éxito del QUINCE POR CIENTO (15%) sobre el monto recuperado o el valor del beneficio obtenido.\n\nCUARTA: CONFIDENCIALIDAD\nLa Firma Legal se obliga a mantener absoluta confidencialidad sobre toda la información proporcionada por el Cliente, esta obligación sobrevivirá a la terminación del presente contrato por un período de DIEZ (10) AÑOS.\n\nQUINTA: CONFLICTO DE INTERESES\nLa Firma Legal declara no tener relación profesional con competidores directos del Cliente y se compromete a abstenerse de representar intereses contrarios durante la vigencia de este contrato.\n\nSEXTA: PLAZO Y TERMINACIÓN\nEl presente contrato tiene una vigencia de DOS (2) AÑOS, renovable automáticamente por períodos iguales. Cualquiera de las partes podrá darlo por terminado con preaviso de SESENTA (60) días.\n\nSÉPTIMA: LIMITACIÓN DE RESPONSABILIDAD\nLa responsabilidad máxima de la Firma Legal por errores u omisiones profesionales estará limitada al monto de los honorarios percibidos durante los últimos DOCE (12) meses.\n\nOCTAVA: PROPIEDAD INTELECTUAL DE TRABAJOS\nLos documentos, opiniones legales y estrategias desarrolladas serán propiedad exclusiva del Cliente una vez cancelados los honorarios correspondientes.\n\nNOVENA: SEGUROS\nLa Firma Legal mantiene vigente una póliza de seguro de responsabilidad profesional por un monto mínimo de UN MILLÓN DE QUETZALES (Q1,000,000.00).\n\nFirmado en la Ciudad de Guatemala, el día veinte de noviembre de dos mil veinticuatro.",
    "parties": [
      {
        "partyId": "cliente",
        "name": "Exportadora de Productos Agrícolas de Guatemala, S.A."
      },
      {
        "partyId": "prestador",
        "name": "Bufete Jurídico Centroamericano & Asociados"
      }
    ]
  },
  {
    "id": "compraventa",
    "docType": "compraventa",
    "title": "Compraventa de casa",
    "description": "Escritura con crédito hipotecario",
    "details": "Q2,850,000 · Hipoteca · Vicios ocultos",
    "content": "ESCRITURA PÚBLICA DE COMPRAVENTA DE BIEN INMUEBLE\n\nNÚMERO VEINTITRÉS (23). En la ciudad de Guatemala, el día cinco de diciembre de dos mil veinticuatro, ANTE MÍ: JORGE ANTONIO CASTILLO ARÉVALO, Notario, comparecen:\n\nVENDEDOR: ANA PATRICIA HERNÁNDEZ SOLÍS DE ESCOBAR, guatemalteca, casada, administradora de empresas, de este domicilio, quien se identifica con DPI 2345 67890 0101.\n\nCOMPRADORES: CARLOS ENRIQUE RAMÍREZ FUENTES y MARÍA JOSÉ MONTENEGRO DE RAMÍREZ, ambos guatemaltecos, casados entre sí, ingenieros civiles, vecinos de Guatemala, quienes se identifican con DPI 3456 78901 0102 y 4567 89012 0103 respectivamente.\n\nPRIMERA: VENTA. La señora HERNÁNDEZ SOLÍS DE ESCOBAR VENDE a los señores RAMÍREZ FUENTES y MONTENEGRO DE RAMÍREZ, quienes COMPRAN para su patrimonio conyugal, el bien inmueble siguiente:\n\nFINCA: Inscrita en el Registro de la Propiedad bajo número 45678, folio 234, libro 567 de Guatemala.\nUBICACIÓN: 5a Calle 12-45 Residenciales Los Eucaliptos, Santa Catarina Pinula, Guatemala.\nÁREA: Seiscientos metros cuadrados de terreno.\nCONSTRUCCIÓN: Casa de habitación de dos niveles con tres dormitorios, sala, comedor, cocina, estudio, tres baños completos, área de servicio, jardín y garaje para dos vehículos.\n\nSEGUNDA: PRECIO Y FORMA DE PAGO.\nEl precio total de la compraventa es de DOS MILLONES OCHOCIENTOS CINCUENTA MIL QUETZALES (Q2,850,000.00), que se pagará así:\na) OCHOCIENTOS CINCUENTA MIL QUETZALES (Q850,000.00) que los compradores entregan en este acto mediante cheque de caja número 123456 del Banco Industrial.\nb) DOS MILLONES DE QUETZALES (Q2,000,000.00) que los compradores pagarán mediante crédito hipotecario otorgado por Banco G&T Continental, según escritura 456 de fecha tres de diciembre del presente año.\n\nTERCERA: GRAVÁMENES. La vendedora garantiza que el inmueble se encuentra libre de gravámenes, limitaciones, anotaciones o demandas, excepto la hipoteca que se constituye en esta misma fecha a favor de Banco G&T Continental.\n\nCUARTA: POSESIÓN. La posesión material del inmueble se entregará a los compradores a más tardar el quince de enero de dos mil veinticinco, una vez cancelado el saldo mediante el crédito hipotecario.\n\nQUINTA: GASTOS E IMPUESTOS. Los gastos de escrituración, impuestos de timbres fiscales, honorarios notariales y gastos de inscripción en el Registro de la Propiedad serán por cuenta de LOS COMPRADORES, estimados en Q95,000.00.\n\nSEXTA: VICIOS OCULTOS. La vendedora garantiza el inmueble contra vicios ocultos por un período de UN (1) AÑO contado desde la fecha de entrega de la posesión.\n\nSÉPTIMA: DECLARACIONES DE LA VENDEDORA.\nLa vendedora declara bajo juramento que:\na) Es la legítima y única propietaria del inmueble\nb) No existen contratos de arrendamiento vigentes\nc) Los impuestos IUSI están cancelados hasta la presente fecha\nd) No existen deudas pendientes por servicios públicos\ne) Los linderos y medidas son los que constan en el Registro\n\nOCTAVA: ACEPTACIÓN. Los compradores aceptan la presente venta en los términos expresados.\n\nDOY FE: de todo lo expuesto, de haber tenido a la vista los documentos relacionados, y de que las firmas que calzo son auténticas. Leo lo escrito a los comparecientes quienes enterados de su contenido, objeto, validez y efectos legales, lo ratifican, aceptan y firman.",
    "parties": [
      {
        "partyId": "vendedor",
        "name": "Ana Patricia Hernández Solís de Escobar"
      },
      {
        "partyId": "comprador",
        "name": "Carlos Enrique Ramírez Fuentes y María José Montenegro de Ramírez"
      },
      {
        "partyId": "banco",
        "name": "Banco G&T Continental"
      }
    ]
  },
  {
    "id": "confidencialidad",
    "docType": "confidencialidad",
    "title": "Acuerdo de confidencialidad",
    "description": "Evaluación de una alianza comercial",
    "details": "Pena convencional · 3 años",
    "content": "CONTRATO DE CONFIDENCIALIDAD\n\nPRIMERA: PARTES. Comparecen Servicios Digitales Quetzal, S.A. (\"La Reveladora\") y Consultores Asociados del Pacífico, S.A. (\"La Receptora\"), ambas con domicilio en la Ciudad de Guatemala.\n\nSEGUNDA: OBJETO. La Receptora se obliga a mantener en estricta confidencialidad toda información técnica, comercial y financiera que reciba de La Reveladora con motivo de la evaluación de una posible alianza comercial.\n\nTERCERA: PLAZO. Las obligaciones de confidencialidad tendrán una vigencia de tres (3) años contados a partir de la firma del presente contrato.\n\nCUARTA: PENALIDAD. En caso de incumplimiento, La Receptora pagará una penalidad de CIEN MIL QUETZALES (Q100,000.00), sin perjuicio de la indemnización por daños y perjuicios que corresponda.\n\nQUINTA: JURISDICCIÓN. Las partes se someten a los tribunales de la Ciudad de Guatemala y renuncian al fuero de su domicilio.\n\nEn la Ciudad de Guatemala, el diez de noviembre de dos mil veintiséis.",
    "parties": [{"partyId": "reveladora", "name": "Servicios Digitales Quetzal, S.A."}, {"partyId": "receptora", "name": "Consultores Asociados del Pacífico, S.A."}]
  },
  {
    "id": "laboral",
    "docType": "laboral",
    "title": "Contrato individual de trabajo",
    "description": "Desarrollador senior, tiempo indefinido",
    "details": "Q18,000/mes · No competencia · PI",
    "content": "CONTRATO INDIVIDUAL DE TRABAJO\n\nEn la Ciudad de Guatemala, el tres de noviembre de dos mil veinticinco, comparecen: por una parte TECNOLOGÍA Y SERVICIOS DEL ISTMO, S.A., en adelante \"EL EMPLEADOR\", representada por su Gerente de Recursos Humanos, Andrea Sofía Juárez Paz; y por la otra parte DIEGO ALEJANDRO PÉREZ COJTÍ, de treinta y un años, soltero, guatemalteco, ingeniero en sistemas, con DPI 2987 45612 0101, en adelante \"EL TRABAJADOR\". Celebran el presente contrato individual de trabajo conforme al Código de Trabajo:\n\nPRIMERA: PUESTO. El Trabajador prestará sus servicios como Desarrollador de Software Senior, realizando además cualquier otra tarea que le asigne el Empleador, aunque no esté relacionada con su puesto.\n\nSEGUNDA: PLAZO. El contrato es por tiempo indefinido, a partir del uno de diciembre de dos mil veinticinco. Los primeros dos meses se consideran período de prueba.\n\nTERCERA: JORNADA. Jornada diurna de lunes a viernes de 8:00 a 17:00 horas. El Trabajador acepta laborar las horas adicionales que requieran los proyectos, las cuales se entienden compensadas dentro del salario pactado.\n\nCUARTA: SALARIO. DIECIOCHO MIL QUETZALES (Q18,000.00) mensuales, más la bonificación incentivo de ley, pagaderos por quincena vencida. El Empleador podrá revisar el salario según los resultados de la empresa.\n\nQUINTA: LUGAR DE TRABAJO. Las oficinas del Empleador en zona 4 o en modalidad remota, según lo disponga el Empleador. El Trabajador deberá estar disponible por teléfono y correo fuera de su jornada para atender incidencias.\n\nSEXTA: CONFIDENCIALIDAD Y PROPIEDAD INTELECTUAL. Todo el software, código, invenciones y documentos que el Trabajador desarrolle durante la relación laboral, dentro o fuera del horario de trabajo y con o sin recursos del Empleador, serán propiedad exclusiva del Empleador. La obligación de confidencialidad se mantiene por cinco años después de terminada la relación.\n\nSÉPTIMA: NO COMPETENCIA. Durante los dos (2) años siguientes a la terminación de la relación laboral, por cualquier causa, el Trabajador no podrá trabajar para empresas competidoras ni prestar servicios a clientes del Empleador en Centroamérica. En caso de incumplimiento pagará una penalidad equivalente a doce salarios.\n\nOCTAVA: CAPACITACIÓN. Si el Empleador paga certificaciones o cursos al Trabajador y este renuncia dentro de los dieciocho meses siguientes, deberá reembolsar el costo total de la capacitación, que podrá descontarse de sus prestaciones.\n\nNOVENA: VACACIONES Y PRESTACIONES. El Trabajador gozará de las vacaciones, aguinaldo, bono 14 e indemnización que establece la ley.\n\nDÉCIMA: TERMINACIÓN. El Empleador podrá dar por terminado el contrato en cualquier momento por las causas que establece el Código de Trabajo o por bajo rendimiento, según la evaluación interna de la empresa.\n\nLeído lo anterior, ambas partes lo aceptan y firman.",
    "parties": [
      {
        "partyId": "empleador",
        "name": "Tecnología y Servicios del Istmo, S.A."
      },
      {
        "partyId": "trabajador",
        "name": "Diego Alejandro Pérez Cojtí"
      }
    ]
  }
];
