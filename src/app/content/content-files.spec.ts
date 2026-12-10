import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { CONTENT } from './content';

/** Local files named in the content (CV PDF, picture) must exist in public/, where the build serves them from. */
describe('content files', () => {
  const paths = [
    CONTENT.profile.picture,
    CONTENT.profile.resumePdf?.fr,
    CONTENT.profile.resumePdf?.en,
  ].filter((p): p is string => !!p && p.startsWith('/'));

  it('names at least the CV PDF', () => {
    expect(paths).toContain('/assets/images/resume_ouassim.pdf');
  });

  for (const path of paths) {
    it(`serves ${path} from public/`, () => {
      expect(existsSync(join(process.cwd(), 'public', path))).toBe(true);
    });
  }
});
