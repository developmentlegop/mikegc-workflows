'use client';

import { forwardRef, useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { Casa, markSentence } from '../../lib/casa';
import { Decision } from '../../lib/report';
import { roomLabel } from '../../lib/rooms';

export interface ExpedienteMeta {
  documentName: string;
  workflowName: string;
  docTypeId: string;
  docTypeLabel: string;
  seat: string;
  preparedFor?: string;
  brandName: string;
  verdict?: string;
  date: string;
}

const STAMP: Record<Decision, string> = { Aceptar: 'Aceptada', Negociar: 'A negociar', 'No firmar así': 'No firmar así' };

/**
 * The expediente: the review as a lawyer's file. Typed headers, the contract's words struck through in red
 * where a change is proposed, the proposed wording underlined, a note in the margin and a stamp per decision.
 * The same markup is printed and saved as Word.
 */
export const Expediente = forwardRef<HTMLDivElement, { casa: Casa; decisions: Record<string, Decision | undefined>; meta: ExpedienteMeta }>(
  function Expediente({ casa, decisions, meta }, ref) {
    const done = casa.items.filter(x => decisions[x.key]).length;
    return (
      <div ref={ref} className="exp" style={{ padding: '0' }}>
        <table style={{ width: '100%', borderBottom: '1.5pt solid #231915' }}>
          <tbody>
            <tr>
              <td style={{ border: 0, padding: '0 0 8pt' }}>
                <p className="typed" style={{ margin: 0, letterSpacing: '1pt', textTransform: 'uppercase' }}>{meta.brandName} · Expediente de revisión</p>
                <h1>{meta.documentName}</h1>
              </td>
              <td style={{ border: 0, padding: '0 0 8pt', textAlign: 'right', verticalAlign: 'top' }} className="typed">{meta.date}</td>
            </tr>
          </tbody>
        </table>
        <table className="typed" style={{ marginTop: '8pt' }}>
          <tbody>
            {[
              ['Documento', `${meta.docTypeLabel}`],
              ['Revisión', meta.workflowName],
              ['Leído como', meta.seat],
              ...(meta.preparedFor ? [['Preparado para', meta.preparedFor]] : []),
              ...(meta.verdict ? [['Propuesta general', meta.verdict]] : []),
              ...(casa.items.length ? [['Decisiones', `${done} de ${casa.items.length} tomadas`]] : []),
            ].map(([k, v]) => (
              <tr key={k}><td style={{ width: '28%', color: '#6B5E52' }}>{k}</td><td>{v}</td></tr>
            ))}
          </tbody>
        </table>

        {casa.position && (
          <>
            <h2>{casa.position.title}</h2>
            <div className="exp-md"><ReactMarkdown remarkPlugins={[remarkGfm]}>{casa.position.body}</ReactMarkdown></div>
          </>
        )}

        {casa.items.length > 0 && (
          <>
            <h2>Puntos del contrato</h2>
            <table>
              <thead>
                <tr>
                  <th style={{ width: '46%' }}>Texto del contrato</th>
                  <th style={{ width: '34%' }}>Nota al margen</th>
                  <th style={{ width: '20%' }}>Decisión</th>
                </tr>
              </thead>
              <tbody>
                {casa.items.map(x => {
                  const d = decisions[x.key];
                  const strike = d ? d !== 'Aceptar' : x.f.proposal !== 'Aceptar';
                  const m = x.passage ? markSentence(x.passage, x.f.finding) : null;
                  return (
                    <tr key={x.key} className="clause-row">
                      <td>
                        <p className="typed" style={{ margin: '0 0 3pt', fontWeight: 700 }}>
                          {x.n}. {/^\d/.test(x.ref) ? `Cláusula ${x.ref}` : x.ref}{x.title ? ` · ${x.title}` : ''} <span style={{ fontWeight: 400, color: '#6B5E52' }}>({roomLabel(meta.docTypeId, x.room).name})</span>
                        </p>
                        {m ? (
                          <p style={{ margin: 0 }}>
                            {m.before}
                            {strike ? <del style={{ color: '#C93D17', textDecoration: 'line-through' }}>{m.mark}</del> : <span style={{ background: '#F3E6CC' }}>{m.mark}</span>}
                            {m.after}
                          </p>
                        ) : <p style={{ margin: 0, color: '#6B5E52', fontStyle: 'italic' }}>El documento no trae esta cláusula como texto separado.</p>}
                        {x.wording && !strike && <p style={{ margin: '5pt 0 0', color: '#6B5E52', fontSize: '9pt' }}><span className="typed">Redacción sugerida (no aplicada): </span>{x.wording}</p>}
                        {x.wording && strike && (
                          <p style={{ margin: '5pt 0 0' }}>
                            <span className="typed" style={{ color: '#C93D17' }}>Redacción propuesta: </span>
                            <ins style={{ color: '#C93D17', textDecoration: 'underline' }}>{x.wording}</ins>
                          </p>
                        )}
                      </td>
                      <td style={{ fontSize: '9.5pt' }}>
                        <p style={{ margin: 0 }}><b>Riesgo {x.f.level ? x.f.level.toLowerCase() : 'sin nivel'}.</b> {x.f.finding}</p>
                        {x.f.rule && <p style={{ margin: '4pt 0 0' }}><i>Regla.</i> {x.f.rule}</p>}
                        {x.f.affects && <p style={{ margin: '4pt 0 0' }}><i>Afecta a.</i> {x.f.affects}</p>}
                        {x.f.proposal && <p style={{ margin: '4pt 0 0', color: '#6B5E52' }}>Propuesta de {meta.brandName}: {x.f.proposal}</p>}
                      </td>
                      <td>
                        {d ? <span className={`stamp ${d === 'Aceptar' ? 'ok' : ''}`} style={d === 'Aceptar' ? { borderColor: '#2F7A55', color: '#2F7A55' } : undefined}>{STAMP[d]}</span> : <span className="stamp pending">Pendiente</span>}
                        <p className="typed" style={{ margin: '12pt 0 0', color: '#6B5E52' }}>Iniciales ______</p>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </>
        )}

        {[casa.favor, casa.checklist, ...casa.rest].filter(Boolean).map(s => (
          <div key={s!.title}>
            <h2>{s!.title}</h2>
            <div className="exp-md"><ReactMarkdown remarkPlugins={[remarkGfm]}>{s!.findings ? [s!.before, s!.after].filter(Boolean).join('\n\n') : s!.body}</ReactMarkdown></div>
          </div>
        ))}

        <table style={{ marginTop: '22pt' }}>
          <tbody>
            <tr>
              <td style={{ border: 0, paddingTop: '18pt' }} className="typed">Revisado por ______________________</td>
              <td style={{ border: 0, paddingTop: '18pt' }} className="typed">Fecha ______________</td>
            </tr>
          </tbody>
        </table>
        <p style={{ marginTop: '14pt', fontSize: '8.5pt', color: '#6B5E52' }}>
          {meta.brandName} prepara el primer análisis; la decisión final es de tu abogado. Incluye MikeGC Workflows (Apache 2.0).
        </p>
      </div>
    );
  });

/** Mounts the expediente straight under <body> so the print stylesheet can show only it. */
export function PrintPortal({ children }: { children: React.ReactNode }) {
  const [el, setEl] = useState<HTMLElement | null>(null);
  useEffect(() => {
    const d = document.createElement('div');
    d.id = 'expediente-root';
    d.className = 'expediente';
    document.body.appendChild(d);
    setEl(d);
    return () => { d.remove(); };
  }, []);
  return el ? createPortal(children, el) : null;
}

/** The stylesheet that travels inside the Word file. */
export const EXP_WORD_CSS = `body{font-family:Georgia,'Times New Roman',serif;font-size:10.5pt;color:#231915;line-height:1.45}
.typed{font-family:'Courier New',Courier,monospace;font-size:9.5pt}
h1{font-size:20pt;font-style:italic;font-weight:normal;margin:0 0 4pt}
h2{font-size:13pt;margin:16pt 0 6pt;border-top:1.5pt solid #231915;padding-top:5pt}
table{border-collapse:collapse;width:100%}td,th{vertical-align:top;padding:6pt 7pt;border-bottom:.5pt solid #D8CDB9;text-align:left}
th{font-family:'Courier New',monospace;font-size:8.5pt;text-transform:uppercase;letter-spacing:1pt;color:#6B5E52}
del{color:#C93D17;text-decoration:line-through}ins{color:#C93D17;text-decoration:underline;font-style:italic}
.stamp{border:2pt solid #C93D17;color:#C93D17;font-family:'Courier New',monospace;font-weight:bold;letter-spacing:1.5pt;text-transform:uppercase;padding:3pt 8pt}
.stamp.pending{border:1pt dashed #8A7F74;color:#8A7F74}`;
