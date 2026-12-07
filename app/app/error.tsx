'use client';

import Link from 'next/link';

/** Unexpected error inside a page: say so plainly and offer the two ways forward. */
export default function Error({ reset }: { error: Error; reset: () => void }) {
  return (
    <main id="contenido" className="content" style={{ margin: '10vh auto', maxWidth: 640 }}>
      <h1 className="t-h1">La página no cargó.</h1>
      <p className="t-body">Tuvo un problema al abrirse. Tus revisiones siguen guardadas en este navegador.</p>
      <div className="btn-group">
        <button type="button" onClick={reset} className="btn btn-primary">Intentar de nuevo</button>
        <Link href="/" className="btn btn-ghost">Volver al inicio</Link>
      </div>
    </main>
  );
}
