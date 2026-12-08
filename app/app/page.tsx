'use client';

import Link from 'next/link';
import { SiteFooter, SiteHeader } from './components/site-chrome';
import { CounselMark, useBrand } from './components/brand';
import { CoverArt, HouseHero } from './components/house';

/** One lease, three seats: what each party should see first. Clause numbers refer to the demo contract. */
const READINGS = [
  {
    seat: 'Arrendatario', cover: 'bg-clay', art: 'arch' as const,
    sub: 'Leído desde el lado de quien renta.',
    rows: [
      { risk: true, text: 'Salir antes de tiempo cuesta seis meses de renta, aunque falten pocos meses.', clause: '7' },
      { risk: true, text: 'Paga reparaciones estructurales y la renta sube 8 % al año sin tope.', clause: '4 · 6.b' },
      { risk: true, text: 'La inmobiliaria custodia el depósito y decide sola qué se descuenta.', clause: '5' },
      { risk: false, text: 'El plazo de cinco años le da estabilidad para invertir en el local.', clause: '2' },
    ],
  },
  {
    seat: 'Propietario', cover: 'bg-mint', art: 'people' as const,
    sub: 'Leído desde el lado de quien es dueño.',
    rows: [
      { risk: true, text: 'Paga un mes de comisión más 5 % de cada renta, también en las prórrogas.', clause: '9' },
      { risk: true, text: 'La administradora no responde si cobra mal o pierde el depósito.', clause: '9 · 5' },
      { risk: true, text: 'La prórroga automática lo ata al inquilino si olvida el aviso de 90 días.', clause: '2' },
      { risk: false, text: 'El fiador responde con su patrimonio personal por todo el contrato.', clause: 'Partes' },
    ],
  },
  {
    seat: 'Inmobiliaria', cover: 'bg-sky', art: 'bars' as const,
    sub: 'Leído desde el lado de quien administra.',
    rows: [
      { risk: true, text: 'Custodia Q45,000 de un tercero sin reglas claras sobre cuenta ni intereses.', clause: '5' },
      { risk: true, text: 'Su comisión depende de un mandato que no consta en este contrato.', clause: '9' },
      { risk: true, text: 'Dictaminar sobre el depósito la expone a reclamos del inquilino.', clause: '5' },
      { risk: false, text: 'La comisión mensual está pactada por escrito con el propietario.', clause: '9' },
    ],
  },
];

const STEPS = [
  { rule: 'border-mint', title: 'Traes el contrato', text: 'Subes un PDF o Word, pegas el texto o usas uno de los ejemplos. HAUS identifica el tipo de documento y quién firma.' },
  { rule: 'border-clay', title: 'Dices de qué lado estás', text: 'Inquilino o propietario, empresa o trabajador, o el abogado de alguno de ellos. Los riesgos se miden desde ahí.' },
  { rule: 'border-sky', title: 'HAUS prepara el primer análisis', text: 'Cada hallazgo trae la cláusula exacta, la regla que no se cumple y una propuesta: aceptar, negociar o no firmar así.' },
  { rule: 'border-signal', title: 'Tu abogado decide', text: 'Revisa cada punto con su criterio, marca su decisión y exporta la revisión para la negociación.' },
];

/** One-click reviews of the example lease, one per seat. */
const QUICK = [
  { lado: 'arrendatario', label: 'El inquilino', dot: 'bg-clay' },
  { lado: 'arrendante', label: 'El propietario', dot: 'bg-mint' },
  { lado: 'inmobiliaria', label: 'La inmobiliaria', dot: 'bg-sky' },
];
const SEAT_PARAM: Record<string, string> = { Arrendatario: 'arrendatario', Propietario: 'arrendante', Inmobiliaria: 'inmobiliaria' };

/** Where each kind of contract lives in the company. */
const ROOMS: { room: string; tone: string; docs: string[]; counsel?: boolean }[] = [
  { room: 'Ventas', tone: 'bg-linen', docs: ['Prestación de servicios'] },
  { room: 'Compras', tone: 'bg-linen', docs: ['Compraventa'] },
  { room: 'Finanzas', tone: 'bg-linen', docs: ['Arrendamiento', 'Préstamo o mutuo'] },
  { room: 'Personas', tone: 'bg-linen', docs: ['Contrato de trabajo'] },
  { room: 'Tecnología', tone: 'bg-linen', docs: ['Confidencialidad (NDA)'] },
  { room: 'Legal', tone: 'bg-sky', docs: ['Cualquier otro acuerdo'], counsel: true },
];

