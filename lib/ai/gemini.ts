import 'server-only';
import { GoogleGenAI } from '@google/genai';
import type { AssistantRequest } from './guard';
import { buildInstructions } from './instructions';
import { providerError } from './provider-error';
export { configurationError, providerError, type AssistantFailure } from './provider-error';

/** Free-tier text model on the Gemini Developer API pricing page. */
export const DEFAULT_MODEL = 'gemini-3.5-flash-lite';

export function assistantConfigured(): boolean {
  return Boolean(process.env.GEMINI_API_KEY?.trim());
}

export function assistantModel(): string {
  return process.env.GEMINI_MODEL?.trim() || DEFAULT_MODEL;
}

export async function* streamAssistantReply(input: AssistantRequest, signal: AbortSignal): AsyncGenerator<string> {
  const key = process.env.GEMINI_API_KEY?.trim();
  if (!key) throw Object.assign(new Error('missing'), { code: 'not_configured' });
  const model = assistantModel();
  const instructions = buildInstructions(input.context);
  const ai = new GoogleGenAI({
    apiKey: key,
    httpOptions: { retryOptions: { attempts: 1 } },
  });
  const contents = [
    ...input.history.map((turn) => ({
      role: turn.role === 'assistant' ? 'model' : 'user',
      parts: [{ text: turn.content }],
    })),
    { role: 'user', parts: [{ text: input.message }] },
  ];
  const started = Date.now();
  let openMs: number | null = null;
  let firstDeltaMs: number | null = null;
  let deltas = 0;
  let outcome = 'ok';
  let errorName: string | null = null;
  let errorStatus: number | null = null;
  let attempts = 1;
  const openStream = () => ai.models.generateContentStream({
    model,
    contents,
    config: {
      systemInstruction: instructions,
      maxOutputTokens: 500,
      abortSignal: signal,
    },
  });
  try {
    let stream;
    try {
      stream = await openStream();
    } catch (error) {
      const code = providerError(error).errorCode;
      const retryable = code === 'unavailable' || code === 'timeout';
      if (signal.aborted || !retryable) throw error;
      attempts = 2;
      stream = await openStream();
    }
    openMs = Date.now() - started;
    for await (const chunk of stream) {
      if (signal.aborted) {
        outcome = 'aborted';
        return;
      }
      const text = chunk.text;
      if (text) {
        deltas += 1;
        if (firstDeltaMs === null) firstDeltaMs = Date.now() - started;
        yield text;
      }
    }
    if (signal.aborted) outcome = 'aborted';
  } catch (error) {
    outcome = signal.aborted ? 'aborted' : 'error';
    errorName = error instanceof Error ? error.name : 'unknown';
    errorStatus = error && typeof error === 'object' && 'status' in error && typeof error.status === 'number' ? error.status : null;
    throw error;
  } finally {
    console.info(JSON.stringify({
      source: 'inphinity-ai',
      event: 'provider',
      model,
      instructionChars: instructions.length,
      historyTurns: input.history.length,
      openMs,
      firstDeltaMs,
      totalMs: Date.now() - started,
      deltas,
      outcome,
      attempts,
      errorName,
      errorStatus,
    }));
  }
}
