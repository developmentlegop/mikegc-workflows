'use client';

import { AppShell } from '../components/shell';
import { PLAYBOOKS } from '../../lib/playbooks';
import { getDocType } from '../../lib/doc-types';

export default function Biblioteca() {
  return (
    <AppShell crumbs={<span aria-current="page">Biblioteca</span>}>
      <div className="sec-head">
        <h1 className="t-display">Playbooks.</h1>
        <p className="t-lead">Las reglas con las que HAUS revisa cada tipo de contrato, desde tu lado de la mesa. Estos son los playbooks iniciales de HAUS. Tu equipo los ajusta y publica versiones propias.</p>
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        {PLAYBOOKS.map(p => (
          <details key={p.id} className="card" style={{ padding: '14px 20px' }}>
            <summary style={{ cursor: 'pointer', display: 'flex', flexWrap: 'wrap', gap: 10, alignItems: 'center', minHeight: 40 }}>
              <span className="t-h3">{p.name}</span>
              <span className="tag s-publicado">Inicial de HAUS {p.version}</span>
              <span className="t-small">{getDocType(p.docType)?.label} · {p.rules.length} reglas</span>
            </summary>
            <div className="scroll-x" style={{ marginTop: 12 }}>
              <table className="tbl">
                <thead><tr><th>Regla</th><th>Preferido</th><th>Alternativa</th><th>Inaceptable</th></tr></thead>
                <tbody>
                  {p.rules.map(r => (
                    <tr key={r.key}>
                      <td style={{ fontWeight: 600, minWidth: 160 }}>{r.title}{r.requerida && <span className="t-small" style={{ display: 'block', fontWeight: 400 }}>Cláusula obligatoria</span>}{r.escala && <span className="t-small" style={{ display: 'block', fontWeight: 400 }}>Siempre va a un abogado</span>}</td>
                      <td>{r.preferido}</td><td>{r.alternativa}</td><td>{r.inaceptable}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </details>
        ))}
      </div>
    </AppShell>
  );
}
