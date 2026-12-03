import { NextRequest, NextResponse } from 'next/server';

const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const file = formData.get('file') as File | null;

    if (!file) {
      return NextResponse.json(
        { error: 'No se proporcionó ningún archivo' },
        { status: 400 }
      );
    }

    if (file.size > MAX_FILE_SIZE) {
      return NextResponse.json(
        { error: 'El archivo excede el tamaño máximo de 5MB' },
        { status: 400 }
      );
    }

    const extension = file.name.split('.').pop()?.toLowerCase();

    if (!['pdf', 'docx', 'doc', 'txt'].includes(extension || '')) {
      return NextResponse.json(
        { error: 'Formato de archivo no soportado. Use PDF, DOCX o TXT.' },
        { status: 400 }
      );
    }

    let content = '';

    if (extension === 'txt') {
      content = await file.text();
    } else if (extension === 'pdf') {
      content = await extractTextFromPDF(file);
    } else if (extension === 'docx' || extension === 'doc') {
      content = await extractTextFromDOCX(file);
    }

    if (!content || content.trim().length < 50) {
      return NextResponse.json(
        { error: 'No se pudo extraer suficiente texto del archivo' },
        { status: 400 }
      );
    }

    return NextResponse.json({ content });
  } catch (error: any) {
    console.error('Error parsing file:', error);
    return NextResponse.json(
      { error: error.message || 'Error al procesar el archivo' },
      { status: 500 }
    );
  }
}

async function extractTextFromPDF(file: File): Promise<string> {
  const arrayBuffer = await file.arrayBuffer();
  const buffer = Buffer.from(arrayBuffer);
  
  try {
    // Load the inner module with require: pdf-parse's index.js runs a debug self-test that crashes
    // in bundled builds, and loading pdf.js through ESM import() makes the first parses fail
    const pdfParse = require('pdf-parse/lib/pdf-parse.js');
    // pdf.js occasionally fails the very first parse in a fresh process; retry before giving up
    let lastError: any;
    for (let attempt = 0; attempt < 3; attempt++) {
      try {
        const data = await pdfParse(Buffer.from(buffer));
        return data.text;
      } catch (err) {
        lastError = err;
      }
    }
    throw lastError;
  } catch (error: any) {
    if (error.code === 'MODULE_NOT_FOUND') {
      throw new Error('El procesamiento de PDF no está disponible en este momento. Por favor copie y pegue el texto del documento.');
    }
    console.error('PDF parse failed:', error?.name, error?.message, error?.details);
    throw new Error('No pudimos leer este PDF. Si es un documento escaneado o protegido, copie y pegue el texto en la pestaña "Pegar texto".');
  }
}

async function extractTextFromDOCX(file: File): Promise<string> {
  const arrayBuffer = await file.arrayBuffer();
  const buffer = Buffer.from(arrayBuffer);
  
  try {
    const mammoth = await import('mammoth');
    const result = await mammoth.extractRawText({ buffer });
    return result.value;
  } catch (error: any) {
    if (error.code === 'MODULE_NOT_FOUND') {
      throw new Error('El procesamiento de DOCX no está disponible en este momento. Por favor copie y pegue el texto del documento.');
    }
    throw new Error('Error al procesar el archivo DOCX');
  }
}
