import { NextResponse } from 'next/server';

// Evaluate at request time so the env checks reflect runtime variables, not build time
export const dynamic = 'force-dynamic';

export async function GET() {
  const healthCheck = {
    status: 'healthy',
    timestamp: new Date().toISOString(),
    service: 'legop-demo',
    version: '1.0.0',
    checks: {
      server: 'ok',
      environment: {
        geminiConfigured: !!process.env.GEMINI_API_KEY,
        anthropicConfigured: !!process.env.ANTHROPIC_API_KEY,
        openaiConfigured: !!process.env.OPENAI_API_KEY,
        llmAvailable: !!(process.env.GEMINI_API_KEY || process.env.ANTHROPIC_API_KEY || process.env.OPENAI_API_KEY),
      },
    },
  };

  return NextResponse.json(healthCheck, {
    status: 200,
    headers: {
      'Cache-Control': 'no-cache, no-store, must-revalidate',
    },
  });
}
