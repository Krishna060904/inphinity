const PROMPTS = [
  'What is InΦnity?',
  'How do I get started?',
  'How can I find engineering experts?',
  'How do consultations work?',
  'How can organisations collaborate?',
  'How do I publish an engineering project?',
  'What engineering domains are supported?',
];

export default function SuggestedPrompts({ onPick, disabled }: { onPick: (prompt: string) => void; disabled?: boolean }) {
  return (
    <div className="ai-prompts">
      {PROMPTS.map((prompt) => (
        <button key={prompt} type="button" className="ai-prompt" disabled={disabled} onClick={() => onPick(prompt)}>
          {prompt}
        </button>
      ))}
    </div>
  );
}
