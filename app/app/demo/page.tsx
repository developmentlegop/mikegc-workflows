'use client';

import { useState } from 'react';
import ReactMarkdown from 'react-markdown';
import { FileText, Building2, Handshake, Scale, Sparkles, ChevronRight, AlertCircle, CheckCircle, Loader2 } from 'lucide-react';

interface DemoContract {
  id: string;
  title: string;
  titleEs: string;
  type: string;
  parties: string;
  value: string;
  description: string;
  content: string;
}

const demoContracts: DemoContract[] = [
  {
    id: 'arrendamiento-comercial',
    title: 'Commercial Lease Agreement',
    titleEs: 'Contrato de Arrendamiento Comercial',
    type: 'Arrendamiento',
    parties: 'Inmobiliaria Chapín, S.A. → TechStart Guatemala, S.A.',
    value: 'Q 180,000.00/año',
    description: 'Contrato de arrendamiento de oficinas en Zona 10, Ciudad de Guatemala',
    content: `CONTRATO DE ARRENDAMIENTO COMERCIAL

ENTRE:

INMOBILIARIA CHAPÍN, SOCIEDAD ANÓNIMA, sociedad debidamente organizada y existente conforme a las leyes de la República de Guatemala, inscrita en el Registro Mercantil bajo el número 12345, con domicilio fiscal en la 5a Avenida 12-45, Zona 9, Ciudad de Guatemala, representada en este acto por el señor CARLOS ALBERTO MENDOZA GARCÍA, guatemalteco, mayor de edad, casado, empresario, con Documento Personal de Identificación número 1234 56789 0101, en su calidad de Representante Legal, quien en adelante se denominará "EL ARRENDADOR";

Y

TECHSTART GUATEMALA, SOCIEDAD ANÓNIMA, sociedad debidamente organizada y existente conforme a las leyes de la República de Guatemala, inscrita en el Registro Mercantil bajo el número 67890, con domicilio fiscal en 7a Calle 15-23, Zona 4, Ciudad de Guatemala, representada en este acto por la señora MARÍA FERNANDA CASTILLO LÓPEZ, guatemalteca, mayor de edad, soltera, empresaria, con Documento Personal de Identificación número 9876 54321 0101, en su calidad de Gerente General, quien en adelante se denominará "EL ARRENDATARIO";

CLÁUSULAS:

PRIMERA - OBJETO: EL ARRENDADOR da en arrendamiento a EL ARRENDATARIO, quien acepta, el inmueble ubicado en la 12 Calle 1-25, Zona 10, Edificio Empresarial Las Américas, Nivel 8, Oficinas 801 y 802, con una extensión superficial de 450 metros cuadrados, inscrito en el Registro de la Propiedad bajo la Finca número 45678, Folio 234, del Libro 567 de Guatemala.

SEGUNDA - DESTINO: El inmueble arrendado será utilizado exclusivamente para oficinas administrativas y desarrollo de software. Queda expresamente prohibido el cambio de destino sin autorización previa y por escrito del ARRENDADOR.

TERCERA - PLAZO: El presente contrato tendrá una duración de TRES (3) AÑOS, contados a partir del uno de enero de dos mil veinticinco, finalizando el treinta y uno de diciembre de dos mil veintisiete.

CUARTA - PRÓRROGA AUTOMÁTICA: Al vencimiento del plazo, el contrato se prorrogará automáticamente por períodos iguales de UN (1) AÑO, salvo que cualquiera de las partes notifique a la otra su intención de no renovar con por lo menos NOVENTA (90) días de anticipación al vencimiento.

QUINTA - RENTA: EL ARRENDATARIO pagará a EL ARRENDADOR una renta mensual de QUINCE MIL QUETZALES EXACTOS (Q 15,000.00), pagaderos dentro de los primeros CINCO (5) días hábiles de cada mes, mediante depósito o transferencia bancaria a la cuenta número 01-234567-8 del Banco Industrial, S.A., a nombre de Inmobiliaria Chapín, S.A.

SEXTA - AJUSTE DE RENTA: La renta se ajustará anualmente en un porcentaje equivalente al Índice de Precios al Consumidor (IPC) publicado por el Instituto Nacional de Estadística (INE), sin que dicho ajuste pueda exceder el CINCO POR CIENTO (5%) anual.

SÉPTIMA - DEPÓSITO EN GARANTÍA: EL ARRENDATARIO entrega en este acto a EL ARRENDADOR la cantidad de CUARENTA Y CINCO MIL QUETZALES EXACTOS (Q 45,000.00), equivalente a tres meses de renta, como depósito en garantía del cumplimiento de las obligaciones derivadas del presente contrato.

OCTAVA - SERVICIOS: Los gastos de energía eléctrica, agua potable, telefonía e internet serán por cuenta exclusiva de EL ARRENDATARIO. Los gastos de mantenimiento de áreas comunes y seguridad del edificio están incluidos en la renta mensual.

NOVENA - MANTENIMIENTO: EL ARRENDATARIO se obliga a mantener el inmueble en buen estado de conservación, realizando las reparaciones menores necesarias. Las reparaciones mayores y estructurales serán responsabilidad de EL ARRENDADOR.

DÉCIMA - MODIFICACIONES: Cualquier modificación, mejora o alteración al inmueble requiere autorización previa y por escrito de EL ARRENDADOR. Las mejoras realizadas quedarán en beneficio del inmueble sin derecho a reembolso.

DÉCIMA PRIMERA - SUBARRENDAMIENTO: Queda expresamente prohibido el subarrendamiento total o parcial del inmueble, así como la cesión de derechos derivados del presente contrato, sin el consentimiento previo y por escrito de EL ARRENDADOR.

DÉCIMA SEGUNDA - CAUSALES DE TERMINACIÓN: Son causales de terminación anticipada del contrato:
a) La falta de pago de DOS (2) rentas consecutivas;
b) El cambio de destino del inmueble sin autorización;
c) El subarrendamiento no autorizado;
d) Daños graves al inmueble por negligencia del ARRENDATARIO;
e) El incumplimiento de cualquier obligación contractual no subsanada en un plazo de TREINTA (30) días después de requerimiento escrito.

DÉCIMA TERCERA - PENALIDAD POR TERMINACIÓN ANTICIPADA: En caso de terminación anticipada por parte de EL ARRENDATARIO sin causa justificada, deberá pagar a EL ARRENDADOR una penalidad equivalente a SEIS (6) meses de renta vigente.

DÉCIMA CUARTA - LEY APLICABLE Y JURISDICCIÓN: El presente contrato se rige por las leyes de la República de Guatemala. Para cualquier controversia derivada del mismo, las partes se someten expresamente a la jurisdicción de los tribunales de la Ciudad de Guatemala, renunciando a cualquier otro fuero que pudiera corresponderles.

DÉCIMA QUINTA - CONFIDENCIALIDAD: Las partes se obligan a mantener confidencialidad sobre los términos y condiciones del presente contrato, salvo requerimiento de autoridad competente o consentimiento escrito de la otra parte.

DÉCIMA SEXTA - DATOS PERSONALES: Las partes consienten en el tratamiento de sus datos personales conforme a la legislación vigente en materia de protección de datos, únicamente para los fines del presente contrato.

En fe de lo cual, ambas partes firman el presente contrato en dos ejemplares del mismo tenor y efecto, en la Ciudad de Guatemala, el quince de diciembre de dos mil veinticuatro.


_______________________________          _______________________________
INMOBILIARIA CHAPÍN, S.A.                TECHSTART GUATEMALA, S.A.
Carlos Alberto Mendoza García            María Fernanda Castillo López
Representante Legal                      Gerente General`,
  },
  {
    id: 'servicios-legales',
    title: 'Legal Services Agreement',
    titleEs: 'Contrato de Prestación de Servicios Legales',
    type: 'Servicios Profesionales',
    parties: 'Bufete Jurídico Morales & Asociados → Exportadora Atitlán, S.A.',
    value: 'Q 25,000.00/mes (retainer)',
    description: 'Contrato de asesoría legal corporativa continua',
    content: `CONTRATO DE PRESTACIÓN DE SERVICIOS LEGALES

En la Ciudad de Guatemala, el día primero de noviembre de dos mil veinticuatro, comparecen:

Por una parte, BUFETE JURÍDICO MORALES & ASOCIADOS, firma de abogados con domicilio en 6a Avenida 9-45, Zona 14, Ciudad de Guatemala, representada por el Licenciado ROBERTO ANTONIO MORALES ESTRADA, guatemalteco, mayor de edad, abogado y notario, colegiado activo número 4567, quien en adelante se denominará "EL BUFETE";

Por otra parte, EXPORTADORA ATITLÁN, SOCIEDAD ANÓNIMA, sociedad mercantil guatemalteca inscrita en el Registro Mercantil bajo el número 23456, dedicada a la exportación de productos agrícolas, con domicilio en Carretera Interamericana Km 45, Sololá, Guatemala, representada por el señor JUAN PABLO HERNÁNDEZ SOLÓRZANO, en su calidad de Presidente del Consejo de Administración, quien en adelante se denominará "EL CLIENTE";

ANTECEDENTES:

EL CLIENTE requiere asesoría legal especializada en materia corporativa, comercio internacional, propiedad intelectual y contratos comerciales para sus operaciones de exportación de café y macadamia a mercados internacionales.

CLÁUSULAS:

PRIMERA - OBJETO DEL CONTRATO: EL BUFETE se compromete a prestar servicios de asesoría legal integral a EL CLIENTE, incluyendo pero no limitándose a:
a) Asesoría en materia corporativa y societaria;
b) Revisión y redacción de contratos comerciales;
c) Asesoría en comercio internacional y aduanas;
d) Protección y registro de propiedad intelectual;
e) Cumplimiento regulatorio y normativo;
f) Representación ante autoridades administrativas;
g) Consultas legales ilimitadas durante horario laboral.

SEGUNDA - PLAZO: El presente contrato tendrá vigencia de UN (1) AÑO, iniciando el uno de enero de dos mil veinticinco y finalizando el treinta y uno de diciembre de dos mil veinticinco, prorrogable automáticamente por períodos iguales salvo aviso en contrario con SESENTA (60) días de anticipación.

TERCERA - HONORARIOS:
a) Retainer mensual: VEINTICINCO MIL QUETZALES (Q 25,000.00), pagaderos dentro de los primeros CINCO (5) días de cada mes;
b) Servicios adicionales fuera del alcance del retainer: Q 2,500.00 por hora profesional;
c) Litigios y procesos judiciales: se cotizarán por separado según complejidad;
d) Gastos: EL CLIENTE cubrirá gastos notariales, registrales, timbres y viáticos previamente autorizados.

CUARTA - FORMA DE PAGO: Mediante transferencia bancaria a la cuenta número 05-678901-2 del Banco G&T Continental, a nombre de Bufete Jurídico Morales & Asociados.

QUINTA - INTERESES MORATORIOS: En caso de mora en el pago, se aplicará un interés del UNO POR CIENTO (1%) mensual sobre el saldo adeudado.

SEXTA - ALCANCE DEL RETAINER: El retainer mensual incluye hasta CUARENTA (40) horas de servicios profesionales. Las horas excedentes se facturarán adicionalmente según la tarifa establecida. EL BUFETE proporcionará reporte mensual de horas dedicadas.

SÉPTIMA - CONFLICTO DE INTERESES: EL BUFETE declara no tener conflicto de intereses con EL CLIENTE y se compromete a notificar inmediatamente si surgiera alguno durante la vigencia del contrato.

OCTAVA - CONFIDENCIALIDAD: Toda información proporcionada por EL CLIENTE será tratada con estricta confidencialidad y protegida por el secreto profesional. Esta obligación subsistirá por CINCO (5) años después de terminado el contrato.

NOVENA - PROPIEDAD INTELECTUAL: Todos los documentos, opiniones legales, contratos y materiales preparados por EL BUFETE serán propiedad de EL CLIENTE una vez pagados los honorarios correspondientes.

DÉCIMA - LIMITACIÓN DE RESPONSABILIDAD: La responsabilidad de EL BUFETE por errores u omisiones profesionales estará limitada al monto total de honorarios pagados en los DOCE (12) meses anteriores al reclamo, sin que en ningún caso exceda de QUINIENTOS MIL QUETZALES (Q 500,000.00).

DÉCIMA PRIMERA - INDEMNIZACIÓN: EL CLIENTE se obliga a indemnizar a EL BUFETE por cualquier reclamo de terceros derivado de la ejecución de instrucciones expresas de EL CLIENTE que contravengan la recomendación legal proporcionada.

DÉCIMA SEGUNDA - TERMINACIÓN ANTICIPADA: Cualquiera de las partes podrá terminar el contrato mediante aviso escrito con TREINTA (30) días de anticipación. En caso de terminación, EL CLIENTE pagará los servicios prestados hasta la fecha de terminación efectiva.

DÉCIMA TERCERA - CAUSALES DE TERMINACIÓN INMEDIATA:
a) Incumplimiento grave de cualquier obligación contractual;
b) Insolvencia declarada de cualquiera de las partes;
c) Conducta que afecte la reputación de la otra parte;
d) Falta de pago de TRES (3) mensualidades consecutivas.

DÉCIMA CUARTA - CESIÓN: Ninguna de las partes podrá ceder sus derechos u obligaciones sin el consentimiento previo y por escrito de la otra parte.

DÉCIMA QUINTA - FUERZA MAYOR: Ninguna de las partes será responsable por incumplimientos causados por eventos de fuerza mayor o caso fortuito, debiendo notificar a la otra parte dentro de CINCO (5) días de ocurrido el evento.

DÉCIMA SEXTA - PROTECCIÓN DE DATOS PERSONALES: EL BUFETE tratará los datos personales de EL CLIENTE conforme a las mejores prácticas de protección de datos, implementando medidas de seguridad adecuadas.

DÉCIMA SÉPTIMA - COMUNICACIONES: Todas las comunicaciones relativas al presente contrato deberán dirigirse a:
- EL BUFETE: 6a Avenida 9-45, Zona 14, Guatemala, correo electrónico: contacto@moralesasociados.gt
- EL CLIENTE: Carretera Interamericana Km 45, Sololá, correo electrónico: legal@exportadoraatitlan.com.gt

DÉCIMA OCTAVA - LEY APLICABLE: El presente contrato se rige por las leyes de la República de Guatemala.

DÉCIMA NOVENA - RESOLUCIÓN DE CONTROVERSIAS: Las controversias derivadas del presente contrato serán resueltas mediante arbitraje administrado por el Centro de Arbitraje y Conciliación de la Cámara de Comercio de Guatemala (CENAC), de conformidad con su Reglamento de Arbitraje vigente. El tribunal arbitral estará compuesto por UN (1) árbitro. El lugar del arbitraje será la Ciudad de Guatemala y el idioma será español.

VIGÉSIMA - MODIFICACIONES: Cualquier modificación al presente contrato deberá constar por escrito y ser firmada por ambas partes.

VIGÉSIMA PRIMERA - TOTALIDAD DEL ACUERDO: Este contrato constituye el acuerdo total entre las partes y sustituye cualquier negociación, entendimiento o acuerdo previo, verbal o escrito.

En fe de lo cual, las partes firman el presente contrato.


_______________________________          _______________________________
BUFETE JURÍDICO MORALES & ASOC.          EXPORTADORA ATITLÁN, S.A.
Lic. Roberto Antonio Morales Estrada     Juan Pablo Hernández Solórzano
Socio Director                           Presidente`,
  },
  {
    id: 'compraventa-inmueble',
    title: 'Real Estate Purchase Agreement',
    titleEs: 'Contrato de Compraventa de Bien Inmueble',
    type: 'Compraventa',
    parties: 'Desarrollo Urbano Petapa, S.A. → Inversiones Familiares Rodríguez',
    value: 'Q 2,850,000.00',
    description: 'Venta de lote comercial en zona industrial de Petapa',
    content: `CONTRATO DE COMPRAVENTA DE BIEN INMUEBLE

NÚMERO QUINIENTOS VEINTITRÉS (523). En la Ciudad de Guatemala, el día veinte de noviembre de dos mil veinticuatro, ANTE MÍ: LICENCIADO JORGE FERNANDO REYES ARÉVALO, Notario, comparecen:

Por una parte, el señor MARCO ANTONIO CIFUENTES VILLELA, guatemalteco, mayor de edad, casado, empresario, con Documento Personal de Identificación número 2345 67890 0101, actuando en su calidad de Representante Legal de DESARROLLO URBANO PETAPA, SOCIEDAD ANÓNIMA, sociedad mercantil guatemalteca inscrita en el Registro Mercantil bajo el número 34567, con domicilio en 4a Calle 12-56, Zona 12, Ciudad de Guatemala, según consta en el Acta Notarial de su nombramiento autorizada en esta ciudad el cinco de marzo de dos mil veintidós, inscrita en el Registro Mercantil bajo el número 456789, quien en adelante se denominará "EL VENDEDOR";

Por otra parte, el señor RODRIGO JOSÉ RODRÍGUEZ MONTENEGRO, guatemalteco, mayor de edad, casado, ingeniero industrial, con Documento Personal de Identificación número 3456 78901 0101, actuando en nombre propio y en representación de INVERSIONES FAMILIARES RODRÍGUEZ, sociedad de responsabilidad limitada inscrita en el Registro Mercantil bajo el número 45678, según mandato especial con representación inscrito en el Registro de Poderes bajo el número 567890, quien en adelante se denominará "EL COMPRADOR";

DECLARACIONES:

I. EL VENDEDOR declara:
a) Ser legítimo propietario del inmueble objeto del presente contrato;
b) Que el inmueble se encuentra libre de gravámenes, anotaciones, limitaciones y medidas precautorias;
c) Que el inmueble no está sujeto a litigio ni controversia alguna;
d) Que cuenta con todas las autorizaciones corporativas necesarias para esta venta.

II. EL COMPRADOR declara:
a) Conocer las condiciones físicas y legales del inmueble;
b) Haber realizado las inspecciones y estudios que consideró necesarios;
c) Contar con los recursos para cumplir con el precio de compra.

CLÁUSULAS:

PRIMERA - OBJETO: EL VENDEDOR vende, cede y transfiere a EL COMPRADOR, quien compra y adquiere para sí, la plena propiedad y dominio del inmueble descrito a continuación:

DESCRIPCIÓN DEL INMUEBLE:
- Ubicación: Lote número 15, Manzana "B", Parque Industrial Petapa, Municipio de Petapa, Departamento de Guatemala
- Finca: Número 123456
- Folio: 789
- Libro: 1234 de Guatemala
- Extensión: DOS MIL QUINIENTOS METROS CUADRADOS (2,500 m²)
- Medidas y colindancias: NORTE: 50 metros con Lote 14; SUR: 50 metros con calle pública de 15 metros; ORIENTE: 50 metros con Lote 16; PONIENTE: 50 metros con área verde.

SEGUNDA - PRECIO: El precio de la compraventa es de DOS MILLONES OCHOCIENTOS CINCUENTA MIL QUETZALES EXACTOS (Q 2,850,000.00), equivalente a UN MIL CIENTO CUARENTA QUETZALES por metro cuadrado (Q 1,140.00/m²).

TERCERA - FORMA DE PAGO:
a) Anticipo: QUINIENTOS MIL QUETZALES (Q 500,000.00), pagados mediante cheque de caja a la firma del presente contrato;
b) Segundo pago: UN MILLÓN DE QUETZALES (Q 1,000,000.00), pagaderos a más tardar el quince de enero de dos mil veinticinco;
c) Saldo final: UN MILLÓN TRESCIENTOS CINCUENTA MIL QUETZALES (Q 1,350,000.00), pagaderos contra la entrega de la escritura traslativa de dominio, a más tardar el veintiocho de febrero de dos mil veinticinco.

CUARTA - ENTREGA: La posesión material del inmueble se entregará a EL COMPRADOR dentro de los QUINCE (15) días siguientes al pago total del precio.

QUINTA - ESCRITURACIÓN: La escritura traslativa de dominio se otorgará dentro de los TREINTA (30) días siguientes al pago total del precio, ante el Notario que designe EL COMPRADOR.

SEXTA - GASTOS: Los gastos notariales, impuestos de timbres fiscales, honorarios de registro y cualquier otro gasto relacionado con la formalización de la venta serán cubiertos por EL COMPRADOR.

SÉPTIMA - IMPUESTO AL VALOR AGREGADO: Las partes declaran que esta operación está exenta del Impuesto al Valor Agregado por tratarse de una primera transferencia de bien inmueble.

OCTAVA - IMPUESTO SOBRE LA RENTA: EL VENDEDOR asumirá el Impuesto Sobre la Renta que corresponda por la ganancia de capital derivada de esta operación.

NOVENA - EVICCIÓN Y SANEAMIENTO: EL VENDEDOR responderá por evicción y saneamiento conforme a la ley, garantizando a EL COMPRADOR la pacífica posesión del inmueble.

DÉCIMA - SERVICIOS Y DEUDAS: EL VENDEDOR declara que el inmueble se encuentra al día en el pago de servicios públicos, impuestos municipales e Impuesto Único Sobre Inmuebles (IUSI). Se obliga a entregar constancias de pago al día de la escrituración.

DÉCIMA PRIMERA - RESTRICCIONES DE USO: EL COMPRADOR conoce y acepta las restricciones de uso establecidas en el Reglamento del Parque Industrial Petapa, incluyendo:
a) Uso exclusivamente industrial o comercial;
b) Altura máxima de construcción: 15 metros;
c) Índice de ocupación máximo: 70%;
d) Obligación de tratamiento de aguas residuales.

DÉCIMA SEGUNDA - CONDICIÓN SUSPENSIVA: La efectividad del presente contrato está sujeta a la obtención por parte de EL COMPRADOR de financiamiento bancario por un monto no menor a UN MILLÓN DE QUETZALES (Q 1,000,000.00), debiendo acreditar dicha obtención dentro de los TREINTA (30) días siguientes a la fecha de este contrato. De no obtenerse, el contrato quedará sin efecto y EL VENDEDOR devolverá a EL COMPRADOR el anticipo pagado, sin intereses.

DÉCIMA TERCERA - PENALIDAD: En caso de incumplimiento en los pagos por parte de EL COMPRADOR, EL VENDEDOR podrá:
a) Exigir el cumplimiento forzoso del contrato más intereses moratorios del UNO POR CIENTO (1%) mensual; o
b) Resolver el contrato, reteniendo el VEINTE POR CIENTO (20%) de los pagos recibidos como penalidad, devolviendo el resto.

DÉCIMA CUARTA - INCUMPLIMIENTO DEL VENDEDOR: Si EL VENDEDOR incumple con la entrega del inmueble o la escrituración en los plazos convenidos, deberá pagar a EL COMPRADOR una penalidad de MIL QUETZALES (Q 1,000.00) por cada día de atraso, hasta un máximo de CIEN MIL QUETZALES (Q 100,000.00).

DÉCIMA QUINTA - FUERZA MAYOR: No se considerará incumplimiento de ninguna de las partes los retrasos ocasionados por caso fortuito o fuerza mayor debidamente comprobados.

DÉCIMA SEXTA - LEY APLICABLE: El presente contrato se rige por las leyes de la República de Guatemala, especialmente el Código Civil.

DÉCIMA SÉPTIMA - JURISDICCIÓN: Para cualquier controversia derivada del presente contrato, las partes se someten a la jurisdicción de los tribunales del departamento de Guatemala, renunciando a cualquier otro fuero.

DÉCIMA OCTAVA - TOTALIDAD: Este contrato constituye el acuerdo completo entre las partes respecto a la compraventa del inmueble descrito.

ACEPTACIÓN: Leído el presente contrato, las partes lo ratifican, aceptan y firman.


_______________________________          _______________________________
DESARROLLO URBANO PETAPA, S.A.           INVERSIONES FAMILIARES RODRÍGUEZ
Marco Antonio Cifuentes Villela          Rodrigo José Rodríguez Montenegro
Representante Legal                      Representante


ANTE MÍ:

_______________________________
Lic. Jorge Fernando Reyes Arévalo
Notario`,
  },
];

