import { NextRequest, NextResponse } from 'next/server';

const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB

class FileParseError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'FileParseError';
  }
}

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
        { error: 'No se pudo extraer suficiente texto del archivo. El archivo puede estar vacío, ser una imagen escaneada, o estar protegido.' },
        { status: 400 }
      );
    }

    return NextResponse.json({ content });
  } catch (error: any) {
    console.error('Error parsing file:', error);
    
    if (error instanceof FileParseError) {
      return NextResponse.json(
        { error: error.message },
        { status: 400 }
      );
    }
    
    return NextResponse.json(
      { error: 'No pudimos procesar este archivo. Intente copiar y pegar el texto en la pestaña "Pegar texto".' },
      { status: 400 }
    );
  }
}

async function extractTextFromPDF(file: File): Promise<string> {
  const arrayBuffer = await file.arrayBuffer();
  const buffer = Buffer.from(arrayBuffer);
  
  try {
    const pdfParse = require('pdf-parse/lib/pdf-parse.js');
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
    console.error('PDF parse failed:', error?.name, error?.message, error?.details);
    if (error.code === 'MODULE_NOT_FOUND') {
      throw new FileParseError('El procesamiento de PDF no está disponible en este momento. Por favor copie y pegue el texto del documento.');
    }
    throw new FileParseError('No pudimos leer este PDF. Si es un documento escaneado o protegido, copie y pegue el texto en la pestaña "Pegar texto".');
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
    console.error('DOCX parse failed:', error?.name, error?.message);
    if (error.code === 'MODULE_NOT_FOUND') {
      throw new FileParseError('El procesamiento de DOCX no está disponible en este momento. Por favor copie y pegue el texto del documento.');
    }
    throw new FileParseError('No pudimos leer este archivo DOCX. Si está protegido o corrupto, copie y pegue el texto en la pestaña "Pegar texto".');
  }
}
