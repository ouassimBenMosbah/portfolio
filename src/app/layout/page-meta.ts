import { CONTENT, tr } from '../content/content';
import { Lang } from '../content/content.types';
import { UI } from '../i18n/ui';

export type PageId = 'home' | 'resume' | 'projects' | 'contact' | 'notFound';

export function pageMeta(page: PageId, lang: Lang): { title: string; description: string } {
  const { profile } = CONTENT;
  const name = profile.name;
  const t = (v: { fr: string; en: string }) => tr(v, lang) ?? '';
  switch (page) {
    case 'home':
      return { title: `${name}, ${t(profile.headline)}`, description: t(profile.summary) };
    case 'resume':
      return { title: `${t(UI.resume.title)} | ${name}`, description: t(profile.summary) };
    case 'projects':
      return { title: `${t(UI.projects.title)} | ${name}`, description: t(UI.projects.intro) };
    case 'contact':
      return { title: `${t(UI.contact.title)} | ${name}`, description: t(UI.contact.intro) };
    case 'notFound':
      return { title: `${t(UI.notFound.title)} | ${name}`, description: t(profile.summary) };
  }
}
