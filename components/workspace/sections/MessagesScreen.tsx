'use client';

import { useState } from 'react';
import EmptyState from '@/components/ui/EmptyState';
import { listMessages, openThread, sendMessage } from '@/lib/demo/services';
import { useDemoTick } from '@/lib/demo/useDemo';

export default function MessagesScreen() {
  useDemoTick();
  const threads = listMessages();
  const [active, setActive] = useState(threads[0]?.id ?? '');
  const [text, setText] = useState('');
  const [message, setMessage] = useState('');
  const thread = threads.find((item) => item.id === active) ?? threads[0];

  function choose(id: string) {
    setActive(id);
    openThread(id);
  }

  function send(event: React.FormEvent) {
    event.preventDefault();
    if (!thread) return;
    const result = sendMessage(thread.id, text);
    setMessage(result.ok ? 'Saved in this browser. The reply is simulated.' : result.error);
    if (result.ok) setText('');
  }

  if (!thread) return <EmptyState title="No conversations yet" text="Demonstration threads for this account appear here. They stay in this browser session and are not sent to anyone." />;

  return (
    <div className="message-layout">
      <div className="card stack">
        {threads.map((item) => (
          <button key={item.id} type="button" className="btn btn--ghost" aria-current={item.id === thread.id ? 'true' : undefined} onClick={() => choose(item.id)}>
            {item.title}{item.unread ? ` (${item.unread})` : ''}
          </button>
        ))}
      </div>
      <form className="card stack" onSubmit={send}>
        <h2>{thread.title}</h2>
        <p className="xsmall">With {thread.with} · Simulated. This conversation stays in this browser session and is not sent to anyone.</p>
        {thread.messages.map((item) => (
          <p key={item.id}><strong>{item.from}</strong> <span className="xsmall">{new Date(item.at).toLocaleString()}</span><br />{item.body}</p>
        ))}
        {message ? <p className="form-ok" role="status">{message}</p> : null}
        <label className="field"><span>Message</span><input value={text} onChange={(event) => setText(event.target.value)} /></label>
        <button className="btn btn--primary" type="submit">Send demo message</button>
      </form>
    </div>
  );
}
