import { toSegments } from './segments';

const ids = ['self-service-bicycles', 'portfolio'];

describe('toSegments', () => {
  it('turns markers on their own line into cards', () => {
    const segments = toSegments(
      'Voici mon projet.\n[[projet:portfolio]]\nEt mon parcours :\n[[cv]]\n[[contact]]',
      ids,
    );
    expect(segments).toEqual([
      { kind: 'text', text: 'Voici mon projet.' },
      { kind: 'project', id: 'portfolio' },
      { kind: 'text', text: 'Et mon parcours :' },
      { kind: 'resume' },
      { kind: 'contact' },
    ]);
  });

  it('drops unknown projects and keeps inline brackets as text', () => {
    expect(toSegments('[[projet:nope]]\nUn texte avec [[cv]] dedans.', ids)).toEqual([
      { kind: 'text', text: 'Un texte avec [[cv]] dedans.' },
    ]);
  });

  it('hides an unfinished marker while streaming', () => {
    expect(toSegments('Regardez :\n[[proj', ids, true)).toEqual([
      { kind: 'text', text: 'Regardez :' },
    ]);
  });

  it('removes markdown emphasis', () => {
    expect(toSegments('## Titre\nDu **gras**.', ids)).toEqual([
      { kind: 'text', text: 'Titre\nDu gras.' },
    ]);
  });
});
