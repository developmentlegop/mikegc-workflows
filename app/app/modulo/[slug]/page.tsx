import Link from 'next/link';
import { notFound } from 'next/navigation';
import { AppShell } from '../../components/shell';
import { moduleBySlug } from '../../../lib/modules';

export default function Modulo({ params }: { params: { slug: string } }) {
  const m = moduleBySlug(params.slug);
  if (!m) notFound();
  return (
    <AppShell crumbs={<span aria-current="page">{m.label}</span>}>
      <div className="sec-head">
        <h1 className="t-display">{m.label}.</h1>
        <p className="t-lead">{m.what}</p>
      </div>
      <div className="panel" style={{ padding: 24, display: 'flex', flexDirection: 'column', gap: 14, alignItems: 'flex-start' }}>
        <p className="t-body">Este módulo todavía no está en la demo. Lo que sí funciona hoy es la revisión de contratos de punta a punta.</p>
        <Link href="/revisiones" className="btn btn-primary">Revisar un contrato</Link>
      </div>
    </AppShell>
  );
}
