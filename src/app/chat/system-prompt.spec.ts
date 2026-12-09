import { CONTENT } from '../content/content';
import { buildSystemPrompt, systemPromptText } from './system-prompt';

describe('buildSystemPrompt', () => {
  it('speaks in the first person and lists every project card', () => {
    const prompt = buildSystemPrompt('recruiter', 'fr');
    expect(prompt.base).toContain('jamais « il »');
    for (const p of CONTENT.projects) expect(prompt.base).toContain(`[[projet:${p.id}]]`);
    expect(prompt.base).toContain('Réponds en français');
  });

  it('keeps the base identical across profiles (cacheable) and changes the persona part', () => {
    const a = buildSystemPrompt('recruiter', 'en');
    const b = buildSystemPrompt('developer', 'en');
    expect(a.base).toBe(b.base);
    expect(a.persona).not.toBe(b.persona);
    expect(a.base).toContain('Réponds en anglais');
  });

  it('never presents a missing opinion as written', () => {
    const text = systemPromptText(buildSystemPrompt('cto', 'fr'));
    expect(text).toContain('Pas encore écrites');
    expect(text).toContain('Disponibilité : pas encore indiquée');
  });
});