export default function DemoPage() {
  const [selectedContract, setSelectedContract] = useState<DemoContract | null>(null);
  const [selectedWorkflow, setSelectedWorkflow] = useState<string>('extract-key-terms');
  const [isProcessing, setIsProcessing] = useState(false);
  const [result, setResult] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const workflows = [
    { id: 'extract-key-terms', name: 'Extracción de Términos Clave' },
    { id: 'contract-intake', name: 'Recepción de Contratos' },
    { id: 'obligation-tracking', name: 'Seguimiento de Obligaciones' },
    { id: 'proofread', name: 'Revisión de Documentos' },
  ];

  const handleRunWorkflow = async () => {
    if (!selectedContract) {
      setError('Por favor seleccione un contrato de demostración.');
      return;
    }

    setIsProcessing(true);
    setError(null);
    setResult(null);

    try {
      const response = await fetch('/api/workflow', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          workflowId: selectedWorkflow,
          documentText: selectedContract.content,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Error al procesar el documento');
      }

      setResult(data.result);
    } catch (err: any) {
      setError(err.message || 'Error al procesar el documento');
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Hero */}
      <section className="bg-legop-900 text-white py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <h1 className="text-4xl font-semibold mb-4">Demo en Vivo</h1>
            <p className="text-xl text-legop-400 max-w-2xl mx-auto">
              Pruebe nuestros flujos de trabajo con contratos de demostración en español, 
              basados en contexto legal guatemalteco.
            </p>
            <p className="mt-4 text-sm text-legop-300 bg-legop-800 inline-block px-4 py-2 rounded-lg">
              ⚠️ Datos ficticios para demostración. No contiene información real de clientes.
            </p>
          </div>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Contract Selection */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 sticky top-24">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">
                Contratos de Demostración
              </h2>
              <p className="text-sm text-gray-500 mb-4">
                Seleccione un contrato para analizar con nuestros flujos de trabajo.
              </p>
              
              <div className="space-y-3">
                {demoContracts.map((contract) => (
                  <button
                    key={contract.id}
                    onClick={() => {
                      setSelectedContract(contract);
                      setResult(null);
                      setError(null);
                    }}
                    className={`w-full text-left p-4 rounded-lg border-2 transition-all ${
                      selectedContract?.id === contract.id
                        ? 'border-legop-500 bg-legop-50'
                        : 'border-legop-200 hover:border-legop-400 hover:bg-legop-50/50'
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <div className={`p-2 rounded-lg ${
                        selectedContract?.id === contract.id ? 'bg-legop-500/10' : 'bg-legop-100'
                      }`}>
                        <FileText className={`h-5 w-5 ${
                          selectedContract?.id === contract.id ? 'text-legop-500' : 'text-legop-800/50'
                        }`} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <h3 className="font-medium text-legop-900 text-sm">
                          {contract.titleEs}
                        </h3>
                        <p className="text-xs text-legop-800/60 mt-1">{contract.type}</p>
                        <p className="text-xs text-legop-800/50 mt-1 truncate">{contract.parties}</p>
                        <p className="text-xs font-medium text-legop-500 mt-1">{contract.value}</p>
                      </div>
                    </div>
                  </button>
                ))}
              </div>

              {/* Workflow Selection */}
              <div className="mt-6 pt-6 border-t border-legop-200">
                <label className="block text-sm font-medium text-legop-900 mb-2">
                  Flujo de Trabajo
                </label>
                <select
                  value={selectedWorkflow}
                  onChange={(e) => setSelectedWorkflow(e.target.value)}
                  className="w-full px-4 py-2 border border-legop-200 rounded-lg focus:ring-2 focus:ring-legop-500 focus:border-legop-500 text-legop-900"
                >
                  {workflows.map((wf) => (
                    <option key={wf.id} value={wf.id}>
                      {wf.name}
                    </option>
                  ))}
                </select>
              </div>

              <button
                onClick={handleRunWorkflow}
                disabled={!selectedContract || isProcessing}
                className="w-full mt-4 bg-legop-500 text-white py-3 px-6 rounded-full font-medium hover:bg-legop-600 disabled:bg-legop-200 disabled:text-legop-400 disabled:cursor-not-allowed transition-colors flex items-center justify-center"
              >
                {isProcessing ? (
                  <>
                    <Loader2 className="h-5 w-5 mr-2 animate-spin" />
                    Procesando...
                  </>
                ) : (
                  <>
                    <Sparkles className="h-5 w-5 mr-2" />
                    Ejecutar Análisis
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Contract Preview */}
            {selectedContract && (
              <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-lg font-semibold text-gray-900">
                    {selectedContract.titleEs}
                  </h2>
                  <span className="text-sm text-gray-500">{selectedContract.type}</span>
                </div>
                <p className="text-sm text-gray-600 mb-4">{selectedContract.description}</p>
                <div className="bg-gray-50 rounded-lg p-4 max-h-96 overflow-y-auto">
                  <pre className="text-xs text-gray-700 whitespace-pre-wrap font-mono">
                    {selectedContract.content}
                  </pre>
                </div>
              </div>
            )}

            {/* Error */}
            {error && (
              <div className="bg-red-50 border border-red-200 rounded-xl p-6 flex items-start">
                <AlertCircle className="h-6 w-6 text-red-500 mr-3 flex-shrink-0" />
                <div>
                  <h3 className="font-medium text-red-800">Error</h3>
                  <p className="text-red-700 text-sm mt-1">{error}</p>
                </div>
              </div>
            )}

            {/* Results */}
            {result && (
              <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                <div className="flex items-center mb-4">
                  <CheckCircle className="h-6 w-6 text-green-500 mr-2" />
                  <h2 className="text-lg font-semibold text-gray-900">Resultado del Análisis</h2>
                </div>
                <div className="prose prose-sm max-w-none markdown-content bg-gray-50 p-6 rounded-lg overflow-auto">
                  <ReactMarkdown>{result}</ReactMarkdown>
                </div>
              </div>
            )}

            {/* Empty State */}
            {!selectedContract && !result && (
              <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-12 text-center">
                <div className="bg-gray-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                  <FileText className="h-8 w-8 text-gray-400" />
                </div>
                <h3 className="text-lg font-medium text-gray-900 mb-2">
                  Seleccione un contrato
                </h3>
                <p className="text-gray-500">
                  Elija uno de los contratos de demostración para ver cómo funcionan nuestros flujos de trabajo.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
