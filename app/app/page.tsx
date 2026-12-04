'use client';

import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { SiteFooter, SiteHeader } from './components/site-chrome';
import { useBrand } from './components/brand';
import { DOC_TYPES } from '../lib/doc-types';

const READINGS = [
  {
    seat: 'Si usted es el arrendatario',
    points: [
      'Salir antes de tiempo le cuesta seis meses de renta, aunque falten pocos meses.',
      'Paga incluso reparaciones estructurales y la renta sube 8 % cada año sin tope.',
      'Su depósito lo custodia la inmobiliaria y la deducción la decide ella sola.',
    ],
  },
  {
    seat: 'Si usted es el propietario',
    points: [
      'Paga a la inmobiliaria un mes de comisión más 5 % de cada renta, también en las prórrogas.',
      'La administradora no responde por nada: si cobra mal, el problema es suyo.',
      'La prórroga automática le ata a un inquilino si olvida el aviso de 90 días.',
    ],
  },
  {
    seat: 'Si usted es la inmobiliaria',
    points: [
      'Custodia Q45,000 de un tercero sin reglas claras sobre cuenta ni intereses.',
      'Su comisión depende de un mandato que no consta en este contrato.',
      'Emitir el dictamen del depósito le expone a reclamos del inquilino.',
    ],
  },
];

const STEPS = [
  { title: 'Elija el documento', text: 'Suba un PDF, Word o texto, pegue el contenido o use uno de los ejemplos.' },
  { title: 'Indique su posición', text: 'Identificamos el tipo de documento y sus partes. Usted elige desde qué lado lo lee, o si lo revisa para un cliente.' },
  { title: 'Reciba la revisión', text: 'Riesgos para usted, qué negociar, señales de alerta y plazos, con la cláusula de donde sale cada punto.' },
];

const PRINCIPLES = [
  { title: 'Su lado de la mesa', text: 'Cada riesgo se mide desde la parte que usted representa, no en abstracto.' },
  { title: 'Su forma de trabajar', text: 'Tono formal o cercano, breve o detallado, técnico o sencillo. Usted lo define en su perfil.' },
  { title: 'Con su marca', text: 'Despachos y equipos legales pueden ofrecerlo a sus clientes con su propio nombre, logo y colores.' },
  { title: 'Confidencialidad', text: 'No guardamos sus documentos. Su perfil vive en su navegador.' },
];

