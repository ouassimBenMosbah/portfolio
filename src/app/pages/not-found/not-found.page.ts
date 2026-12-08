import { Component, RESPONSE_INIT, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { LangService } from '../../i18n/lang.service';
import { UI } from '../../i18n/ui';

@Component({
  selector: 'app-not-found-page',
  imports: [RouterLink],
  template: `
    <section class="page">
      <h1 class="title">{{ i18n.t(ui.notFound.title) }}</h1>
      <p>
        <a class="button button--primary" [routerLink]="base()">{{ i18n.t(ui.notFound.back) }}</a>
      </p>
    </section>
  `,
})
export class NotFoundPage {
  protected readonly i18n = inject(LangService);
  protected readonly ui = UI;
  protected readonly base = computed(() => `/${this.i18n.current()}`);

  constructor() {
    // Real 404 status when rendered on the server.
    const response = inject(RESPONSE_INIT, { optional: true });
    if (response) response.status = 404;
  }
}
