'use client';

import { useCallback, useState } from 'react';
import { Working } from './ui';

/** The document glyph: a cream sheet with dark lines and one lit line. */
export function DocGlyph({ className = 'h-12 w-auto', mark = 'rgb(var(--brand-500))' }: { className?: string; mark?: string }) {
  return (
    <svg viewBox="0 0 36 46" className={className} aria-hidden="true">
      <path d="M2 1h23l9 9v34H2z" fill="#EFE8DA" />
      <path d="M25 1v9h9" fill="#C9BCA8" />
      <rect x="8" y="15" width="20" height="3" rx="1.5" fill="#3A2E27" /><rect x="8" y="22" width="20" height="3" rx="1.5" fill="#3A2E27" /><rect x="8" y="29" width="12" height="3" rx="1.5" fill={mark} />
    </svg>
  );
}

interface FileUploadProps {
  onFileSelect: (content: string, fileName: string) => void;
  maxSizeMB?: number;
  accept?: string;
  disabled?: boolean;
  className?: string;
}

/** The door of the house: drop the contract on it (or click to choose). */
export function FileUpload({ onFileSelect, maxSizeMB = 5, accept = '.pdf,.docx,.doc,.txt', disabled, className = '' }: FileUploadProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedFile, setSelectedFile] = useState<{ name: string; size: number } | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);

  const maxSizeBytes = maxSizeMB * 1024 * 1024;

  const processFile = useCallback(async (file: File) => {
    setError(null);
    setIsProcessing(true);
    
    if (file.size > maxSizeBytes) {
      setError(`El archivo pesa más de ${maxSizeMB} MB. Prueba con una versión más liviana o pega el texto.`);
      setIsProcessing(false);
      return;
    }

    const extension = file.name.split('.').pop()?.toLowerCase();
    
    try {
      let content = '';
      
      if (extension === 'txt') {
        content = await file.text();
      } else if (extension === 'pdf' || extension === 'docx' || extension === 'doc') {
        const formData = new FormData();
        formData.append('file', file);
        
        const response = await fetch('/api/parse-file', {
          method: 'POST',
          body: formData,
        });
        
        if (!response.ok) {
          const data = await response.json();
          throw new Error(data.error || 'Error al procesar el archivo');
        }
        
        const data = await response.json();
        content = data.content;
      } else {
        setError('Ese formato no se puede leer. Usa PDF, Word (DOCX) o TXT.');
        setIsProcessing(false);
        return;
      }

      if (!content || content.trim().length < 50) {
        setError('No encontramos texto suficiente en el archivo. Si es un escaneo, pega el texto.');
        setIsProcessing(false);
        return;
      }

      setSelectedFile({ name: file.name, size: file.size });
      onFileSelect(content, file.name);
    } catch (err: unknown) {
      const errorMessage = err instanceof Error ? err.message : 'Error al procesar el archivo';
      setError(errorMessage);
    } finally {
      setIsProcessing(false);
    }
  }, [maxSizeBytes, maxSizeMB, onFileSelect]);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    
    if (disabled || isProcessing) return;
    
    const files = e.dataTransfer.files;
    if (files.length > 0) {
      processFile(files[0]);
    }
  }, [disabled, isProcessing, processFile]);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    if (!disabled && !isProcessing) setIsDragging(true);
  }, [disabled, isProcessing]);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  }, []);

  const handleFileInput = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      processFile(files[0]);
    }
  }, [processFile]);

  const clearFile = () => {
    setSelectedFile(null);
    setError(null);
    onFileSelect('', '');
  };

  const formatFileSize = (bytes: number) => {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
  };

  if (selectedFile) {
    return (
      <div className={`flex items-center justify-between gap-4 rounded-2xl border border-edge bg-night-2 p-4 ${className}`}>
        <div className="flex min-w-0 items-center gap-4">
          <DocGlyph className="h-11 w-auto shrink-0" mark="#8FD3B0" />
          <div className="min-w-0">
            <p className="truncate font-semibold text-cream">{selectedFile.name}</p>
            <p className="text-sm text-mute">{formatFileSize(selectedFile.size)} · texto extraído</p>
          </div>
        </div>
        <button onClick={clearFile} className="text-link shrink-0 text-sm" aria-label="Eliminar archivo">Quitar</button>
      </div>
    );
  }

  return (
    <div className={`space-y-3 ${className}`}>
      <div
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        className={`door-glow group relative flex min-h-[250px] flex-col items-center justify-end gap-2 rounded-t-[999px] border-2 border-dashed px-6 pb-8 pt-16 text-center transition-colors focus-within:outline focus-within:outline-[3px] focus-within:outline-offset-4 focus-within:outline-glow
          ${isDragging ? 'border-brand-500 bg-brand-500/10' : 'border-cream/45 bg-night-2/70 hover:border-cream/80'}
          ${disabled || isProcessing ? 'cursor-not-allowed opacity-60' : 'cursor-pointer'}`}
      >
        <input type="file" accept={accept} onChange={handleFileInput} disabled={disabled || isProcessing} aria-label="Elegir un archivo"
          className="absolute inset-0 h-full w-full cursor-pointer rounded-t-[999px] opacity-0 disabled:cursor-not-allowed" />
        <DocGlyph className={`h-14 w-auto transition-transform duration-300 ${isDragging ? '-translate-y-2 rotate-[-4deg]' : 'group-hover:-translate-y-1'}`} />
        <p className="disp mt-2 text-[1.45rem] text-cream">
          {isProcessing ? <span className="inline-flex items-center gap-2"><Working />Abriendo el archivo</span> : isDragging ? 'Suéltalo: la puerta está abierta' : 'Suelta el contrato en la puerta'}
        </p>
        <p className="text-[.9375rem] text-mute">o <span className="font-semibold text-cream underline decoration-glow underline-offset-4">elígelo</span> · PDF, Word o TXT · hasta {maxSizeMB} MB</p>
      </div>

      {error && (
        <p role="alert" className="flex gap-2.5 rounded-xl border border-lamp-high/50 bg-night-2 px-4 py-3 text-sm text-cream"><span className="lamp-dot high mt-1.5" />{error}</p>
      )}
    </div>
  );
}

interface TextPasteProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  maxLength?: number;
  disabled?: boolean;
}

export function TextPaste({ value, onChange, placeholder, maxLength = 100000, disabled }: TextPasteProps) {
  const charCount = value.length;
  const isOverLimit = charCount > maxLength;

  return (
    <div className="space-y-2">
      <textarea
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        disabled={disabled}
        rows={12}
        aria-label="Texto del contrato"
        className={`field-input min-h-[260px] resize-y font-mono text-[.875rem] leading-relaxed ${isOverLimit ? 'border-lamp-high' : ''}`}
      />
      <div className="flex justify-between gap-3 text-[.8rem] text-mute">
        <span>Pega el texto completo, con sus cláusulas numeradas.</span>
        <span className={`tabular-nums ${isOverLimit ? 'font-semibold text-lamp-high' : ''}`}>
          {charCount.toLocaleString('es-GT')} / {maxLength.toLocaleString('es-GT')}
        </span>
      </div>
      {isOverLimit && (
        <p role="alert" className="rounded-xl border border-lamp-high/50 bg-night-2 px-4 py-3 text-sm text-cream">
          El texto pasa del límite de {maxLength.toLocaleString('es-GT')} caracteres. Recórtalo para continuar.
        </p>
      )}
    </div>
  );
}
