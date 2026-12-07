import Link from 'next/link';
import { SiteFooter, SiteHeader } from './components/site-chrome';

/** 404: a house with one empty room. */
export default function NotFound() {
  return (
    <>
      <SiteHeader />
      <main id="contenido" className="container-page grid items-center gap-12 pb-28 pt-10 lg:grid-cols-2">
        <div className="flex flex-col items-start gap-6">
          <p className="clause text-muted">404</p>
          <h1 className="h1-page max-w-[14ch]">Este cuarto no existe en la casa.</h1>
          <p className="lead">La dirección que abriste no lleva a ninguna página. Puede que el enlace esté incompleto o que la página se haya movido.</p>
          <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
            <Link href="/analizar" className="btn rounded-full">Revisar un contrato</Link>
            <Link href="/" className="text-link">Volver al inicio</Link>
          </div>
        </div>
        <svg viewBox="0 0 604 462" className="h-auto w-full max-w-[560px] justify-self-center" aria-hidden="true">
          <path d="M302 0 L604 150 H534 L302 38 L70 150 H0 Z" fill="rgb(var(--brand-500))" />
          <rect x="0" y="150" width="604" height="312" fill="rgb(var(--ink-900))" />
          {[0, 1, 2, 3, 4, 5].map(i => {
            const x = 4 + (i % 3) * 200, y = i < 3 ? 154 : 308;
            return <rect key={i} x={x} y={y} width="196" height="150" fill={i === 4 ? 'transparent' : '#EDE7DA'} stroke={i === 4 ? '#EDE7DA' : 'none'} strokeDasharray="8 8" strokeWidth="2" />;
          })}
          <text x="236" y="392" fill="#EDE7DA" style={{ font: '600 16px var(--font-haus), Helvetica Neue, Arial, sans-serif' }}>¿?</text>
        </svg>
      </main>
      <SiteFooter />
    </>
  );
}
