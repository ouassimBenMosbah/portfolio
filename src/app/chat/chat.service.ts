import { Injectable, signal } from '@angular/core';
import { Lang } from '../content/content.types';
import { PersonaId } from './system-prompt';

export interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
  /** True while the answer is streaming in. */
  pending?: boolean;
  /** Message from the server explaining why there is no answer (limits, outage). */
  notice?: boolean;
}

/** Talks to POST /api/chat and keeps the conversation of the current page. */
@Injectable({ providedIn: 'root' })
export class ChatService {
  readonly messages = signal<ChatMessage[]>([]);
  readonly busy = signal(false);
  /** Set when the server says chat is off (no API key): the composer is hidden. */
  readonly unavailable = signal(false);
  private controller: AbortController | null = null;

  reset(): void {
    this.controller?.abort();
    this.controller = null;
    this.busy.set(false);
    this.messages.set([]);
  }

  async send(question: string, persona: PersonaId, lang: Lang): Promise<void> {
    const content = question.trim();
    if (!content || this.busy()) return;

    // Only real exchanges go to the API, not notices.
    const history = this.messages()
      .filter((m) => !m.notice)
      .map(({ role, content }) => ({ role, content }));
    const messages = [...history, { role: 'user' as const, content }];

    this.messages.update((list) => [
      ...list,
      { role: 'user', content },
      { role: 'assistant', content: '', pending: true },
    ]);
    this.busy.set(true);
    const controller = new AbortController();
    this.controller = controller;

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ lang, persona, messages: messages.slice(-19) }),
        signal: controller.signal,
      });

      if (!response.ok || !response.body) {
        const data = (await response.json().catch(() => null)) as {
          error?: string;
          message?: string;
        } | null;
        if (response.status === 503) this.unavailable.set(true);
        this.finish(data?.message ?? fallbackError(lang), true);
        return;
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let answer = '';
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        answer += decoder.decode(value, { stream: true });
        this.updateLast(answer, true);
      }
      answer += decoder.decode();
      this.finish(answer, false);
    } catch (error) {
      if (controller.signal.aborted) return;
      this.finish(fallbackError(lang), true);
    } finally {
      if (this.controller === controller) {
        this.controller = null;
        this.busy.set(false);
      }
    }
  }

  private updateLast(content: string, pending: boolean, notice = false): void {
    this.messages.update((list) => {
      const copy = [...list];
      copy[copy.length - 1] = { role: 'assistant', content, pending, notice };
      return copy;
    });
  }

  private finish(content: string, notice: boolean): void {
    if (notice) {
      // Drop the unanswered question from what is resent later, keep it on screen.
      this.messages.update((list) => {
        const copy = [...list];
        copy[copy.length - 2] = { ...copy[copy.length - 2], notice: true };
        copy[copy.length - 1] = { role: 'assistant', content, notice: true };
        return copy;
      });
    } else {
      this.updateLast(content, false);
    }
  }
}

function fallbackError(lang: Lang): string {
  return lang === 'fr'
    ? 'Je n’ai pas pu répondre. Réessayez, ou écrivez-moi depuis la page contact.'
    : 'I couldn’t answer. Try again, or write to me from the contact page.';
}
