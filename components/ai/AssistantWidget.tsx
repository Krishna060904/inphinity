'use client';

import { useEffect, useId, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';
import AssistantPanel from './AssistantPanel';
import type { ChatItem } from './ChatMessage';
import { pageContext } from './page-context';
import { beginTurn, historyFor, settleTurn, takeSseEvents, writeAssistant } from './turn';

const NETWORK = "Your message couldn't be sent. Check your connection and try again.";
const INTERRUPTED = "I'm temporarily unable to connect. Please try again shortly.";

function userMessage(code: string | undefined, fallback: string) {
  if (code === 'not_configured') return 'InΦnity AI is not configured yet. Please contact the platform administrator.';
  if (code === 'rate_limited') return "You've reached the temporary chat limit. Please wait a moment before trying again.";
  if (code === 'invalid_request') return 'Please enter a valid message and try again.';
  if (code === 'unauthorized') return 'InΦnity AI could not authenticate with the AI service. Please contact the platform administrator.';
  if (code === 'forbidden') return 'InΦnity AI does not have permission to use the AI service. Please contact the platform administrator.';
  if (code === 'quota') return 'InΦnity AI cannot reply right now because the AI service has no remaining quota. Please contact the platform administrator.';
  if (code === 'model_unavailable') return 'The configured AI model is unavailable. Please contact the platform administrator.';
  if (code === 'timeout') return 'The AI request timed out. Please try again.';
  if (code === 'unavailable') return INTERRUPTED;
  return fallback || NETWORK;
}

type SsePayload = { delta?: string; done?: boolean; aborted?: boolean; errorCode?: string; message?: string };

export default function AssistantWidget() {
  const pathname = usePathname() || '/';
  const panelId = useId();
  const launcher = useRef<HTMLButtonElement>(null);
  const abortRef = useRef<AbortController | null>(null);
  const busyRef = useRef(false);
  const generationRef = useRef(0);
  const [open, setOpen] = useState(false);
  const [configured, setConfigured] = useState<boolean | null>(null);
  const [messages, setMessages] = useState<ChatItem[]>([]);
  const [draft, setDraft] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [retryText, setRetryText] = useState('');
  const [retryAt, setRetryAt] = useState(0);
  const [now, setNow] = useState(0);

  useEffect(() => {
    let cancelled = false;
    fetch('/api/assistant')
      .then((response) => response.json())
      .then((body: { configured?: boolean }) => { if (!cancelled) setConfigured(body.configured === true); })
      .catch(() => { if (!cancelled) setConfigured(null); });
    return () => { cancelled = true; };
  }, []);

  useEffect(() => () => abortRef.current?.abort(), []);

  useEffect(() => {
    if (!retryAt || retryAt <= Date.now()) return;
    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, [retryAt]);

  function close() {
    abortRef.current?.abort();
    setOpen(false);
    window.setTimeout(() => launcher.current?.focus(), 0);
  }

  function reset() {
    generationRef.current += 1;
    abortRef.current?.abort();
    abortRef.current = null;
    busyRef.current = false;
    setBusy(false);
    setMessages([]);
    setDraft('');
    setError('');
    setRetryText('');
    setRetryAt(0);
  }

  async function send(text: string, alreadyShown = false) {
    const message = text.trim();
    if (!message || busyRef.current || retryAt > Date.now()) return;
    const generation = generationRef.current;
    busyRef.current = true;
    setError('');
    setDraft('');
    setRetryText(message);
    const assistantId = crypto.randomUUID();
    const at = new Date().toISOString();
    const prior = messages;
    setMessages(beginTurn(prior, { message, alreadyShown, userId: crypto.randomUUID(), assistantId, at }));
    setBusy(true);
    const controller = new AbortController();
    abortRef.current = controller;
    let received = '';
    let outcome: 'ok' | 'aborted' | 'error' = 'ok';
    let errorText = NETWORK;
    try {
      const response = await fetch('/api/assistant', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
        body: JSON.stringify({ message, history: historyFor(prior, message, alreadyShown), context: pageContext(pathname) }),
      });
      if (generationRef.current !== generation) return;
      const contentType = response.headers.get('content-type') ?? '';
      if (!response.ok || contentType.includes('application/json')) {
        const body = await response.json().catch(() => ({} as { errorCode?: string; message?: string }));
        const retryAfter = Number(response.headers.get('Retry-After'));
        if (body.errorCode === 'rate_limited' && Number.isFinite(retryAfter) && retryAfter > 0) setRetryAt(Date.now() + retryAfter * 1000);
        outcome = 'error';
        errorText = userMessage(body.errorCode, body.message || '');
      } else {
        const reader = response.body?.getReader();
        if (!reader) {
          outcome = 'error';
          errorText = NETWORK;
        } else {
          const decoder = new TextDecoder();
          let buffer = '';
          let completed = false;
          let aborted = false;
          const consume = (raw: string) => {
            let payload: SsePayload;
            try { payload = JSON.parse(raw) as SsePayload; } catch { outcome = 'error'; errorText = INTERRUPTED; return; }
            if (payload.errorCode || (payload.message && !payload.delta && !payload.done)) {
              outcome = 'error';
              errorText = userMessage(payload.errorCode, payload.message || '');
              return;
            }
            if (payload.done) { completed = true; aborted = payload.aborted === true; }
            if (payload.delta) {
              received += payload.delta;
              const next = received;
              setMessages((current) => writeAssistant(current, assistantId, next, generation, generationRef.current));
            }
          };
          while (outcome === 'ok') {
            const chunk = await reader.read();
            if (generationRef.current !== generation) return;
            if (chunk.done) break;
            buffer += decoder.decode(chunk.value, { stream: true });
            const parsed = takeSseEvents(buffer);
            buffer = parsed.rest;
            for (const event of parsed.events) consume(event);
          }
          if (buffer.trim()) {
            const flushed = takeSseEvents(`${buffer}\n\n`);
            for (const event of flushed.events) consume(event);
          }
          if (generationRef.current !== generation) return;
          if (controller.signal.aborted || aborted) outcome = 'aborted';
          else if (outcome === 'ok' && (!completed || !received.trim())) {
            outcome = 'error';
            errorText = INTERRUPTED;
          }
        }
      }
    } catch (caught) {
      if (generationRef.current !== generation) return;
      if (controller.signal.aborted) outcome = 'aborted';
      else {
        outcome = 'error';
        errorText = caught instanceof Error && 'shown' in caught ? caught.message : NETWORK;
      }
    } finally {
      if (generationRef.current !== generation) return;
      const kind = outcome === 'ok' ? null : outcome === 'aborted' ? 'stopped' : 'failed';
      if (kind === 'failed') setError(errorText);
      setMessages((current) => settleTurn(current, assistantId, received, kind, generation, generationRef.current));
      if (abortRef.current === controller) abortRef.current = null;
      busyRef.current = false;
      setBusy(false);
    }
  }

  const retryWait = retryAt > (now || Date.now()) ? Math.ceil((retryAt - (now || Date.now())) / 1000) : 0;

  return (
    <div className="ai-dock">
      {open ? (
        <div id={panelId}>
          <AssistantPanel
            configured={configured}
            messages={messages}
            draft={draft}
            busy={busy}
            error={error}
            retryWait={retryWait}
            onDraft={setDraft}
            onSend={() => send(draft)}
            onSuggest={(prompt) => send(prompt)}
            onRetry={() => { if (retryText && retryWait === 0) send(retryText, true); }}
            onReset={reset}
            onClose={close}
          />
        </div>
      ) : null}
      <button
        ref={launcher}
        type="button"
        className="ai-launcher"
        aria-label={open ? 'Close InΦnity AI' : 'Open InΦnity AI'}
        aria-expanded={open}
        aria-controls={open ? panelId : undefined}
        onClick={() => (open ? close() : setOpen(true))}
      >
        <span aria-hidden="true">Φ</span>
        <span className="ai-launcher__label">InΦnity AI</span>
      </button>
    </div>
  );
}
