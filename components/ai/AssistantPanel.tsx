import { useEffect, useRef } from 'react';
import ChatInput from './ChatInput';
import ChatMessage, { type ChatItem } from './ChatMessage';
import SuggestedPrompts from './SuggestedPrompts';

const WELCOME = `Hi! I'm InΦnity AI, your engineering platform assistant.

I can help you understand InΦnity, explore its features, discover engineering collaboration opportunities, and find your way around the platform.

What would you like to know?`;

export default function AssistantPanel({
  configured,
  messages,
  draft,
  busy,
  error,
  onDraft,
  onSend,
  onSuggest,
  onRetry,
  retryWait,
  onReset,
  onClose,
}: {
  configured: boolean | null;
  messages: ChatItem[];
  draft: string;
  busy: boolean;
  error: string;
  onDraft: (value: string) => void;
  onSend: () => void;
  onSuggest: (prompt: string) => void;
  onRetry: () => void;
  retryWait: number;
  onReset: () => void;
  onClose: () => void;
}) {
  const scroller = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const stick = useRef(true);

  useEffect(() => {
    closeRef.current?.focus();
  }, []);

  useEffect(() => {
    const node = scroller.current;
    if (!node || !stick.current) return;
    node.scrollTop = node.scrollHeight;
  }, [messages, busy, error]);

  return (
    <section className="ai-panel" role="dialog" aria-label="InΦnity AI" aria-modal="false" onKeyDown={(event) => { if (event.key === 'Escape') onClose(); }}>
      <header className="ai-panel__head">
        <span className="ai-mark" aria-hidden="true">Φ</span>
        <div>
          <h2>InΦnity AI</h2>
          <p>Your Engineering Platform Assistant</p>
        </div>
        <div className="ai-panel__tools">
          {configured === true ? <span className="ai-status">Configured</span> : null}
          {configured === false ? <span className="ai-status ai-status--off">Not configured</span> : null}
          <button type="button" className="btn btn--ghost btn--sm" onClick={onReset}>New</button>
          <button ref={closeRef} type="button" className="btn btn--ghost btn--sm" onClick={onClose} aria-label="Close InΦnity AI">Close</button>
        </div>
      </header>
      <div
        className="ai-log"
        ref={scroller}
        role="log"
        aria-live="polite"
        aria-relevant="additions"
        onScroll={(event) => {
          const node = event.currentTarget;
          stick.current = node.scrollHeight - node.scrollTop - node.clientHeight < 48;
        }}
      >
        <article className="ai-msg ai-msg--assistant">
          <p>{WELCOME}</p>
        </article>
        {messages.length === 0 ? <SuggestedPrompts onPick={onSuggest} disabled={busy} /> : null}
        {messages.map((item) => <ChatMessage key={item.id} item={item} />)}
        {busy ? <p className="ai-typing" role="status">InΦnity AI is writing</p> : null}
        {error ? (
          <div className="ai-error" role="alert">
            <p>{error}</p>
            <button type="button" className="btn btn--secondary btn--sm" onClick={onRetry} disabled={busy || retryWait > 0}>{retryWait > 0 ? `Try again in ${retryWait}s` : 'Try again'}</button>
          </div>
        ) : null}
      </div>
      <div className="ai-panel__foot">
        <ChatInput value={draft} disabled={busy} onChange={onDraft} onSend={onSend} />
        <p className="ai-note">Messages are sent to Google Gemini to generate a reply. InΦnity does not save this conversation.</p>
      </div>
    </section>
  );
}
