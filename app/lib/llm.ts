// Model access. Gemini is the default (free tier); Anthropic and OpenAI stay as optional fallbacks.
import Anthropic from '@anthropic-ai/sdk';
import OpenAI from 'openai';
import { GoogleGenAI } from '@google/genai';

export type Provider = 'gemini' | 'anthropic' | 'openai';

export function getProvider(): { provider: Provider; apiKey: string } | null {
  if (process.env.GEMINI_API_KEY) return { provider: 'gemini', apiKey: process.env.GEMINI_API_KEY };
  if (process.env.ANTHROPIC_API_KEY) return { provider: 'anthropic', apiKey: process.env.ANTHROPIC_API_KEY };
  if (process.env.OPENAI_API_KEY) return { provider: 'openai', apiKey: process.env.OPENAI_API_KEY };
  return null;
}

const sleep = (ms: number) => new Promise(r => setTimeout(r, ms));

export function isOverloaded(error: any): boolean {
  const m = String(error?.message || '').toLowerCase();
  return error?.status === 429 || error?.status === 503 || m.includes('429') || m.includes('503') ||
    m.includes('rate') || m.includes('quota') || m.includes('high demand') || m.includes('overloaded') || m.includes('unavailable');
}

export const TRUNCATION_NOTE = '\n\n> El análisis se recortó por su longitud. Pruebe con un documento más corto o con un análisis más específico.';

interface CallOptions { json?: boolean; maxTokens?: number; temperature?: number; quick?: boolean; }

/** Models to try in order. The free tier limits each model separately, so a second model absorbs spikes. */
export function geminiModels(): string[] {
  const primary = process.env.GEMINI_MODEL || 'gemini-3.5-flash-lite';
  const fallbacks = (process.env.GEMINI_FALLBACK_MODELS ?? 'gemini-3.1-flash-lite,gemini-flash-latest')
    .split(',').map(m => m.trim()).filter(Boolean);
  return Array.from(new Set([primary, ...fallbacks]));
}

async function callGeminiModel(genai: GoogleGenAI, model: string, system: string, user: string, o: CallOptions): Promise<string> {
  const response = await genai.models.generateContent({
    model,
    contents: user,
    config: {
      systemInstruction: system,
      maxOutputTokens: o.maxTokens ?? 8192,
      temperature: o.temperature ?? 0.2,
      seed: 7, // best-effort determinism: the same document and seat should get the same levels
      ...(o.json ? { responseMimeType: 'application/json' } : {}),
    },
  });
  const text = response.text;
  if (!text) throw new Error('Empty response');
  if (!o.json && response.candidates?.[0]?.finishReason === 'MAX_TOKENS') return text + TRUNCATION_NOTE;
  return text;
}

async function callGemini(apiKey: string, system: string, user: string, o: CallOptions): Promise<string> {
  const genai = new GoogleGenAI({ apiKey });
  // quick: one try on each of the first two models (callers with a local fallback, like detection).
  const models = o.quick ? geminiModels().slice(0, 2) : geminiModels();
  const attempts = o.quick ? 1 : 2;
  let overloaded: any = null;
  let lastError: any = null;
  for (const model of models) {
    for (let attempt = 0; attempt < attempts; attempt++) {
      try {
        return await callGeminiModel(genai, model, system, user, o);
      } catch (error: any) {
        lastError = error;
        if (!isOverloaded(error)) break; // e.g. unknown fallback model: move on to the next one
        overloaded = error;
        if (attempt < attempts - 1) await sleep(1500 + Math.random() * 1500);
      }
    }
    console.warn('Gemini model unavailable, trying next:', model, lastError?.status || '');
  }
  throw overloaded || lastError;
}

async function callAnthropic(apiKey: string, system: string, user: string, o: CallOptions): Promise<string> {
  const anthropic = new Anthropic({ apiKey });
  const message = await anthropic.messages.create({
    model: process.env.ANTHROPIC_MODEL || 'claude-sonnet-4-6',
    max_tokens: o.maxTokens ?? 8192,
    system,
    messages: [{ role: 'user', content: user }],
  });
  const block = message.content.find(b => b.type === 'text');
  if (!block || block.type !== 'text') throw new Error('Empty response');
  return message.stop_reason === 'max_tokens' && !o.json ? block.text + TRUNCATION_NOTE : block.text;
}

async function callOpenAI(apiKey: string, system: string, user: string, o: CallOptions): Promise<string> {
  const openai = new OpenAI({ apiKey });
  const completion = await openai.chat.completions.create({
    model: process.env.OPENAI_MODEL || 'gpt-4o-mini',
    messages: [{ role: 'system', content: system }, { role: 'user', content: user }],
    temperature: o.temperature ?? 0.3,
    max_tokens: Math.min(o.maxTokens ?? 4000, 4000),
    ...(o.json ? { response_format: { type: 'json_object' as const } } : {}),
  });
  const text = completion.choices[0]?.message?.content;
  if (!text) throw new Error('Empty response');
  return text;
}

export async function generate(system: string, user: string, o: CallOptions = {}): Promise<string> {
  const cfg = getProvider();
  if (!cfg) throw Object.assign(new Error('NOT_CONFIGURED'), { code: 'NOT_CONFIGURED' });
  if (cfg.provider === 'gemini') return callGemini(cfg.apiKey, system, user, o);
  if (cfg.provider === 'anthropic') return callAnthropic(cfg.apiKey, system, user, o);
  return callOpenAI(cfg.apiKey, system, user, o);
}

/** Strips "Como asistente..." style openers if the model ignores the instruction. */
export function cleanOutput(text: string): string {
  let t = text.trim().replace(/^```(?:markdown)?\s*/i, '').replace(/```\s*$/, '');
  const lines = t.split('\n');
  while (lines.length && /^(como (asistente|abogado|experto)|he (analizado|revisado|procesado)|a continuaci[oó]n|claro[,!]|por supuesto|aqu[ií] (est[aá]|tiene))/i.test(lines[0].trim())) {
    lines.shift();
    while (lines.length && lines[0].trim() === '') lines.shift();
  }
  return lines.join('\n').trim();
}
