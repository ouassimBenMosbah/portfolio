// @vitest-environment node
import express from 'express';
import type { AddressInfo } from 'node:net';
import type { Server } from 'node:http';
import type Anthropic from '@anthropic-ai/sdk';
import { chatApi } from './chat-api';
import { validateChatRequest } from './chat-validation';
import { RateLimiter } from './rate-limit';

function fakeClient(chunks: string[], stopReason = 'end_turn') {
  const calls: unknown[] = [];
  const client = {
    beta: {
      messages: {
        stream: (params: unknown) => {
          calls.push(params);
          return {
            async *[Symbol.asyncIterator]() {
              for (const text of chunks) {
                yield { type: 'content_block_delta', delta: { type: 'text_delta', text } };
              }
            },
            finalMessage: async () => ({ stop_reason: stopReason }),
          };
        },
      },
    },
  };
  return { client: client as unknown as Anthropic, calls };
}

async function start(router: express.Router): Promise<{ url: string; server: Server }> {
  const app = express();
  app.use(router);
  const server = await new Promise<Server>((resolve) => {
    const s = app.listen(0, () => resolve(s));
  });
  return { url: `http://127.0.0.1:${(server.address() as AddressInfo).port}/api/chat`, server };
}

const body = (content = 'Bonjour') => ({
  lang: 'fr',
  persona: 'cto',
  messages: [{ role: 'user', content }],
});
const post = (url: string, data: unknown) =>
  fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });

describe('POST /api/chat', () => {
  let server: Server | undefined;
  afterEach(() => server?.close());

  it('streams the answer and sends the shared prompt', async () => {
    const { client, calls } = fakeClient(['Je fais ', 'du front.']);
    const started = await start(chatApi({ model: 'test-model' }, client));
    server = started.server;
    const res = await post(started.url, body());
    expect(res.status).toBe(200);
    expect(await res.text()).toBe('Je fais du front.');
    const params = calls[0] as { model: string; system: { text: string }[]; messages: unknown[] };
    expect(params.model).toBe('test-model');
    expect(params.system[0].text).toContain('Tu dis « je », jamais « il »');
    expect(params.system[1].text).toContain('CTO');
    expect(params.messages).toEqual([{ role: 'user', content: 'Bonjour' }]);
  });

  it('adds a polite line when the model refuses', async () => {
    const { client } = fakeClient([], 'refusal');
    const started = await start(chatApi({}, client));
    server = started.server;
    const res = await post(started.url, body());
    expect(await res.text()).toContain('Je préfère ne pas répondre');
  });

  it('answers 503 without an API key', async () => {
    const started = await start(chatApi({}));
    server = started.server;
    const res = await post(started.url, body());
    expect(res.status).toBe(503);
    expect((await res.json()).message).toContain('pas disponible');
  });

  it('rejects invalid requests', async () => {
    const { client, calls } = fakeClient(['x']);
    const started = await start(chatApi({}, client));
    server = started.server;
    expect((await post(started.url, { ...body(), persona: 'hacker' })).status).toBe(400);
    expect((await post(started.url, body('x'.repeat(5000)))).status).toBe(400);
    expect(calls.length).toBe(0);
  });

  it('rate limits per visitor', async () => {
    const { client } = fakeClient(['ok']);
    const started = await start(chatApi({ perIpPer10Min: 2 }, client));
    server = started.server;
    expect((await post(started.url, body())).status).toBe(200);
    expect((await post(started.url, body())).status).toBe(200);
    const third = await post(started.url, body());
    expect(third.status).toBe(429);
    expect((await third.json()).error).toBe('ip');
  });
});

describe('validateChatRequest', () => {
  it('requires alternating roles ending with the visitor', () => {
    const ok = validateChatRequest({
      lang: 'en',
      persona: 'developer',
      messages: [
        { role: 'user', content: 'a' },
        { role: 'assistant', content: 'b' },
        { role: 'user', content: 'c' },
      ],
    });
    expect(ok.ok).toBe(true);
    expect(
      validateChatRequest({
        lang: 'en',
        persona: 'developer',
        messages: [{ role: 'assistant', content: 'a' }],
      }).ok,
    ).toBe(false);
    expect(
      validateChatRequest({
        lang: 'de',
        persona: 'developer',
        messages: [{ role: 'user', content: 'a' }],
      }).ok,
    ).toBe(false);
    expect(validateChatRequest(null).ok).toBe(false);
  });
});

describe('RateLimiter', () => {
  it('enforces the daily budget across visitors and resets the next day', () => {
    let now = Date.UTC(2026, 11, 9, 10);
    const limiter = new RateLimiter({ max: 10, windowMs: 60_000 }, 2, () => now);
    expect(limiter.take('a')).toBeNull();
    expect(limiter.take('b')).toBeNull();
    expect(limiter.take('c')).toBe('day');
    now = Date.UTC(2026, 11, 10, 10);
    expect(limiter.take('c')).toBeNull();
  });
});

describe('default limits', () => {
  it('allows 8 questions per visitor every 10 minutes', async () => {
    const { client } = fakeClient(['ok']);
    const started = await start(chatApi({}, client));
    try {
      for (let i = 0; i < 8; i++) expect((await post(started.url, body())).status).toBe(200);
      expect((await post(started.url, body())).status).toBe(429);
    } finally {
      started.server.close();
    }
  });
});
