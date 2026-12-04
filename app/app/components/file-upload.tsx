'use client';

import { useCallback, useState } from 'react';
import { Upload, X, AlertCircle, FileCheck } from 'lucide-react';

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
      setError(`El archivo es demasiado grande. Máximo ${maxSizeMB}MB permitidos.`);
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
        setError('Formato de archivo no soportado. Use PDF, DOCX o TXT.');
        setIsProcessing(false);
        return;
      }

      if (!content || content.trim().length < 50) {
        setError('El archivo parece estar vacío o no contiene suficiente texto.');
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
      <div className="border border-emerald-200 bg-emerald-50 rounded-2xl p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-emerald-100 rounded-lg flex items-center justify-center">
              <FileCheck className="w-5 h-5 text-emerald-600" />
            </div>
            <div>
              <p className="font-medium text-emerald-900">{selectedFile.name}</p>
              <p className="text-sm text-emerald-600">{formatFileSize(selectedFile.size)}</p>
            </div>
          </div>
          <button
            onClick={clearFile}
            className="p-2 hover:bg-emerald-100 rounded-lg transition-colors"
            aria-label="Eliminar archivo"
          >
            <X className="w-5 h-5 text-emerald-600" />
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <div
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        className={`
          relative border-2 border-dashed rounded-2xl p-8 text-center transition-all duration-200
          ${isDragging 
            ? 'border-brand-500 bg-brand-50' 
            : 'border-ink-200 hover:border-brand-300 hover:bg-ink-50'
          }
          ${disabled || isProcessing ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}
        `}
      >
        <input
          type="file"
          accept={accept}
          onChange={handleFileInput}
          disabled={disabled || isProcessing}
          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer disabled:cursor-not-allowed"
        />
        <div className="flex flex-col items-center">
          <div className={`w-14 h-14 rounded-2xl flex items-center justify-center mb-4 ${
            isDragging ? 'bg-brand-100' : 'bg-ink-100'
          }`}>
            <Upload className={`w-7 h-7 ${isDragging ? 'text-brand-600' : 'text-ink-400'} ${isProcessing ? 'animate-pulse' : ''}`} />
          </div>
          <p className="font-medium text-ink-900 mb-1">
            {isProcessing ? 'Procesando archivo...' : isDragging ? 'Suelte el archivo aquí' : 'Arrastre el documento aquí'}
          </p>
          <p className="text-sm text-ink-500 mb-3">
            {isProcessing ? 'Extrayendo texto del documento' : 'o toque para elegirlo'}
          </p>
          <div className="flex flex-wrap gap-2 justify-center">
            <span className="px-2 py-1 bg-ink-100 rounded text-xs text-ink-600">PDF</span>
            <span className="px-2 py-1 bg-ink-100 rounded text-xs text-ink-600">DOCX</span>
            <span className="px-2 py-1 bg-ink-100 rounded text-xs text-ink-600">TXT</span>
          </div>
          <p className="text-xs text-ink-400 mt-3">Máximo {maxSizeMB}MB</p>
        </div>
      </div>

      {error && (
        <div className="flex items-start gap-2 p-3 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">
          <AlertCircle className="w-4 h-4 mt-0.5 flex-shrink-0" />
          <span>{error}</span>
        </div>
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
        className={`
          w-full px-4 py-3 border rounded-xl resize-none transition-colors
          focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-brand-500
          disabled:bg-ink-50 disabled:text-ink-500
          ${isOverLimit ? 'border-red-300 focus:ring-red-500' : 'border-ink-200'}
        `}
      />
      <div className="flex justify-between text-xs">
        <span className="text-ink-500">
          Pegue el texto completo del documento
        </span>
        <span className={isOverLimit ? 'text-red-600 font-medium' : 'text-ink-400'}>
          {charCount.toLocaleString()} / {maxLength.toLocaleString()} caracteres
        </span>
      </div>
      {isOverLimit && (
        <div className="flex items-start gap-2 p-3 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">
          <AlertCircle className="w-4 h-4 mt-0.5 flex-shrink-0" />
          <span>El texto excede el límite de {maxLength.toLocaleString()} caracteres. Recorte el texto para continuar.</span>
        </div>
      )}
    </div>
  );
}
