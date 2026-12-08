import { DOCUMENT, Injectable, inject } from '@angular/core';
import { Meta, Title } from '@angular/platform-browser';
import { CONTENT } from '../content/content';
import { Lang, LANGS } from '../content/content.types';
import { switchLangInUrl } from '../i18n/paths';

export interface PageMeta {
  title: string;
  description: string;
  /** Path of the page, with its language prefix, e.g. "/fr/cv". */
  path: string;
  lang: Lang;
}

@Injectable({ providedIn: 'root' })
export class SeoService {
  private readonly title = inject(Title);
  private readonly meta = inject(Meta);
  private readonly document = inject(DOCUMENT);
  private readonly origin = CONTENT.profile.contact.website.replace(/\/$/, '');

  update(page: PageMeta): void {
    const url = this.origin + page.path;
    this.title.setTitle(page.title);
    this.meta.updateTag({ name: 'description', content: page.description });
    this.meta.updateTag({ property: 'og:title', content: page.title });
    this.meta.updateTag({ property: 'og:description', content: page.description });
    this.meta.updateTag({ property: 'og:url', content: url });
    this.meta.updateTag({ property: 'og:type', content: 'website' });
    this.meta.updateTag({ property: 'og:locale', content: page.lang === 'fr' ? 'fr_FR' : 'en_GB' });

    this.setLink('canonical', url);
    for (const lang of LANGS) {
      this.setLink('alternate', this.origin + switchLangInUrl(page.path, lang), lang);
    }
    this.setLink('alternate', this.origin + switchLangInUrl(page.path, 'fr'), 'x-default');
  }

  private setLink(rel: string, href: string, hreflang?: string): void {
    const selector = hreflang ? `link[rel="${rel}"][hreflang="${hreflang}"]` : `link[rel="${rel}"]`;
    let link = this.document.head.querySelector<HTMLLinkElement>(selector);
    if (!link) {
      link = this.document.createElement('link');
      link.rel = rel;
      if (hreflang) link.hreflang = hreflang;
      this.document.head.appendChild(link);
    }
    link.href = href;
  }
}
