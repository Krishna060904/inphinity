export type ChatItem = {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  at: string;
  error?: boolean;
  interrupted?: 'stopped' | 'failed';
};

export default function ChatMessage({ item }: { item: ChatItem }) {
  return (
    <article className={`ai-msg ai-msg--${item.role}${item.error ? ' is-error' : ''}`}>
      <p>{item.content}</p>
      {item.interrupted === 'stopped' ? <p className="ai-msg__note">Reply stopped.</p> : null}
      {item.interrupted === 'failed' ? <p className="ai-msg__note">Reply interrupted before it finished.</p> : null}
      <time className="ai-msg__time" dateTime={item.at}>{new Date(item.at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</time>
    </article>
  );
}
