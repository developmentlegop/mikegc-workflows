import { NextResponse } from 'next/server';
import { readFileSync } from 'fs';
import { join } from 'path';

export async function GET() {
  const svgContent = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" fill="none">
  <title>LegOp</title>
  <path 
    d="M8 40 Q8 10 26 10" 
    fill="none" 
    stroke="#2563EB" 
    stroke-width="5" 
    stroke-linecap="round"
  />
  <circle cx="29" cy="10" r="4.5" fill="#0F1E33" />
</svg>`;

  return new NextResponse(svgContent, {
    headers: {
      'Content-Type': 'image/svg+xml',
      'Cache-Control': 'public, max-age=31536000, immutable',
    },
  });
}
