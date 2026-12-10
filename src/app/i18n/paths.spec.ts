import { switchLangInUrl } from './paths';

describe('switchLangInUrl', () => {
  it('swaps the language prefix', () => {
    expect(switchLangInUrl('/fr/cv', 'en')).toBe('/en/cv');
    expect(switchLangInUrl('/en', 'fr')).toBe('/fr');
  });

  it('keeps query and fragment', () => {
    expect(switchLangInUrl('/fr/projects?x=1#top', 'en')).toBe('/en/projects?x=1#top');
  });

  it('adds a prefix when the url has none', () => {
    expect(switchLangInUrl('/', 'en')).toBe('/en');
    expect(switchLangInUrl('/unknown/page', 'fr')).toBe('/fr/unknown/page');
  });
});
