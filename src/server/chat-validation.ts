import { isLang } from '../app/content/content';
import { Lang } from '../app/content/content.types';
import { isPersonaId, PersonaId } from '../app/chat/system-prompt';

export const CHAT_LIMITS = {
  maxMessages: 20,
  maxMessageChars: 4000,
} as const;

export interface ChatTurn {
  role: 'user' | 'assistant';
  content: string;
}

export interface ChatRequest {
  lang: Lang;
  persona: PersonaId;
  messages: ChatTurn[];
}

export type Validation = { ok: true; value: ChatRequest } | { ok: false; error: string };

/** Strict check of the untrusted request body. */
export function validateChatRequest(body: unknown): Validation {
  if (!body || typeof body !== 'object') return { ok: false, error: 'body' };
  const { lang, persona, messages } = body as Record<string, unknown>;
  if (!isLang(lang)) return { ok: false, error: 'lang' };
  if (!isPersonaId(persona)) return { ok: false, error: 'persona' };
  if (!Array.isArray(messages) || messages.length === 0) return { ok: false, error: 'messages' };
  if (messages.length > CHAT_LIMITS.maxMessages) return { ok: false, error: 'too_many_messages' };

  const turns: ChatTurn[] = [];
  for (const [index, message] of messages.entries()) {
    if (!message || typeof message !== 'object') return { ok: false, error: 'message' };
    const { role, content } = message as Record<string, unknown>;
    const expected = index % 2 === 0 ? 'user' : 'assistant';
    if (role !== expected) return { ok: false, error: 'roles' };
    if (typeof content !== 'string' || content.trim().length === 0)
      return { ok: false, error: 'content' };
    if (content.length > CHAT_LIMITS.maxMessageChars) return { ok: false, error: 'too_long' };
    turns.push({ role: expected, content });
  }
  if (turns[turns.length - 1].role !== 'user') return { ok: false, error: 'roles' };
  return { ok: true, value: { lang, persona, messages: turns } };
}
