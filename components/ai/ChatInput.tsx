import { useId } from 'react';

export default function ChatInput({
  value,
  disabled,
  onChange,
  onSend,
}: {
  value: string;
  disabled?: boolean;
  onChange: (value: string) => void;
  onSend: () => void;
}) {
  const id = useId();
  return (
    <form className="ai-compose" onSubmit={(event) => { event.preventDefault(); onSend(); }}>
      <label className="sr-only" htmlFor={id}>Message InΦnity AI</label>
      <textarea
        id={id}
        rows={2}
        value={value}
        disabled={disabled}
        maxLength={2000}
        placeholder="Ask about InΦnity"
        onChange={(event) => onChange(event.target.value)}
        onKeyDown={(event) => {
          if (event.key === 'Enter' && !event.shiftKey) {
            event.preventDefault();
            onSend();
          }
        }}
      />
      <button className="btn btn--primary btn--sm" type="submit" disabled={disabled || !value.trim()}>Send</button>
    </form>
  );
}
