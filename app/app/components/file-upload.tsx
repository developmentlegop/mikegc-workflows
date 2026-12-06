'use client';

import { useCallback, useState } from 'react';
import { Working } from './ui';

/** The HAUS document glyph: a white sheet with walnut lines and one orange line. */
function DocGlyph({ className = 'h-12 w-auto', mark = 'rgb(var(--brand-500))' }: { className?: string; mark?: string }) {
  return (
    <svg viewBox="0 0 36 46" className={className} aria-hidden="true">
      <rect x=".75" y=".75" width="34.5" height="44.5" fill="#FFFFFF" stroke="#2A1A14" strokeWidth="1.5" />
      <rect x="8" y="10" width="20" height="3" fill="#2A1A14" /><rect x="8" y="18" width="20" height="3" fill="#2A1A14" /><rect x="8" y="26" width="12" height="3" fill={mark} />
    </svg>
  );
}

interface FileUploadProps {
  onFileSelect: (content: string, fileName: string) => void;
  maxSizeMB?: number;
  accept?: string;
  disabled?: boolean;
}

export function FileUpload({ onFileSelect, maxSizeMB = 5, accept = '.pdf,.docx,.doc,.txt', disabled }: FileUploadProps) {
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
      <div className="flex items-center justify-between gap-4 border border-line bg-white p-4">
        <div className="flex min-w-0 items-center gap-4">
          <DocGlyph className="h-11 w-auto shrink-0" mark="#86D3A3" />
          <div className="min-w-0">
            <p className="truncate font-semibold text-ink-900">{selectedFile.name}</p>
            <p className="text-sm text-muted">{formatFileSize(selectedFile.size)} · texto extraído</p>
          </div>
        </div>
        <button onClick={clearFile} className="text-link shrink-0 text-sm" aria-label="Eliminar archivo">Quitar</button>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <div
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        className={`relative flex flex-col items-center gap-3 border-[1.5px] border-dashed px-6 py-10 text-center transition-colors
          ${isDragging ? 'border-ink-900 bg-white' : 'border-line bg-white hover:border-ink-900'}
          ${disabled || isProcessing ? 'cursor-not-allowed opacity-60' : 'cursor-pointer'}`}
      >
        <input type="file" accept={accept} onChange={handleFileInput} disabled={disabled || isProcessing} aria-label="Elegir un archivo"
          className="absolute inset-0 h-full w-full cursor-pointer opacity-0 disabled:cursor-not-allowed" />
        <DocGlyph className={`h-14 w-auto transition-transform ${isDragging ? '-translate-y-1' : ''}`} />
        <p className="font-semibold text-ink-900">
          {isProcessing ? <span className="inline-flex items-center gap-2"><Working />Extrayendo el texto</span> : isDragging ? 'Suelta el archivo aquí' : 'Arrastra el contrato aquí o elígelo'}
        </p>
        <p className="text-sm text-muted">PDF, Word o TXT · hasta {maxSizeMB} MB</p>
      </div>

      {error && (
        <p role="alert" className="border-l-[5px] border-signal bg-paper px-4 py-3 text-sm text-ink-900">{error}</p>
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
        className={`field-input min-h-[260px] resize-y font-sans leading-relaxed ${isOverLimit ? 'border-signal' : ''}`}
      />
      <div className="flex justify-between gap-3 text-[.8rem] text-muted">
        <span>Pega el texto completo, con sus cláusulas numeradas.</span>
        <span className={`tabular-nums ${isOverLimit ? 'font-semibold text-signal-deep' : ''}`}>
          {charCount.toLocaleString('es-GT')} / {maxLength.toLocaleString('es-GT')}
        </span>
      </div>
      {isOverLimit && (
        <p role="alert" className="border-l-[5px] border-signal bg-paper px-4 py-3 text-sm text-ink-900">
          El texto pasa del límite de {maxLength.toLocaleString('es-GT')} caracteres. Recórtalo para continuar.
        </p>
      )}
    </div>
  );
}
