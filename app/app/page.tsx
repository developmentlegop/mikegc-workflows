'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { Upload } from 'lucide-react';
import { AppShell } from './components/shell';
import { useCompany } from './components/use-company';
import { REVIEWS_EVENT, ReviewRecord, listReviews, shortDate, waitingDecision } from '../lib/store';
import { RECOMMENDATION_CLASS, RECOMMENDATION_LABEL } from '../lib/review';
import { liveRecommendation } from '../lib/exports';

const WORDS = ['Ningún tema espera', 'Un tema espera', 'Dos temas esperan', 'Tres temas esperan', 'Cuatro temas esperan', 'Cinco temas esperan'];

export default function Inicio() {
  const company = useCompany();
  const [reviews, setReviews] = useState<ReviewRecord[]>([]);
  const [hello, setHello] = useState('Hola');
  const [today, setToday] = useState('');
  useEffect(() => {
    const sync = () => setReviews(listReviews());
    sync();
    window.addEventListener(REVIEWS_EVENT, sync);
    const h = new Date().getHours();
    setHello(h < 12 ? 'Buenos días' : h < 19 ? 'Buenas tardes' : 'Buenas noches');
    setToday(new Date().toLocaleDateString('es-GT', { weekday: 'long', day: 'numeric', month: 'long' }).replace(/^./, c => c.toUpperCase()));
    return () => window.removeEventListener(REVIEWS_EVENT, sync);
  }, []);

  const waiting = reviews.filter(r => waitingDecision(r) > 0);
  const first = company.reviewer.split(' ')[0];
  const dates = reviews.flatMap(r => [r.snapshot?.renewal ? { r, label: 'Renovación', v: r.snapshot.renewal.value } : null, r.snapshot?.term ? { r, label: 'Plazo', v: r.snapshot.term.value } : null].filter(Boolean) as { r: ReviewRecord; label: string; v: string }[]).slice(0, 5);
  const published = new Date(company.publishedAt + 'T12:00:00').toLocaleDateString('es-GT', { day: 'numeric', month: 'long' });

  return (
    <AppShell crumbs={<span>{today}</span>} actions={<Link href="/revisiones" className="btn btn-primary"><Upload className="i i-sm" aria-hidden /> Revisar un contrato</Link>}>
      <div className="sec-head">
        <h1 className="t-display">{hello}, {first}. {waiting.length ? `${WORDS[Math.min(waiting.length, 5)] || `${waiting.length} temas esperan`} tu decisión.` : 'Nada espera tu decisión.'}</h1>
        <p className="t-lead">Todo usa el contexto v{company.version} de {company.name}, publicado el {published}. <Link className="link" href="/mi-empresa">Ver qué sabe HAUS</Link></p>
      </div>

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 32, alignItems: 'flex-start' }}>
        <section style={{ flex: '999 1 520px', minWidth: 0, display: 'flex', flexDirection: 'column', gap: 12 }} aria-labelledby="esperando">
          <h2 id="esperando" className="t-h2">Esperando tu decisión</h2>
          {waiting.length ? (
            <ul className="card" style={{ listStyle: 'none', margin: 0, padding: 0 }}>
              {waiting.map((r, i) => {
                const rec = liveRecommendation(r);
                return (
                  <li key={r.id} style={{ display: 'flex', flexWrap: 'wrap', gap: 16, alignItems: 'center', padding: '18px 20px', borderTop: i ? '1px solid var(--line-soft)' : 0 }}>
                    <div style={{ flex: '1 1 320px', minWidth: 0, display: 'flex', flexDirection: 'column', gap: 6 }}>
                      <p style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}><span className={`tag ${RECOMMENDATION_CLASS[rec.recommendation]}`}>{RECOMMENDATION_LABEL[rec.recommendation]}</span><span className="t-small">Revisión {r.depth} lista</span></p>
                      <p className="t-h3">{r.title}</p>
                      <p className="t-body">{rec.reason} Quedan {waitingDecision(r)} por decidir.</p>
                      <p className="t-small">{shortDate(r.createdAt)} · {r.playbook ? `${r.playbook.name} ${r.playbook.version}` : 'Sin playbook'}</p>
                    </div>
                    <Link href={`/revisiones/${r.id}`} className="btn btn-dark">Abrir revisión</Link>
                  </li>
                );
              })}
            </ul>
          ) : (
            <div className="panel" style={{ padding: 24, display: 'flex', flexDirection: 'column', gap: 14, alignItems: 'flex-start' }}>
              <p className="t-body">Cuando revises un contrato, lo que tengas que decidir aparece aquí, ordenado por lo que más pesa.</p>
              <Link href="/revisiones" className="btn btn-primary">Revisar un contrato</Link>
            </div>
          )}
        </section>

        <aside style={{ flex: '1 1 280px', display: 'flex', flexDirection: 'column', gap: 12 }} aria-labelledby="fechas">
          <h2 id="fechas" className="t-h2">Fechas clave</h2>
          {dates.length ? (
            <ul style={{ listStyle: 'none', margin: 0, padding: 0 }}>
              {dates.map((d, i) => (
                <li key={i} style={{ padding: '12px 0', borderBottom: '1px solid var(--line-soft)' }}>
                  <p className="t-small" style={{ fontWeight: 600 }}>{d.label} · <Link href={`/revisiones/${d.r.id}`} style={{ color: 'inherit' }}>{d.r.title}</Link></p>
                  <p className="t-body" style={{ color: 'var(--ink)' }}>{d.v}</p>
                </li>
              ))}
            </ul>
          ) : <p className="t-small">Los plazos y renovaciones de lo que revises aparecen aquí.</p>}
        </aside>
      </div>
    </AppShell>
  );
}
