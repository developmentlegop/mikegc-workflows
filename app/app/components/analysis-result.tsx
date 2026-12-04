'use client';

import { Children, ReactNode, isValidElement, useEffect, useRef, useState } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { Check, Copy, Download, Printer } from 'lucide-react';
import { Button } from './ui';

const LEVEL: Record<string, string> = {
  alto: 'bg-red-50 text-red-700 ring-red-200',
  alta: 'bg-red-50 text-red-700 ring-red-200',
  'crítico': 'bg-red-50 text-red-700 ring-red-200',
  medio: 'bg-amber-50 text-amber-800 ring-amber-200',
  media: 'bg-amber-50 text-amber-800 ring-amber-200',
  bajo: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
  baja: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
};

function textOf(children: ReactNode): string {
  return Children.toArray(children).map(c => (typeof c === 'string' ? c : isValidElement(c) ? textOf((c.props as any).children) : '')).join('');
}

export interface ReportMeta {
  documentName: string;
  workflowName: string;
  seat: string;
  style: string[];
  preparedFor?: string;
  brandName: string;
  seconds?: number;
}

export function AnalysisReport({ result, meta }: { result: string; meta: ReportMeta }) {
  const [copied, setCopied] = useState(false);
  const bodyRef = useRef<HTMLDivElement>(null);
  // Label every cell with its column header so tables can stack as cards on narrow screens.
  useEffect(() => {
    bodyRef.current?.querySelectorAll('table').forEach(table => {
      const heads = Array.from(table.querySelectorAll('thead th')).map(th => th.textContent?.trim() || '');
      table.querySelectorAll('tbody tr').forEach(tr => tr.querySelectorAll('td').forEach((td, i) => td.setAttribute('data-label', heads[i] || '')));
    });
  }, [result]);
  const header = `# ${meta.workflowName}: ${meta.documentName}\n\n- Leído como: ${meta.seat}\n- Preparado por: ${meta.brandName}${meta.preparedFor ? ` para ${meta.preparedFor}` : ''}\n- Fecha: ${new Date().toLocaleDateString('es-GT')}\n\n`;
  const full = header + result + '\n\n---\nRevisión preliminar. No sustituye la opinión de un abogado sobre su caso.\n';

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(full);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = full; document.body.appendChild(ta); ta.select(); document.execCommand('copy'); ta.remove();
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const download = () => {
    const blob = new Blob([full], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    const slug = meta.documentName.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
    a.href = url;
    a.download = `revision-${slug || 'documento'}-${new Date().toISOString().slice(0, 10)}.md`;
    document.body.appendChild(a); a.click(); a.remove();
    URL.revokeObjectURL(url);
  };

  return (
    <article className="rounded-2xl border border-ink-100 bg-white">
      <header className="border-b border-ink-100 p-5 sm:p-7">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="min-w-0">
            <p className="eyebrow">{meta.workflowName}</p>
            <h1 className="mt-1 text-xl sm:text-2xl font-semibold text-ink-900 break-words">{meta.documentName}</h1>
            <dl className="mt-3 flex flex-wrap gap-x-5 gap-y-1.5 text-sm">
              <div className="flex gap-1.5"><dt className="shrink-0 whitespace-nowrap text-ink-500">Leído como</dt><dd className="font-medium text-ink-900">{meta.seat}</dd></div>
              {meta.preparedFor && <div className="flex gap-1.5"><dt className="shrink-0 whitespace-nowrap text-ink-500">Para</dt><dd className="font-medium text-ink-900">{meta.preparedFor}</dd></div>}
              <div className="flex gap-1.5"><dt className="shrink-0 whitespace-nowrap text-ink-500">Estilo</dt><dd className="text-ink-900">{meta.style.join(' · ')}</dd></div>
            </dl>
          </div>
          <div className="no-print flex shrink-0 flex-wrap gap-2">
            <Button variant="outline" size="sm" onClick={copy} aria-live="polite">
              {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}{copied ? 'Copiado' : 'Copiar'}
            </Button>
            <Button variant="outline" size="sm" onClick={download}><Download className="h-4 w-4" />Descargar</Button>
            <Button variant="outline" size="sm" onClick={() => window.print()}><Printer className="h-4 w-4" />Imprimir</Button>
          </div>
        </div>
      </header>
      <div ref={bodyRef} className="report prose prose-sm sm:prose-base max-w-none p-5 sm:p-7
        prose-headings:text-ink-900 prose-headings:font-semibold prose-h2:text-lg prose-h2:mt-8 prose-h2:mb-3 prose-h2:pb-2 prose-h2:border-b prose-h2:border-ink-100
        prose-h3:text-base prose-p:text-ink-700 prose-li:text-ink-700 prose-strong:text-ink-900 prose-a:text-brand-600">
        <ReactMarkdown
          remarkPlugins={[remarkGfm]}
          components={{
            table: ({ children }) => <div className="report-table not-prose my-4 overflow-x-auto rounded-xl border border-ink-100"><table className="min-w-full">{children}</table></div>,
            strong: ({ children }) => {
              const cls = LEVEL[textOf(children).trim().toLowerCase()];
              return cls
                ? <span className={`inline-block whitespace-nowrap rounded-full px-2 py-0.5 text-xs font-semibold ring-1 ${cls}`}>{children}</span>
                : <strong>{children}</strong>;
            },
          }}
        >
          {result}
        </ReactMarkdown>
      </div>
      <footer className="border-t border-ink-100 px-5 py-4 sm:px-7 text-xs text-ink-500">
        Revisión preliminar preparada por {meta.brandName}. No sustituye la opinión de un abogado sobre su caso.
        {meta.seconds ? <span className="no-print"> · Listo en {meta.seconds} s</span> : null}
      </footer>
    </article>
  );
}

const STAGES = ['Leyendo el documento', 'Ubicando las cláusulas clave', 'Evaluando desde su posición', 'Redactando las recomendaciones'];

export function AnalysisLoading({ seat, onCancel }: { seat: string; onCancel: () => void }) {
  const [stage, setStage] = useState(0);
  const [seconds, setSeconds] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setSeconds(s => s + 1), 1000);
    return () => clearInterval(t);
  }, []);
  useEffect(() => {
    setStage(seconds < 2 ? 0 : seconds < 5 ? 1 : seconds < 9 ? 2 : 3);
  }, [seconds]);
  return (
    <div className="rounded-2xl border border-ink-100 bg-white p-6 sm:p-10" role="status" aria-live="polite">
      <p className="eyebrow">Revisando</p>
      <h2 className="mt-1 text-xl font-semibold text-ink-900">Leyendo el documento como {seat}</h2>
      <p className="mt-1 text-sm text-ink-500">Suele tomar entre 5 y 30 segundos.</p>
      <ol className="mt-6 space-y-3">
        {STAGES.map((s, i) => (
          <li key={s} className="flex items-center gap-3 text-sm">
            <span className={`flex h-6 w-6 items-center justify-center rounded-full text-xs font-semibold ${i < stage ? 'bg-brand-500 text-white' : i === stage ? 'border-2 border-brand-500 text-brand-600' : 'border border-ink-200 text-ink-400'}`}>
              {i < stage ? <Check className="h-3.5 w-3.5" /> : i + 1}
            </span>
            <span className={i <= stage ? 'text-ink-900' : 'text-ink-400'}>{s}</span>
            {i === stage && <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-brand-500" />}
          </li>
        ))}
      </ol>
      <div className="mt-8 flex items-center justify-between text-sm">
        <span className="text-ink-500 tabular-nums">{seconds} s</span>
        <button onClick={onCancel} className="font-medium text-ink-700 underline underline-offset-4 hover:text-ink-900">Cancelar</button>
      </div>
    </div>
  );
}
