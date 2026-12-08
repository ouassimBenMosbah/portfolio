import { CONTENT, formatYearMonth, isLang, tr, yearsSince } from './content';
import { Localized } from './content.types';

describe('content', () => {
  it('loads every data file', () => {
    expect(CONTENT.profile.name).toBe('Ouassim Ben Mosbah');
    expect(CONTENT.experiences.length).toBeGreaterThan(0);
    expect(CONTENT.projects.map((p) => p.id)).toContain('portfolio');
    expect(CONTENT.personas.map((p) => p.id)).toEqual(['recruiter', 'cto', 'developer', 'client']);
  });

  it('has French and English for every project text', () => {
    for (const project of CONTENT.projects) {
      for (const text of [project.summary, project.description]) {
        expect(text.fr.length).toBeGreaterThan(0);
        expect(text.en.length).toBeGreaterThan(0);
      }
    }
  });

  it('tr picks the language and keeps missing values null', () => {
    const text: Localized = { fr: 'Bonjour', en: 'Hello' };
    expect(tr(text, 'fr')).toBe('Bonjour');
    expect(tr(text, 'en')).toBe('Hello');
    expect(tr(null, 'fr')).toBeNull();
    expect(tr({ fr: 'x', en: null }, 'en')).toBeNull();
  });

  it('isLang accepts only supported languages', () => {
    expect(isLang('fr')).toBe(true);
    expect(isLang('en')).toBe(true);
    expect(isLang('de')).toBe(false);
    expect(isLang(undefined)).toBe(false);
  });

  it('formats year-month dates per language', () => {
    expect(formatYearMonth('2021-09', 'fr')).toBe('septembre 2021');
    expect(formatYearMonth('2021-09', 'en')).toBe('September 2021');
  });

  it('counts whole years since a date', () => {
    expect(yearsSince('2018-02', new Date(Date.UTC(2026, 0, 15)))).toBe(7);
    expect(yearsSince('2018-02', new Date(Date.UTC(2026, 1, 1)))).toBe(8);
  });
});
