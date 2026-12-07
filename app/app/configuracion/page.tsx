'use client';

import { useEffect, useState } from 'react';
import { AppShell } from '../components/shell';
import { useBrand } from '../components/brand';
import { Brand } from '../../lib/brand';

export default function Configuracion() {
  const { brand, tenant, hasOverride, setOverride } = useBrand();
  const [b, setB] = useState<Brand>(brand);
  const [msg, setMsg] = useState('');
  useEffect(() => setB(brand), [brand]);

  function onLogo(file: File | undefined) {
    if (!file) return;
    if (file.size > 300_000) { setMsg('El logo debe pesar menos de 300 KB.'); return; }
    const r = new FileReader();
    r.onload = () => setB(prev => ({ ...prev, logoUrl: String(r.result) }));
    r.readAsDataURL(file);
  }

  return (
    <AppShell crumbs={<span aria-current="page">Configuración</span>}>
      <div className="sec-head">
        <h1 className="t-display">Configuración.</h1>
        <p className="t-lead">La app toma los colores de cada empresa. Solo el logo de HAUS conserva los suyos.</p>
      </div>
      {msg && <p className="notice" role="status">{msg}</p>}

      <section className="card" style={{ padding: 24, display: 'flex', flexDirection: 'column', gap: 18 }} aria-labelledby="marca">
        <h2 id="marca" className="t-h2">Marca del espacio de trabajo</h2>
        <div className="grid2">
          <div className="field">
            <label className="t-label" htmlFor="bname">Nombre</label>
            <input id="bname" className="input" value={b.name} onChange={e => setB({ ...b, name: e.target.value })} />
          </div>
          <div className="field">
            <label className="t-label" htmlFor="blogo">Logo</label>
            <input id="blogo" type="file" accept="image/png,image/svg+xml,image/jpeg" className="input" style={{ paddingTop: 9 }} onChange={e => onLogo(e.target.files?.[0])} />
            <p className="help">Cuadrado, en PNG o SVG. Se guarda en este navegador.</p>
          </div>
          {([['primary', 'Color principal', 'Botones, foco y selección'], ['dark', 'Color oscuro', 'Barra lateral y texto']] as const).map(([k, label, hint]) => (
            <div key={k} className="field">
              <label className="t-label" htmlFor={k}>{label}</label>
              <span style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
                <input id={k} type="color" value={b[k]} onChange={e => setB({ ...b, [k]: e.target.value })} style={{ width: 52, height: 44, border: '1px solid var(--line)', borderRadius: 12, background: 'var(--card)' }} />
                <span className="mono">{b[k].toUpperCase()}</span>
              </span>
              <p className="help">{hint}</p>
            </div>
          ))}
        </div>
        <p className="t-small">Los colores de significado no cambian con la marca: <span className="tag o-aceptar">Aceptar</span> <span className="tag o-negociar">Negociar</span> <span className="tag o-falta">Falta</span> <span className="tag o-rechazar">Rechazar</span></p>
        <div className="btn-group">
          <button type="button" className="btn btn-primary" onClick={() => { setOverride(b); setMsg('Guardamos la marca en este navegador.'); }}>Guardar marca</button>
          {hasOverride && <button type="button" className="btn btn-secondary" onClick={() => { setOverride(null); setB(tenant); setMsg('Volviste a la marca original.'); }}>Volver a la original</button>}
        </div>
      </section>

      <section className="card" style={{ padding: 24, display: 'flex', flexDirection: 'column', gap: 10 }} aria-labelledby="modelos">
        <h2 id="modelos" className="t-h2">Modelos y llaves</h2>
        <dl className="dl">
          <dt>Preset</dt><dd>Equilibrado, para revisiones de contratos</dd>
          <dt>Llave</dt><dd>La de HAUS, incluida en el plan Todo incluido</dd>
        </dl>
        <p className="t-small">Conectar tu propia llave (plan Trae tu llave) llega con las cuentas de equipo. Esta demo no guarda llaves.</p>
      </section>
    </AppShell>
  );
}
