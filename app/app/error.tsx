'use client';

import Link from 'next/link';

/** Unexpected error inside a page: say so plainly and offer the two ways forward. */
export default function Error({ reset }: { error: Error; reset: () => void }) {
  return (
    <main id="contenido" className="container-page flex min-h-[70vh] flex-col items-start justify-center gap-6 py-20">
      <span className="pill pill-risk">No se completó</span>
      <h1 className="h1-page max-w-[16ch]">Algo se movió de su lugar.</h1>
      <p className="lead">La página tuvo un problema al cargarse. Tus documentos no se guardan, así que no se perdió nada; inténtalo de nuevo.</p>
      <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
        <button onClick={reset} className="btn rounded-full">Intentar de nuevo</button>
        <Link href="/" className="text-link">Volver al inicio</Link>
      </div>
    </main>
  );
}
