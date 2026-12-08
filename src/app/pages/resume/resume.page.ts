import { Component, computed, inject } from '@angular/core';
import { CONTENT, formatYearMonth } from '../../content/content';
import { Experience } from '../../content/content.types';
import { LangService } from '../../i18n/lang.service';
import { UI } from '../../i18n/ui';

@Component({
  selector: 'app-resume-page',
  templateUrl: './resume.page.html',
  styleUrl: './resume.page.scss',
})
export class ResumePage {
  protected readonly i18n = inject(LangService);
  protected readonly ui = UI;
  protected readonly profile = CONTENT.profile;
  protected readonly experiences = CONTENT.experiences;
  protected readonly education = CONTENT.education;
  protected readonly skills = CONTENT.skills;

  /** French PDF is the only one for now; English visitors get it too, labelled as French. */
  protected readonly pdf = computed(() => {
    const pdfs = this.profile.resumePdf;
    return pdfs?.[this.i18n.current()] ?? pdfs?.fr ?? null;
  });

  protected period(exp: Experience): string {
    const lang = this.i18n.current();
    const start = formatYearMonth(exp.start, lang);
    if (!exp.end) return `${this.i18n.t(UI.resume.since)} ${start}`;
    return `${start} ${this.i18n.t(UI.resume.to)} ${formatYearMonth(exp.end, lang)}`;
  }
}
