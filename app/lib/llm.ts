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

interface CallOptions { json?: boolean; maxTokens?: number; temperature?: number; }

async function callGemini(apiKey: string, system: string, user: string, o: CallOptions): Promise<string> {
  const genai = new GoogleGenAI({ apiKey });
  const model = process.env.GEMINI_MODEL || 'gemini-3.5-flash-lite';
  let lastError: any = null;
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      const response = await genai.models.generateContent({
        model,
        contents: user,
        config: {
          systemInstruction: system,
          maxOutputTokens: o.maxTokens ?? 8192,
          temperature: o.temperature ?? 0.3,
          ...(o.json ? { responseMimeType: 'application/json' } : {}),
        },
      });
      const text = response.text;
      if (!text) throw new Error('Empty response');
      if (!o.json && response.candidates?.[0]?.finishReason === 'MAX_TOKENS') return text + TRUNCATION_NOTE;
      return text;
    } catch (error: any) {
      lastError = error;
      if (isOverloaded(error) && attempt < 2) {
        await sleep(2000 * (attempt + 1));
        continue;
      }
      throw error;
    }
  }
  throw lastError;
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
