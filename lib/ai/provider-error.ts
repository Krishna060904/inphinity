import { ApiError } from '@google/genai';

export type AssistantFailure = {
  errorCode: 'not_configured' | 'unauthorized' | 'forbidden' | 'rate_limited' | 'quota' | 'model_unavailable' | 'timeout' | 'unavailable';
  message: string;
  retryAfter?: number;
};

const NOT_CONFIGURED = 'InΦnity AI is not configured yet. Please contact the platform administrator.';
const UNAUTHORIZED = 'InΦnity AI could not authenticate with the AI service. Please contact the platform administrator.';
const FORBIDDEN = 'InΦnity AI does not have permission to use the AI service. Please contact the platform administrator.';
const MODEL = 'The configured AI model is unavailable. Please contact the platform administrator.';
const TIMEOUT = 'The AI request timed out. Please try again.';
const UNAVAILABLE = "I'm temporarily unable to connect. Please try again shortly.";
const LIMITED = "You've reached the temporary chat limit. Please wait a moment before trying again.";
const QUOTA = 'InΦnity AI cannot reply right now because the AI service has no remaining quota. Please contact the platform administrator.';

export function configurationError(): AssistantFailure {
  return { errorCode: 'not_configured', message: NOT_CONFIGURED };
}

function statusOf(error: unknown): number | undefined {
  if (error instanceof ApiError) return error.status;
  if (typeof error === 'object' && error && 'status' in error && typeof error.status === 'number') return error.status;
  return undefined;
}

export function providerError(error: unknown): AssistantFailure {
  const status = statusOf(error);
  const text = error instanceof Error ? error.message : '';
  const name = error instanceof Error ? error.name : '';
  if (name === 'TimeoutError' || /timed out|ETIMEDOUT/i.test(text)) {
    return { errorCode: 'timeout', message: TIMEOUT };
  }
  if (/api key|API_KEY_INVALID|API key not valid/i.test(text) || status === 401) {
    return { errorCode: 'unauthorized', message: UNAUTHORIZED };
  }
  if (status === 403) return { errorCode: 'forbidden', message: FORBIDDEN };
  if (status === 404 || /model .*not found|is not found|unknown model/i.test(text)) {
    return { errorCode: 'model_unavailable', message: MODEL };
  }
  if (status === 429) {
    if (/quota|RESOURCE_EXHAUSTED|exceeded your/i.test(text)) return { errorCode: 'quota', message: QUOTA };
    return { errorCode: 'rate_limited', message: LIMITED, retryAfter: 60 };
  }
  if (/RESOURCE_EXHAUSTED|quota exceeded/i.test(text)) return { errorCode: 'quota', message: QUOTA };
  if (/fetch failed|ECONNREFUSED|ENOTFOUND|network/i.test(text)) {
    return { errorCode: 'unavailable', message: UNAVAILABLE };
  }
  return { errorCode: 'unavailable', message: UNAVAILABLE };
}
