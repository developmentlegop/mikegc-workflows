'use client';

import Link from 'next/link';
import { useState } from 'react';
import { HausMark } from '../components/shell';
import { PLANS, PRICING_IS_PLACEHOLDER, PRICING_NOTE, TRIAL_DAYS, priceText } from '../../lib/pricing';

export default function Planes() {
  const [pick, setPick] = useState(PLANS[0].id);
  return (
    <div className="theme-haus" style={{ minHeight: '100vh', background: 'var(--surface)', color: 'var(--ink)' }}>
      <header className="wiz-top" style={{ justifyContent: 'space-between' }}>
        <HausMark light={false} />
        <Link href="/" className="link" style={{ fontSize: 14 }}>Volver a la demo</Link>
      </header>
      <main id="contenido" style={{ maxWidth: 920, margin: '0 auto', padding: '40px 20px 64px', display: 'flex', flexDirection: 'column', gap: 28 }}>
        <div className="sec-head">
          <h1 className="t-display">Un precio por departamento legal.</h1>
          <p className="t-lead">{TRIAL_DAYS} días de prueba con todos los módulos. Cada plan cubre un departamento de 1 a 5 personas.</p>
        </div>
        {PRICING_IS_PLACEHOLDER && <p className="notice" role="note" style={{ background: 'var(--warn-bg)', color: 'var(--warn-ink)' }}><strong>Precios de referencia.</strong> {PRICING_NOTE.replace('Precios de referencia. ', '')}</p>}

        <fieldset className="reset" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <legend className="t-h2" style={{ marginBottom: 12 }}>Elige cómo usar el modelo</legend>
          <div className="grid3">
            {PLANS.map(p => (
              <label key={p.id} className={`opt${pick === p.id ? ' on' : ''}`} style={{ flexDirection: 'column', gap: 10, padding: 20 }}>
                <span style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
                  <input type="radio" name="plan" checked={pick === p.id} onChange={() => setPick(p.id)} />
                  <span className="opt-t" style={{ fontSize: 17 }}>{p.name}</span>
                </span>
                <span style={{ fontSize: 34, fontWeight: 600, letterSpacing: '-0.02em', lineHeight: 1 }}>{priceText(p)}{p.monthly !== null && <span className="t-small" style={{ fontWeight: 500 }}> al mes</span>}</span>
                <span className="t-small" style={{ color: 'var(--ink-2)' }}>{p.users}</span>
                <span className="t-body">{p.model}. {p.detail}</span>
                <span className="t-small">{p.trial}</span>
              </label>
            ))}
          </div>
        </fieldset>

        <div className="card" style={{ padding: 22, display: 'flex', flexWrap: 'wrap', gap: 16, alignItems: 'center' }}>
          <div style={{ flex: '1 1 320px' }}>
            <p className="t-label">La creación de cuentas todavía no está abierta en esta demo.</p>
            <p className="t-small">Mientras tanto puedes probar la revisión de contratos con la empresa de ejemplo.</p>
          </div>
          <Link href="/revisiones" className="btn btn-primary">Probar la revisión</Link>
        </div>
        <p className="t-small">Precios en dólares, por departamento y por mes. HAUS es una herramienta tecnológica y no sustituye la asesoría de un abogado.</p>
      </main>
    </div>
  );
}
