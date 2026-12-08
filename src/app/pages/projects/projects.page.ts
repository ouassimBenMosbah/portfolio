import { Component, inject } from '@angular/core';
import { CONTENT } from '../../content/content';
import { LangService } from '../../i18n/lang.service';
import { UI } from '../../i18n/ui';
import { ProjectCard } from './project-card';

@Component({
  selector: 'app-projects-page',
  imports: [ProjectCard],
  template: `
    <section class="page">
      <h1 class="title">{{ i18n.t(ui.projects.title) }}</h1>
      <p class="lead">{{ i18n.t(ui.projects.intro) }}</p>
      <div class="stack">
        @for (project of projects; track project.id) {
          <app-project-card [project]="project" [detailed]="true" />
        }
      </div>
      <p>
        <a [href]="moreUrl">{{ i18n.t(ui.projects.more) }}</a>
      </p>
    </section>
  `,
})
export class ProjectsPage {
  protected readonly i18n = inject(LangService);
  protected readonly ui = UI;
  protected readonly projects = CONTENT.projects;
  protected readonly moreUrl = CONTENT.projectsMoreUrl;
}
