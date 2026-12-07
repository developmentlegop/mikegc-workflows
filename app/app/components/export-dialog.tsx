'use client';

import { useEffect, useRef, useState } from 'react';
import { Download, X } from 'lucide-react';
import { useBrand } from './brand';
import { useCompany } from './use-company';
import { download } from '../../lib/docx';
import { applied, counterpartyEmail, memoDocx, memoHtml } from '../../lib/exports';
import { redlineDocx } from '../../lib/exports';
import type { ReviewRecord } from '../../lib/store';

const slug = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-zA-Z0-9]+/g, '_').replace(/^_|_$/g, '').slice(0, 60);

export function ExportDialog({ rec, onClose }: { rec: ReviewRecord; onClose: () => void }) {
  const { brand } = useBrand();
  const company = useCompany();
  const [word, setWord] = useState(true);
  const [memo, setMemo] = useState(true);
  const [memoFormat, setMemoFormat] = useState<'pdf' | 'word'>('pdf');
  const [mail, setMail] = useState(() => rec.findings.some(applied));
  const [mailText, setMailText] = useState(() => counterpartyEmail(rec, company.reviewer, company.name));
  const [copied, setCopied] = useState(false);
  const [done, setDone] = useState('');
  const box = useRef<HTMLDivElement>(null);
  const changes = rec.findings.filter(applied).length;
  const comments = rec.findings.filter(f => applied(f) && f.note_counterparty_es).length;
  const cp = rec.counterparty || 'la otra parte';

  useEffect(() => {
    const prev = document.activeElement as HTMLElement | null;
    box.current?.querySelector<HTMLElement>('button, input')?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'Tab' && box.current) {
        const els = Array.from(box.current.querySelectorAll<HTMLElement>('button:not([disabled]), input, textarea, a[href]'));
        const first = els[0], last = els[els.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    };
    document.addEventListener('keydown', onKey);
    return () => { document.removeEventListener('keydown', onKey); prev?.focus(); };
  }, [onClose]);

  function run() {
    const base = slug(rec.title) || 'revision';
    const out: string[] = [];
    if (word) { const { blob } = redlineDocx(rec, company.reviewer); download(blob, `${base}_con_cambios.docx`); out.push('Word con cambios'); }
    if (memo) {
      if (memoFormat === 'word') { download(memoDocx(rec, company.name, company.reviewer), `${base}_memo.docx`); }
      else {
        const css = getComputedStyle(document.documentElement);
        const w = window.open('', '_blank');
        if (w) { w.document.write(memoHtml(rec, company.name, company.reviewer, { brand: css.getPropertyValue('--brand').trim() || '#0F5E4C', strong: css.getPropertyValue('--brand-strong').trim() })); w.document.close(); }
      }
      out.push(memoFormat === 'pdf' ? 'memo listo para guardar como PDF' : 'memo en Word');
    }
    if (mail) {
      window.location.href = `mailto:?subject=${encodeURIComponent(`Comentarios al contrato: ${rec.title}`)}&body=${encodeURIComponent(mailText)}`;
      out.push('borrador de correo');
    }
    setDone(out.length ? `Listo: ${out.join(', ')}.` : 'No elegiste nada para exportar.');
  }

  return (
    <div className="dialog-back" onMouseDown={e => { if (e.target === e.currentTarget) onClose(); }}>
      <div ref={box} className="dialog" role="dialog" aria-modal="true" aria-labelledby="exp-title">
        <div style={{ display: 'flex', alignItems: 'center', padding: '18px 22px', borderBottom: '1px solid var(--line-soft)' }}>
          <h2 id="exp-title" className="t-h3" style={{ fontSize: 19 }}>Exportar la revisión</h2>
          <button type="button" className="btn btn-ghost" style={{ marginLeft: 'auto', textDecoration: 'none' }} aria-label="Cerrar" onClick={onClose}><X className="i" aria-hidden /></button>
        </div>

        <div style={{ padding: '6px 22px' }}>
          <div style={{ padding: '12px 0', borderBottom: '1px solid var(--line-soft)' }}>
            <label className="check" style={{ padding: 0, minHeight: 32 }}><input type="checkbox" checked={word} onChange={e => setWord(e.target.checked)} /><span className="t-label" style={{ flex: 1 }}>Word con cambios marcados</span><span className="t-small">.docx</span></label>
            <p className="t-small" style={{ paddingLeft: 28 }}>{changes ? `${changes} ${changes === 1 ? 'cambio' : 'cambios'} como control de cambios. Autora: ${company.reviewer}.` : 'Todavía no aplicaste cambios. Sale el contrato limpio.'}{comments ? ` Las notas para ${cp} van en el correo.` : ''}</p>
          </div>

          <div style={{ padding: '12px 0', borderBottom: '1px solid var(--line-soft)' }}>
            <label className="check" style={{ padding: 0, minHeight: 32 }}><input type="checkbox" checked={memo} onChange={e => setMemo(e.target.checked)} /><span className="t-label">Memo de hallazgos</span></label>
            <div style={{ paddingLeft: 28, display: 'flex', flexDirection: 'column', gap: 8 }}>
              <div className="seg" role="radiogroup" aria-label="Formato del memo" style={{ alignSelf: 'flex-start' }}>
                {(['pdf', 'word'] as const).map(f => (
                  <label key={f} className={memoFormat === f ? 'on' : ''}><input type="radio" className="sr" name="formato" checked={memoFormat === f} onChange={() => setMemoFormat(f)} />{f === 'pdf' ? 'PDF' : 'Word'}</label>
                ))}
              </div>
              <p className="t-small">En español, con el nombre de {brand.name}. El PDF se abre listo para imprimir o guardar.</p>
            </div>
          </div>

          <div style={{ padding: '12px 0', borderBottom: '1px solid var(--line-soft)' }}>
            <label className="check" style={{ padding: 0, minHeight: 32 }}><input type="checkbox" checked={mail} onChange={e => setMail(e.target.checked)} /><span className="t-label">Correo para {cp}</span></label>
            <div style={{ paddingLeft: 28, display: 'flex', flexDirection: 'column', gap: 8 }}>
              <textarea className="textarea" aria-label={`Texto del correo para ${cp}`} rows={6} value={mailText} onChange={e => setMailText(e.target.value)} style={{ fontSize: 14 }} />
              <div className="btn-group">
                <button type="button" className="btn btn-secondary btn-sm" onClick={async () => { try { await navigator.clipboard.writeText(mailText); setCopied(true); setTimeout(() => setCopied(false), 2000); } catch { /* clipboard blocked */ } }}>{copied ? 'Copiado' : 'Copiar el texto'}</button>
              </div>
              <p className="t-small">Se abre como borrador en tu correo. Nada sale sin que lo envíes tú.</p>
            </div>
          </div>

          <div style={{ padding: '12px 0' }}>
            <label className="check" style={{ padding: 0, minHeight: 32, cursor: 'default' }}><input type="checkbox" disabled checked={false} readOnly /><span className="t-label" style={{ color: 'var(--muted)' }}>Pedir aprobación</span><span className="tag s-neutral" style={{ marginLeft: 'auto' }}>Pronto</span></label>
            <p className="t-small" style={{ paddingLeft: 28 }}>La matriz de aprobaciones llega con las cuentas de equipo. Esta demo no tiene a quién enviarla.</p>
          </div>
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, alignItems: 'center', justifyContent: 'flex-end', padding: '14px 22px', background: 'var(--surface-2)', borderRadius: '0 0 22px 22px' }}>
          {done && <p className="t-small" role="status" style={{ marginRight: 'auto', color: 'var(--ink)' }}>{done}</p>}
          <button type="button" className="btn btn-ghost" onClick={onClose}>{done ? 'Cerrar' : 'Cancelar'}</button>
          <button type="button" className="btn btn-primary" onClick={run} disabled={!word && !memo && !mail}><Download className="i i-sm" aria-hidden /> Exportar</button>
        </div>
      </div>
    </div>
  );
}