export default function Home() {
  const { brand } = useBrand();
  const name = brand.name;
  return (
    <>
      <SiteHeader />
      <main id="contenido">
        {/* Hero */}
        <section className="pb-[72px] pt-6 sm:pt-10" aria-labelledby="hero-title">
          <div className="container-page grid items-center gap-12 lg:grid-cols-2">
            <div className="flex flex-col items-start gap-7">
              <h1 id="hero-title" className="h1 max-w-[16ch]">Lee cada contrato desde tu lado de la mesa.</h1>
              <p className="lead">
                {name} lee el contrato desde la parte que firma y te dice, cláusula por cláusula, qué aceptar, qué negociar y qué no firmar así. Tu abogado toma la decisión final.
              </p>
              <div className="flex flex-wrap items-center gap-3">
                <Link href="/analizar?ejemplo=arrendamiento" className="btn rounded-full">Probar con un contrato de ejemplo</Link>
                <Link href="/analizar?fuente=archivo" className="btn btn-outline rounded-full">Subir mi contrato</Link>
              </div>
              <div className="w-full max-w-[520px] border-t border-line pt-5">
                <p className="t-small text-body">O ve directo a la revisión del arrendamiento de ejemplo, leído desde:</p>
                <ul className="mt-3 flex flex-wrap gap-2">
                  {QUICK.map(q => (
                    <li key={q.lado}>
                      <Link href={`/analizar?ejemplo=arrendamiento&lado=${q.lado}&auto=1`}
                        className="inline-flex min-h-[44px] items-center gap-2 rounded-full border-[1.5px] border-ink-900 bg-white px-4 t-small font-semibold text-ink-900 transition-colors hover:bg-ink-900 hover:text-linen">
                        <span className={`h-2.5 w-2.5 ${q.dot}`} aria-hidden="true" />{q.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
            <HouseHero />
          </div>
        </section>

        {/* Deliverable: the same lease, three readings */}
        <section className="pb-24 pt-14 sm:pb-[120px]" aria-labelledby="lecturas">
          <div className="container-page">
            <div className="mb-12 grid items-end gap-6 lg:grid-cols-2 lg:gap-12">
              <h2 id="lecturas" className="h2 max-w-[18ch]">El mismo contrato, tres revisiones distintas.</h2>
              <p className="text-[1.05rem] leading-relaxed text-body lg:max-w-[52ch]">
                Un arrendamiento de local en Zona 10 con propietario, inquilino, inmobiliaria y fiador. Cada revisión llega como un documento corto que tu abogado puede leer en dos minutos, con la cláusula detrás de cada punto.
              </p>
            </div>
            <div className="relative -mx-5 flex snap-x snap-mandatory gap-3 overflow-x-auto px-5 pb-2 sm:mx-0 sm:grid sm:grid-cols-3 sm:gap-5 sm:overflow-visible sm:px-0">
              {READINGS.map(r => (
                <article key={r.seat} className={`${r.cover} relative flex min-w-[86%] snap-start flex-col gap-[18px] overflow-hidden px-5 pt-5 sm:min-w-0 sm:px-6 sm:pt-6`}>
                  <p className="flex justify-between gap-3 text-sm font-semibold"><span>Revisión de contrato</span><span>{r.seat}</span></p>
                  <div className="flex flex-col gap-3 bg-white px-6 pb-6 pt-6 shadow-[0_1px_0_rgba(42,26,20,.08)]">
                    <h3 className="text-[1.2rem] font-semibold leading-tight">Arrendamiento del local en Zona 10</h3>
                    <p className="text-[.85rem] text-muted">{r.sub}</p>
                    <ul className="mt-1">
                      {r.rows.map(row => (
                        <li key={row.text} className="grid grid-cols-[12px_1fr_auto] items-start gap-3 border-t border-rule py-3 text-[.92rem] leading-snug text-ink-900">
                          <span className={`dot mt-[3px] ${row.risk ? 'bg-signal' : 'bg-mint'}`} aria-hidden="true" />
                          <span><span className="sr-only">{row.risk ? 'Riesgo. ' : 'A favor. '}</span>{row.text}</span>
                          <span className="clause pt-px text-muted">{row.clause}</span>
                        </li>
                      ))}
                    </ul>
                    <Link href={`/analizar?ejemplo=arrendamiento&lado=${SEAT_PARAM[r.seat]}&auto=1`} className="text-link mt-1 inline-flex min-h-[28px] items-center text-[.92rem]">Ver la revisión completa como {r.seat.toLowerCase()} <span aria-hidden="true">→</span></Link>
                  </div>
                  <CoverArt kind={r.art} />
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* How it works */}
        <section id="como-funciona" className="on-dark scroll-mt-4 bg-ink-900 py-24 text-linen sm:py-[120px]" aria-labelledby="flujo">
          <div className="container-page">
            <h2 id="flujo" className="h2 mb-14 max-w-[20ch]">Así trabaja {name} con cada contrato.</h2>
            <ol className="grid gap-10 sm:grid-cols-2 lg:grid-cols-4 lg:gap-8">
              {STEPS.map((s, i) => (
                <li key={s.title} className={`flex flex-col gap-4 border-t-2 ${s.rule} pt-6`}>
                  <span className="text-xl font-semibold text-linen">{i + 1}</span>
                  <h3 className="text-[1.4rem] font-semibold leading-tight text-linen">{s.title}</h3>
                  <p className="leading-relaxed text-sand">{s.text}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* The house: where each contract lives */}
        <section className="py-24 sm:py-[120px]" aria-labelledby="casa">
          <div className="container-page grid items-center gap-14 lg:grid-cols-2">
            <div className="flex flex-col gap-6">
              <h2 id="casa" className="h2 max-w-[17ch]">Cada contrato ocupa su lugar dentro de la casa de tu empresa.</h2>
              <p className="text-[1.1rem] leading-relaxed text-body lg:max-w-[50ch]">
                {name} reconoce el tipo de documento y las partes que lo firman, y lo revisa con las reglas que aplican a ese cuarto de la casa. Si el contrato no encaja en ninguno, lo lee igual y te dice qué falta.
              </p>
              <ul className="checks">
                <li>Detecta el tipo de documento y el nombre de cada parte.</li>
                <li>Revisa también la posición de un asesor, un tercero o una lectura neutral.</li>
                <li>Lee PDF, Word y texto pegado, en español.</li>
              </ul>
            </div>
            <div aria-label="Tipos de contrato que revisa, ordenados por área de la empresa" role="group">
              <svg viewBox="0 0 604 120" className="block h-auto w-full" aria-hidden="true"><path d="M302 0 L604 116 H534 L302 34 L70 116 H0 Z" fill="rgb(var(--brand-500))" /></svg>
              <ul className="grid grid-cols-2 gap-1 bg-ink-900 p-1 sm:grid-cols-3">
                {ROOMS.map(r => (
                  <li key={r.room} className={`${r.tone} relative flex min-h-[148px] flex-col gap-2 p-4`}>
                    <span className="font-semibold">{r.room}</span>
                    {r.docs.map(d => <span key={d} className="text-[.9rem] leading-snug text-body">{d}</span>)}
                    {r.counsel && <CounselMark className="absolute bottom-0 right-4 h-[50px] w-auto" color="#2A1A14" />}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        {/* Lawyer decides */}
        <section className="bg-paper py-24 sm:py-[120px]" aria-labelledby="decide">
          <div className="container-page">
            <div className="mb-12 grid items-end gap-6 lg:grid-cols-2 lg:gap-12">
              <h2 id="decide" className="h2 max-w-[18ch]">{name} prepara el primer análisis y tu abogado toma la decisión final.</h2>
              <p className="text-[1.05rem] leading-relaxed text-body lg:max-w-[52ch]">
                Cada punto llega con su cláusula y la regla que lo respalda. Tu abogado lo lee con su propio criterio, marca qué aceptar, qué negociar y qué no firmar, y se lleva la revisión a la mesa.
              </p>
            </div>
            <div className="grid border-t-2 border-ink-900 md:grid-cols-3">
              {[
                { t: 'Desde tu lado de la mesa', p: 'Un mismo contrato da riesgos distintos al inquilino y al propietario. Cada revisión parte de quién firma, o de a quién asesoras.', href: '/analizar', l: 'Revisar un contrato' },
                { t: 'Con tu forma de trabajar', p: 'Tono formal o cercano, breve o detallado, técnico o sencillo, y lo que más te importa. Lo defines una vez en tu perfil.', href: '/perfil', l: 'Configurar mi perfil' },
                { t: 'Con la marca de tu despacho', p: 'Despachos y equipos legales pueden ofrecer las revisiones a sus clientes con su propio nombre, logo y colores.', href: '/ajustes/marca', l: 'Usar con mi marca' },
              ].map((c, i) => (
                <div key={c.t} className={`flex flex-col gap-3 py-7 md:px-8 ${i === 0 ? 'md:pl-0' : 'border-t border-line md:border-l md:border-t-0'}`}>
                  <h3 className="text-[1.25rem] font-semibold leading-tight">{c.t}</h3>
                  <p className="leading-relaxed text-body">{c.p}</p>
                  <Link href={c.href} className="text-link mt-auto pt-2 text-[.95rem]">{c.l} <span aria-hidden="true">→</span></Link>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* CTA */}
        <section className="bg-signal py-20 sm:py-24" aria-labelledby="cta">
          <div className="container-page grid items-start gap-10 lg:grid-cols-2">
            <div className="flex flex-col gap-5">
              <h2 id="cta" className="h2 max-w-[18ch] text-ink-900">Trae uno de tus contratos y míralo desde tu lado de la mesa.</h2>
              <p className="max-w-[46ch] text-[1.05rem] text-ink-900">No guardamos tus documentos. Tu perfil y tu marca viven en este navegador.</p>
            </div>
            <div className="flex flex-col gap-5 bg-linen p-6 sm:p-8">
              <ul className="checks">
                <li>Elige un ejemplo o sube tu propio contrato.</li>
                <li>Indica desde qué posición lo lees.</li>
                <li>Recibe la revisión y llévasela a tu abogado.</li>
              </ul>
              <div className="flex flex-wrap items-center gap-x-6 gap-y-3 pt-1">
                <Link href="/analizar" className="btn btn-dark rounded-full">Revisar un contrato</Link>
                {brand.contactEmail && <a href={`mailto:${brand.contactEmail}`} className="text-link">Escríbenos</a>}
              </div>
            </div>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
