import type { AssistantArea, AssistantContext } from './instructions';

const AREAS: AssistantArea[] = ['public', 'individual', 'organisation', 'expert', 'staff'];
const MAX_MESSAGE = 2000;
const MAX_HISTORY = 12;
const MAX_TOTAL = 12000;

export type ChatTurn = { role: 'user' | 'assistant'; content: string };

export type AssistantRequest = {
  message: string;
  history: ChatTurn[];
  context?: AssistantContext;
};

export type GuardFailure = { ok: false; errorCode: 'invalid_request'; message: string };
export type GuardSuccess = { ok: true; value: AssistantRequest };

const INVALID = 'Please enter a valid message and try again.';

export function parseAssistantRequest(body: unknown): GuardSuccess | GuardFailure {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return { ok: false, errorCode: 'invalid_request', message: INVALID };
  }
  const record = body as Record<string, unknown>;
  const allowed = new Set(['message', 'history', 'context']);
  if (Object.keys(record).some((key) => !allowed.has(key))) {
    return { ok: false, errorCode: 'invalid_request', message: INVALID };
  }
  if (typeof record.message !== 'string') {
    return { ok: false, errorCode: 'invalid_request', message: INVALID };
  }
  const message = record.message.trim();
  if (!message || message.length > MAX_MESSAGE) {
    return { ok: false, errorCode: 'invalid_request', message: INVALID };
  }
  if (record.history !== undefined && !Array.isArray(record.history)) {
    return { ok: false, errorCode: 'invalid_request', message: INVALID };
  }
  const rawHistory = Array.isArray(record.history) ? record.history : [];
  if (rawHistory.length > MAX_HISTORY) {
    return { ok: false, errorCode: 'invalid_request', message: INVALID };
  }
  const history: ChatTurn[] = [];
  for (const item of rawHistory) {
    if (!item || typeof item !== 'object') return { ok: false, errorCode: 'invalid_request', message: INVALID };
    const turn = item as Record<string, unknown>;
    if ((turn.role !== 'user' && turn.role !== 'assistant') || typeof turn.content !== 'string') {
      return { ok: false, errorCode: 'invalid_request', message: INVALID };
    }
    const content = turn.content.trim();
    if (!content || content.length > MAX_MESSAGE) {
      return { ok: false, errorCode: 'invalid_request', message: INVALID };
    }
    history.push({ role: turn.role, content });
  }
  const total = message.length + history.reduce((sum, turn) => sum + turn.content.length, 0);
  if (total > MAX_TOTAL) return { ok: false, errorCode: 'invalid_request', message: INVALID };

  let context: AssistantContext | undefined;
  if (record.context !== undefined) {
    const parsed = parseContext(record.context);
    if (!parsed) return { ok: false, errorCode: 'invalid_request', message: INVALID };
    context = parsed;
  }
  return { ok: true, value: { message, history, context } };
}

function parseContext(value: unknown): AssistantContext | undefined | null {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return null;
  const record = value as Record<string, unknown>;
  const allowed = new Set(['path', 'area', 'section']);
  if (Object.keys(record).some((key) => !allowed.has(key))) return null;
  if (typeof record.path !== 'string' || typeof record.area !== 'string') return null;
  if (!AREAS.includes(record.area as AssistantArea)) return null;
  if (!/^\/[A-Za-z0-9/_-]*$/.test(record.path) || record.path.length > 200) return null;
  let section: string | undefined;
  if (record.section !== undefined) {
    if (typeof record.section !== 'string') return null;
    const cleaned = record.section.trim();
    if (!cleaned || cleaned.length > 80 || !/^[A-Za-z0-9 &/+-]+$/.test(cleaned)) return null;
    section = cleaned;
  }
  return { path: record.path, area: record.area as AssistantArea, section };
}

type Bucket = number[];
const buckets = new Map<string, Bucket>();
const WINDOW_MS = 60_000;
const LIMIT = 10;

/** Best-effort limit for one server process. It does not stop a distributed or cookie-rotating client. */
export function consumeRateLimit(key: string, now = Date.now()): { ok: true } | { ok: false; retryAfter: number } {
  const recent = (buckets.get(key) ?? []).filter((stamp) => now - stamp < WINDOW_MS);
  if (recent.length >= LIMIT) {
    const retryAfter = Math.max(1, Math.ceil((WINDOW_MS - (now - recent[0])) / 1000));
    buckets.set(key, recent);
    return { ok: false, retryAfter };
  }
  recent.push(now);
  buckets.set(key, recent);
  return { ok: true };
}

export function sameOrigin(request: Request): boolean {
  const origin = request.headers.get('origin');
  if (!origin) return true;
  try {
    return origin === new URL(request.url).origin;
  } catch {
    return false;
  }
}
