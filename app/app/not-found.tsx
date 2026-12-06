import Link from 'next/link';
import { SiteFooter, SiteHeader } from './components/site-chrome';
import { House } from './components/house';

/** 404: a house where the room you asked for has no light. */
export default function NotFound() {
  return (
    <>
      <SiteHeader />
      <main id="contenido" className="wrap grid items-center gap-12 pb-20 pt-8 sm:pt-14 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <div className="flex flex-col items-start gap-6">
          <p className="t-ref text-mute">404</p>
          <h1 className="t-hero max-w-[14ch] text-cream">Este cuarto no existe<span className="text-glow">.</span></h1>
          <p className="t-body max-w-[48ch] text-cream-soft">La dirección que abriste no lleva a ninguna parte de la casa. Puede que el enlace esté incompleto o que la página se haya movido.</p>
          <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
            <Link href="/" className="btn">Revisar un contrato</Link>
            <Link href="/perfil" className="text-link">Mi perfil</Link>
          </div>
        </div>
        <House label="Casa sin luz" decorative size="md" className="mx-auto w-full max-w-[520px]"
          rooms={[
            { id: 'a', name: '', sub: '', lamp: 'off' }, { id: 'b', name: '', sub: '', lamp: 'off' }, { id: 'c', name: '', sub: '', lamp: 'off' },
            { id: 'd', name: '', sub: '', lamp: 'off' }, { id: 'e', name: '¿?', sub: 'sin dirección', lamp: 'done' }, { id: 'f', name: '', sub: '', lamp: 'off' },
          ]} ground={[undefined, undefined]} />
      </main>
      <SiteFooter />
    </>
  );
}
