import { consumeRateLimit, parseAssistantRequest, sameOrigin } from '@/lib/ai/guard';
import { assistantConfigured, configurationError, providerError, streamAssistantReply } from '@/lib/ai/gemini';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const COOKIE = 'inphinity_ai_id';
const INVALID = 'Please enter a valid message and try again.';

function clientKey(request: Request): { id: string; fresh: boolean } {
  const cookie = request.headers.get('cookie') ?? '';
  const match = cookie.match(new RegExp(`(?:^|;\\s*)${COOKIE}=([A-Za-z0-9-]{16,80})`));
  if (match) return { id: match[1], fresh: false };
  return { id: crypto.randomUUID(), fresh: true };
}

function cookieHeader(id: string): string {
  return `${COOKIE}=${id}; HttpOnly; SameSite=Lax; Path=/; Max-Age=86400`;
}

function json(body: unknown, status: number, id: string, extra: Record<string, string> = {}) {
  return Response.json(body, {
    status,
    headers: { 'Set-Cookie': cookieHeader(id), 'Cache-Control': 'no-store', ...extra },
  });
}

export async function GET() {
  return Response.json({ configured: assistantConfigured() }, { headers: { 'Cache-Control': 'no-store' } });
}

export async function POST(request: Request) {
  const client = clientKey(request);
  const type = request.headers.get('content-type') ?? '';
  if (!type.toLowerCase().includes('application/json') || !sameOrigin(request)) {
    return json({ success: false, errorCode: 'invalid_request', message: INVALID }, 400, client.id);
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return json({ success: false, errorCode: 'invalid_request', message: INVALID }, 400, client.id);
  }

  const parsed = parseAssistantRequest(body);
  if (!parsed.ok) return json({ success: false, errorCode: parsed.errorCode, message: parsed.message }, 400, client.id);

  const limit = consumeRateLimit(client.id);
  if (!limit.ok) {
    return json(
      { success: false, errorCode: 'rate_limited', message: "You've reached the temporary chat limit. Please wait a moment before trying again." },
      429,
      client.id,
      { 'Retry-After': String(limit.retryAfter) },
    );
  }

  if (!assistantConfigured()) {
    const failure = configurationError();
    return json({ success: false, errorCode: failure.errorCode, message: failure.message }, 503, client.id);
  }

  const encoder = new TextEncoder();
  const stream = new ReadableStream({
    async start(controller) {
      const send = (payload: unknown) => {
        controller.enqueue(encoder.encode(`data: ${JSON.stringify(payload)}\n\n`));
      };
      try {
        for await (const delta of streamAssistantReply(parsed.value, request.signal)) {
          if (request.signal.aborted) break;
          if (delta) send({ delta });
        }
        send(request.signal.aborted ? { done: true, aborted: true } : { done: true });
      } catch (error) {
        if (request.signal.aborted) {
          send({ done: true, aborted: true });
        } else {
          const failure = providerError(error);
          send({ errorCode: failure.errorCode, message: failure.message });
        }
      } finally {
        controller.close();
      }
    },
  });

  return new Response(stream, {
    headers: {
      'Content-Type': 'text/event-stream; charset=utf-8',
      'Cache-Control': 'no-store',
      'Set-Cookie': cookieHeader(client.id),
    },
  });
}
