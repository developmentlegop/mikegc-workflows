'use client';

import Link from 'next/link';

/** Unexpected error inside a page: say so plainly and offer the two ways forward. */
export default function Error({ reset }: { error: Error; reset: () => void }) {
  return (
    <main id="contenido" className="wrap flex min-h-[70vh] flex-col items-start justify-center gap-6 py-20">
      <p className="t-ref flex items-center gap-2 text-cream-soft"><span className="lamp-dot high" aria-hidden="true" />No se completó</p>
      <h1 className="t-hero max-w-[16ch] text-cream">Se fue la luz<span className="text-glow">.</span></h1>
      <p className="t-body max-w-[52ch] text-cream-soft">La página tuvo un problema al cargarse. Tus documentos no se guardan, así que no se perdió nada; inténtalo de nuevo.</p>
      <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
        <button onClick={reset} className="btn">Intentar de nuevo</button>
        <Link href="/" className="text-link">Volver al inicio</Link>
      </div>
    </main>
  );
}
