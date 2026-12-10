import { Component, inject, input } from '@angular/core';
import { Project } from '../../content/content.types';
import { LangService } from '../../i18n/lang.service';
import { UI } from '../../i18n/ui';

@Component({
  selector: 'app-project-card',
  template: `
    @let p = project();
    <article class="card project" [class.project--with-preview]="!!p.links.preview">
      @if (p.links.preview) {
        <img
          class="project__preview"
          [src]="p.links.preview"
          [alt]="i18n.t(ui.projects.preview) + ' ' + p.title"
          loading="lazy"
          decoding="async"
        />
      }
      <div class="project__body">
        <h3 class="card__title">{{ p.title }}</h3>
        <p>{{ i18n.t(detailed() ? p.description : p.summary) }}</p>
        <p class="muted small">{{ p.skills.join(', ') }}</p>
        <div class="links">
          @if (p.links.code) {
            <a [href]="p.links.code"
              >{{ i18n.t(ui.projects.code) }}<span class="visually-hidden">: {{ p.title }}</span></a
            >
          }
          @if (p.links.demo) {
            <a [href]="p.links.demo"
              >{{ i18n.t(ui.projects.demo) }}<span class="visually-hidden">: {{ p.title }}</span></a
            >
          }
        </div>
      </div>
    </article>
  `,
  styles: `
    .project {
      display: grid;
      overflow: hidden;
      padding: 0;
    }
    .project--with-preview {
      grid-template-columns: repeat(auto-fit, minmax(16rem, 1fr));
    }
    .project__preview {
      width: 100%;
      height: 100%;
      min-height: 12rem;
      object-fit: cover;
      background: var(--line);
    }
    .project__body {
      padding: 1.375rem 1.5rem;
      display: flex;
      flex-direction: column;
      gap: 0.5rem;
    }
    .project__body p {
      margin: 0;
    }
    .links {
      display: flex;
      flex-wrap: wrap;
      gap: 1rem;
      margin-top: auto;
      font-weight: 700;
    }
  `,
})
export class ProjectCard {
  readonly project = input.required<Project>();
  readonly detailed = input(false);
  protected readonly i18n = inject(LangService);
  protected readonly ui = UI;
}
