import { DOCUMENT, Injectable, inject, signal } from '@angular/core';
import { DEFAULT_LANG, Lang } from '../content/content.types';
import { Localized } from '../content/content.types';
import { tr } from '../content/content';

@Injectable({ providedIn: 'root' })
export class LangService {
  private readonly document = inject(DOCUMENT);
  private readonly lang = signal<Lang>(DEFAULT_LANG);

  readonly current = this.lang.asReadonly();

  set(lang: Lang): void {
    this.lang.set(lang);
    this.document.documentElement.lang = lang;
  }

  /** Text in the current language ('' if missing, so templates stay simple). */
  t(value: Localized | null | undefined): string {
    return tr(value, this.lang()) ?? '';
  }
}
