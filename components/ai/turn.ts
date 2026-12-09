import type { ChatItem } from './ChatMessage';

export function historyFor(messages: ChatItem[], message: string, alreadyShown: boolean) {
  const turns = messages
    .filter((item) => item.content.trim() && !item.interrupted)
    .map((item) => ({ role: item.role, content: item.content }));
  if (alreadyShown && turns.at(-1)?.role === 'user' && turns.at(-1)?.content === message) return turns.slice(0, -1);
  return turns.slice(-12);
}

export function beginTurn(messages: ChatItem[], input: { message: string; alreadyShown: boolean; userId: string; assistantId: string; at: string }): ChatItem[] {
  let base = messages;
  if (input.alreadyShown) {
    const last = base.at(-1);
    if (last?.role === 'assistant' && last.interrupted) base = base.slice(0, -1);
  }
  const user: ChatItem = { id: input.userId, role: 'user', content: input.message, at: input.at };
  const assistant: ChatItem = { id: input.assistantId, role: 'assistant', content: '', at: input.at };
  return [...base, ...(input.alreadyShown ? [] : [user]), assistant];
}

export function writeAssistant(messages: ChatItem[], assistantId: string, content: string, generation: number, activeGeneration: number): ChatItem[] {
  if (generation !== activeGeneration) return messages;
  return messages.map((item) => (item.id === assistantId ? { ...item, content, interrupted: undefined } : item));
}

export function settleTurn(messages: ChatItem[], assistantId: string, content: string, kind: 'stopped' | 'failed' | null, generation: number, activeGeneration: number): ChatItem[] {
  if (generation !== activeGeneration) return messages;
  return messages.flatMap((item) => {
    if (item.id !== assistantId) return [item];
    if (!content.trim()) return [];
    if (!kind) return [{ ...item, content, interrupted: undefined }];
    return [{ ...item, content, interrupted: kind }];
  });
}

export function takeSseEvents(buffer: string): { events: string[]; rest: string } {
  const parts = buffer.split('\n\n');
  const rest = parts.pop() ?? '';
  const events: string[] = [];
  for (const block of parts) {
    const line = block.split('\n').find((item) => item.startsWith('data: '));
    if (line) events.push(line.slice(6));
  }
  return { events, rest };
}