export default function Home() {
  const { brand } = useBrand();
  return (
    <main className="min-h-screen bg-white">
      <SiteHeader />

      {/* Hero */}
      <section className="relative overflow-hidden bg-ink-900">
        <svg viewBox="0 0 48 48" aria-hidden="true" className="pointer-events-none absolute right-[-3rem] top-16 h-[440px] w-[440px] hidden lg:block">
          <path d="M11 47 Q11 13 34 13" fill="none" stroke="rgb(var(--accent))" strokeWidth="7" strokeLinecap="round" />
          <circle cx="38.5" cy="13" r="5" fill="none" stroke="rgb(var(--brand-500))" strokeWidth="1.2" />
        </svg>
        <div className="container-page relative py-20 sm:py-28">
          <h1 className="max-w-3xl text-4xl sm:text-6xl font-semibold leading-[1.05] text-white">
            Lea el contrato desde su lado de la mesa,
            <span className="block text-accent">no desde el de la contraparte.</span>
          </h1>
          <p className="mt-7 max-w-xl text-lg leading-relaxed text-ink-200">
            Un contrato no tiene los mismos riesgos para quien renta que para quien es dueño. Díganos quién es usted en el documento y le mostramos qué le expone, qué negociar y qué vigilar antes de firmar.
          </p>
          <div className="mt-10 flex flex-wrap items-center gap-4">
            <Link href="/analizar" className="inline-flex items-center gap-3 rounded-full bg-brand-500 py-2 pl-6 pr-2 font-semibold text-white hover:bg-brand-600 transition-colors">
              Revisar un contrato
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-white text-ink-900"><ArrowRight className="h-4 w-4" /></span>
            </Link>
            <a href="#como-funciona" className="rounded-full border border-white/30 px-6 py-3 font-semibold text-white hover:border-white/70 transition-colors">Cómo funciona</a>
          </div>
        </div>
      </section>

      {/* Same contract, three readings */}
      <section className="py-20 sm:py-24">
        <div className="container-page">
          <div className="max-w-2xl">
            <h2 className="text-3xl sm:text-4xl font-semibold text-ink-900">El mismo contrato, tres lecturas distintas.</h2>
            <p className="mt-4 text-ink-600">Un arrendamiento de local en Zona 10 con propietario, inquilino, inmobiliaria administradora y fiador. Esto es lo primero que cada uno debería ver.</p>
          </div>
          <div className="mt-10 grid gap-5 md:grid-cols-3">
            {READINGS.map(r => (
              <div key={r.seat} className="rounded-2xl bg-paper p-6">
                <h3 className="text-lg font-semibold text-ink-900">{r.seat}</h3>
                <ul className="mt-4 space-y-3">
                  {r.points.map(p => (
                    <li key={p} className="flex gap-3 text-sm leading-relaxed text-ink-700">
                      <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-brand-500" />{p}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
          <Link href="/analizar" className="mt-8 inline-flex items-center gap-2 font-semibold text-brand-600 hover:text-brand-700">
            Pruébelo con el ejemplo de arrendamiento <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>

      {/* How it works */}
      <section id="como-funciona" className="scroll-mt-16 bg-paper py-20 sm:py-24">
        <div className="container-page">
          <h2 className="text-3xl sm:text-4xl font-semibold text-ink-900">Cómo funciona.</h2>
          <ol className="mt-10 grid gap-5 md:grid-cols-3">
            {STEPS.map((s, i) => (
              <li key={s.title} className="rounded-2xl bg-white p-6 border border-ink-100">
                <span className="text-sm font-semibold text-brand-600">Paso {i + 1}</span>
                <h3 className="mt-2 text-xl font-semibold text-ink-900">{s.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-ink-600">{s.text}</p>
              </li>
            ))}
          </ol>
          <div className="mt-12">
            <h3 className="text-sm font-semibold text-ink-900">Documentos que revisamos</h3>
            <ul className="mt-3 flex flex-wrap gap-2">
              {DOC_TYPES.filter(d => d.id !== 'otro').map(d => (
                <li key={d.id} className="rounded-full border border-ink-200 bg-white px-4 py-1.5 text-sm text-ink-700">{d.label}</li>
              ))}
              <li className="rounded-full border border-ink-200 bg-white px-4 py-1.5 text-sm text-ink-700">Y otros acuerdos</li>
            </ul>
          </div>
        </div>
      </section>

      {/* Principles */}
      <section className="py-20 sm:py-24">
        <div className="container-page grid gap-10 lg:grid-cols-[1fr_1.4fr]">
          <div>
            <h2 className="text-3xl sm:text-4xl font-semibold text-ink-900">Pensado por abogados, para quien firma.</h2>
            <p className="mt-4 text-ink-600">Hemos estado de su lado de la mesa. Por eso cada revisión parte de la posición de quien la lee y de su forma de trabajar.</p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link href="/perfil" className="rounded-full border border-ink-200 px-5 py-2.5 text-sm font-semibold text-ink-900 hover:border-ink-400">Configurar mi perfil</Link>
              <Link href="/ajustes/marca" className="rounded-full border border-ink-200 px-5 py-2.5 text-sm font-semibold text-ink-900 hover:border-ink-400">Usar con mi marca</Link>
            </div>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            {PRINCIPLES.map(p => (
              <div key={p.title} className="rounded-2xl bg-paper p-6">
                <h3 className="text-lg font-semibold text-ink-900">{p.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-ink-600">{p.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="bg-ink-900">
        <div className="container-page grid gap-8 py-16 sm:py-20 md:grid-cols-2 md:items-center">
          <h2 className="text-3xl sm:text-4xl font-semibold text-white">¿Tiene un contrato por firmar?</h2>
          <div>
            <p className="text-ink-200">Revíselo desde su posición antes de firmar. Si necesita una opinión formal, {brand.name} puede acompañarle.</p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link href="/analizar" className="rounded-full bg-brand-500 px-6 py-3 font-semibold text-white hover:bg-brand-600">Revisar un contrato</Link>
              {brand.contactEmail && <a href={`mailto:${brand.contactEmail}`} className="rounded-full border border-white/30 px-6 py-3 font-semibold text-white hover:border-white/70">Escríbanos</a>}
            </div>
          </div>
        </div>
      </section>

      <SiteFooter />
    </main>
  );
}
