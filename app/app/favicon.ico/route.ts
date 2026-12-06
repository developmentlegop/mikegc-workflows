import { NextResponse } from 'next/server';

// Browsers that ask for /favicon.ico get the HAUS gable as SVG.
const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><title>HAUS</title><rect width="64" height="64" rx="14" fill="#2A1A14"/><g transform="translate(-38.833 7.038) scale(0.06410)" fill="#F0592A"><path d="M1105 15 1472 795H1262L1105 461L948 795H738Z"/><path d="M1068 795V661H1142V795Z"/></g></svg>`;

export async function GET() {
  return new NextResponse(svg, { headers: { 'Content-Type': 'image/svg+xml', 'Cache-Control': 'public, max-age=86400' } });
}
