import { Component, inject, input } from '@angular/core';
import { Project } from '../../content/content.types';
import { LangService } from '../../i18n/lang.service';
import { UI } from '../../i18n/ui';

@Component({
  selector: 'app-project-card',
  template: `
    @let p = project();
    <article class="project" [class.project--with-preview]="!!p.links.preview">
      @if (p.links.preview) {
        <div class="project__frame">
          <img
            class="project__preview"
            [src]="p.links.preview"
            [alt]="i18n.t(ui.projects.preview) + ' ' + p.title"
            width="1200"
            height="750"
            loading="lazy"
            decoding="async"
          />
        </div>
      }
      <div class="project__body">
        <h2 class="project__title">{{ p.title }}</h2>
        <p>{{ i18n.t(detailed() ? p.description : p.summary) }}</p>
        <p class="project__skills mono muted">
          @for (skill of p.skills; track skill) {
            <span>{{ skill }}</span>
          }
        </p>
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
      gap: 1.25rem 3rem;
      align-items: start;
    }
    .project--with-preview {
      grid-template-columns: repeat(auto-fit, minmax(min(100%, 20rem), 1fr));
    }
    /* The previews are GIFs of various sizes: shown whole on a quiet frame, never cropped. */
    .project__frame {
      aspect-ratio: 16 / 10;
      background: color-mix(in srgb, var(--ink) 6%, var(--bg));
      display: grid;
      place-items: center;
      padding: 0.75rem;
    }
    .project__preview {
      width: 100%;
      height: 100%;
      object-fit: contain;
    }
    .project__body {
      display: flex;
      flex-direction: column;
      gap: 0.75rem;
      min-width: 0;
    }
    .project__body p {
      margin: 0;
      max-width: 60ch;
    }
    .project__title {
      font-size: clamp(1.5rem, 2.4vw, 2rem);
      font-weight: 520;
    }
    .project__skills {
      display: flex;
      flex-wrap: wrap;
      gap: 0.25rem 1.125rem;
    }
    .links {
      display: flex;
      flex-wrap: wrap;
      gap: 0.25rem 1.5rem;
      font-weight: 600;
    }
    .links a {
      display: inline-block;
      padding: 0.375rem 0;
    }
  `,
})
export class ProjectCard {
  readonly project = input.required<Project>();
  readonly detailed = input(false);
  protected readonly i18n = inject(LangService);
  protected readonly ui = UI;
}
