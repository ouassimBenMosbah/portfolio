import { Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CONTENT, yearsSince } from '../../content/content';
import { LangService } from '../../i18n/lang.service';
import { UI } from '../../i18n/ui';
import { ProjectCard } from '../projects/project-card';

@Component({
  selector: 'app-home-page',
  imports: [RouterLink, ProjectCard],
  template: `
    <section class="page hero">
      <p class="hero__hello">{{ i18n.t(ui.home.hello) }}</p>
      <h1 class="display">{{ i18n.t(profile.tagline) }}</h1>
      <p class="lead">{{ i18n.t(profile.summary) }}</p>
      @if (years(); as y) {
        <p class="hero__fact">
          <strong>{{ y }}</strong> {{ i18n.t(ui.home.years) }}, Angular, TypeScript, RxJS
        </p>
      }
      <div class="actions">
        <a class="button button--primary" [routerLink]="[base(), 'cv']">{{
          i18n.t(ui.home.seeResume)
        }}</a>
        <a class="button" [routerLink]="[base(), 'projects']">{{ i18n.t(ui.home.seeProjects) }}</a>
        <a class="button" [routerLink]="[base(), 'contact']">{{ i18n.t(ui.home.writeMe) }}</a>
      </div>
    </section>

    <section class="page" aria-labelledby="featured-title">
      <h2 id="featured-title" class="section-title">{{ i18n.t(ui.home.featured) }}</h2>
      <div class="stack">
        @for (project of featured; track project.id) {
          <app-project-card [project]="project" />
        }
      </div>
    </section>
  `,
  styles: `
    .hero {
      padding-top: clamp(2.5rem, 8vw, 6rem);
    }
    .hero__hello {
      margin: 0 0 0.75rem;
      color: var(--muted);
      font-size: 1.125rem;
    }
    .hero__fact {
      color: var(--muted);
    }
    .hero__fact strong {
      color: var(--ink);
      font-family: var(--font-display);
      font-size: 1.5rem;
    }
  `,
})
export class HomePage {
  protected readonly i18n = inject(LangService);
  protected readonly ui = UI;
  protected readonly profile = CONTENT.profile;
  protected readonly featured = CONTENT.projects.filter((p) => p.featured);
  protected readonly base = computed(() => `/${this.i18n.current()}`);
  protected readonly years = computed(() =>
    this.profile.careerStart ? yearsSince(this.profile.careerStart) : null,
  );
}
