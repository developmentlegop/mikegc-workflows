// Fictional contract that matches the mockups (Altamira Pagos buys cloud services from Nubeterra).
import type { DemoContract } from './demo-contracts';

export const NUBETERRA: DemoContract = {
  id: 'nubeterra',
  docType: 'servicios',
  title: 'Servicios de nube con Nubeterra',
  description: 'Altamira contrata nube y respaldo para datos de comercios',
  details: 'US$84,000 al año · 3 años · 2 partes',
  parties: [
    { partyId: 'cliente', name: 'Altamira Pagos, S.A.' },
    { partyId: 'prestador', name: 'Nubeterra, S.A.' },
  ],
  content: `CONTRATO DE SERVICIOS DE NUBE

En la Ciudad de Guatemala, el siete de diciembre de dos mil veintiséis, comparecen ALTAMIRA PAGOS, SOCIEDAD ANÓNIMA, en adelante denominada "el Cliente", y NUBETERRA, SOCIEDAD ANÓNIMA, en adelante denominada "el Proveedor", quienes acuerdan lo siguiente:

PRIMERA. OBJETO
1.1 El Proveedor prestará al Cliente servicios de infraestructura en la nube, almacenamiento y respaldo de información, conforme al Anexo A.

TERCERA. PLAZO
3.1 Este contrato inicia el uno de enero de dos mil veintisiete y tendrá un plazo de tres años.

CUARTA. RENOVACIÓN
4.4 Al vencer el plazo, el contrato se renovará automáticamente por periodos de un año, salvo que una de las partes avise por escrito su decisión de no renovar con al menos sesenta (60) días de anticipación.

QUINTA. PRECIO Y PAGO
5.1 El Cliente pagará al Proveedor ochenta y cuatro mil dólares de los Estados Unidos de América (US$84,000.00) al año, en pagos mensuales.
5.2 Cada factura se pagará dentro de los treinta (30) días siguientes a su recepción.

SEXTA. TERMINACIÓN
6.1 El Cliente podrá dar por terminado este contrato sin causa, con aviso escrito de noventa (90) días, pagando además el treinta por ciento (30%) de las mensualidades que falten para completar el plazo.

NOVENA. DATOS DEL CLIENTE
9.1 El Proveedor tratará los datos del Cliente únicamente para prestar los Servicios y conforme a las instrucciones escritas del Cliente.
9.2 El Proveedor notificará al Cliente cualquier incidente de seguridad que afecte sus datos dentro de las setenta y dos (72) horas siguientes a su detección.
9.3 El Proveedor podrá utilizar los datos del Cliente, de forma agregada y anonimizada, para mejorar y entrenar sus servicios y modelos.
9.4 Al terminar el Contrato, el Proveedor devolverá o destruirá los datos del Cliente, a elección de este, dentro de los treinta (30) días siguientes.

DÉCIMA. CONFIDENCIALIDAD
10.1 Las partes mantendrán en reserva la información confidencial de la otra durante la vigencia de este contrato y por tres (3) años después de su terminación.

DUODÉCIMA. RESPONSABILIDAD
12.1 La responsabilidad total del Proveedor bajo este Contrato no excederá el monto pagado por el Cliente en los tres (3) meses anteriores al reclamo.
12.2 Ninguna de las partes responderá por lucro cesante ni por daños indirectos.

DECIMOQUINTA. LEY Y JURISDICCIÓN
15.2 Este contrato se rige por las leyes del Estado de Delaware, Estados Unidos de América, y cualquier controversia se resolverá ante los tribunales de Nueva York.

En fe de lo cual, las partes firman en dos ejemplares.`,
};
