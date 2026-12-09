import Anthropic from '@anthropic-ai/sdk';
import express, { Router } from 'express';
import { buildSystemPrompt } from '../app/chat/system-prompt';
import { Lang } from '../app/content/content.types';
import { validateChatRequest } from './chat-validation';
import { RateLimiter } from './rate-limit';

const MESSAGES: Record<string, Record<Lang, string>> = {
  unavailable: {
    fr: 'La conversation n’est pas disponible pour le moment. Vous pouvez lire mon CV ou m’écrire depuis la page contact.',
    en: 'Chat is not available right now. You can read my resume or write to me from the contact page.',
  },
  rateIp: {
    fr: 'Vous avez posé beaucoup de questions d’un coup. Réessayez dans quelques minutes, ou écrivez-moi directement.',
    en: 'You asked a lot of questions at once. Try again in a few minutes, or write to me directly.',
  },
  rateDay: {
    fr: 'La conversation a atteint sa limite du jour. Écrivez-moi depuis la page contact, je vous réponds directement.',
    en: 'Chat has reached its daily limit. Write to me from the contact page and I will answer directly.',
  },
  refusal: {
    fr: 'Je préfère ne pas répondre à cette question ici. Parlons plutôt de mon parcours ou de mes projets.',
    en: 'I’d rather not answer that here. Let’s talk about my experience or projects instead.',
  },
  error: {
    fr: 'Une erreur est survenue. Réessayez, ou écrivez-moi depuis la page contact.',
    en: 'Something went wrong. Try again, or write to me from the contact page.',
  },
};

export interface ChatApiOptions {
  /** Missing key: the endpoint answers 503 and the page falls back to the classic site. */
  apiKey?: string;
  model?: string;
  perIpPer10Min?: number;
  perDay?: number;
}

export function chatApi(options: ChatApiOptions, client?: Anthropic): Router {
  const router = Router();
  const model = options.model || 'claude-opus-5-5';
  const anthropic =
    client ?? (options.apiKey ? new Anthropic({ apiKey: options.apiKey, maxRetries: 1 }) : null);
  const limiter = new RateLimiter(
    { max: options.perIpPer10Min ?? 15, windowMs: 10 * 60 * 1000 },
    options.perDay ?? 400,
  );

  router.post('/api/chat', express.json({ limit: '64kb' }), async (req, res) => {
    const parsed = validateChatRequest(req.body);
    if (!parsed.ok) {
      res.status(400).json({ error: parsed.error });
      return;
    }
    const { lang, persona, messages } = parsed.value;

    if (!anthropic) {
      res.status(503).json({ error: 'unavailable', message: MESSAGES['unavailable'][lang] });
      return;
    }
    const limited = limiter.take(req.ip ?? 'unknown');
    if (limited) {
      res
        .status(429)
        .json({ error: limited, message: MESSAGES[limited === 'ip' ? 'rateIp' : 'rateDay'][lang] });
      return;
    }

    const prompt = buildSystemPrompt(persona, lang);
    const controller = new AbortController();
    res.on('close', () => {
      if (!res.writableFinished) controller.abort();
    });

    res.status(200);
    res.setHeader('Content-Type', 'text/plain; charset=utf-8');
    res.setHeader('Cache-Control', 'no-store');
    res.setHeader('X-Accel-Buffering', 'no');

    try {
      const stream = anthropic.beta.messages.stream(
        {
          model,
          max_tokens: 4000, // short chat answers; hard cap on cost per reply
          output_config: { effort: 'low' },
          betas: ['server-side-fallback-2026-07-01'],
          fallbacks: 'default',
          system: [
            { type: 'text', text: prompt.base, cache_control: { type: 'ephemeral' } },
            { type: 'text', text: prompt.persona },
          ],
          messages,
        },
        { signal: controller.signal },
      );

      for await (const event of stream) {
        if (event.type === 'content_block_delta' && event.delta.type === 'text_delta') {
          res.write(event.delta.text);
        }
      }
      const final = await stream.finalMessage();
      if (final.stop_reason === 'refusal') {
        res.write(`\n\n${MESSAGES['refusal'][lang]}`);
      }
      res.end();
    } catch (error) {
      if (controller.signal.aborted) return;
      console.error(
        '[chat] Claude API error:',
        error instanceof Anthropic.APIError ? `${error.status} ${error.message}` : error,
      );
      if (!res.headersSent) {
        res.status(502).json({ error: 'upstream', message: MESSAGES['error'][lang] });
      } else {
        res.end(`\n\n${MESSAGES['error'][lang]}`);
      }
    }
  });

  return router;
}
