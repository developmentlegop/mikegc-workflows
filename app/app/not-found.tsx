import Link from 'next/link';
import { AppShell } from './components/shell';

export default function NotFound() {
  return (
    <AppShell crumbs={<span>No encontrada</span>}>
      <div className="sec-head">
        <h1 className="t-display">Esta página no existe.</h1>
        <p className="t-lead">Puede que el enlace esté incompleto o que la página se haya movido.</p>
      </div>
      <div className="btn-group">
        <Link href="/revisiones" className="btn btn-primary">Revisar un contrato</Link>
        <Link href="/" className="btn btn-ghost">Ir al inicio</Link>
      </div>
    </AppShell>
  );
}
