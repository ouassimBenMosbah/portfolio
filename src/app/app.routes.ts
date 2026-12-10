import { CanMatchFn, Routes } from '@angular/router';
import { isLang } from './content/content';
import { DEFAULT_LANG } from './content/content.types';
import { Shell } from './layout/shell';
import { ContactPage } from './pages/contact/contact.page';
import { HomePage } from './pages/home/home.page';
import { NotFoundPage } from './pages/not-found/not-found.page';
import { ProjectsPage } from './pages/projects/projects.page';
import { ResumePage } from './pages/resume/resume.page';

const langMatch: CanMatchFn = (_route, segments) => isLang(segments[0]?.path);

const pages: Routes = [
  { path: '', component: HomePage, data: { page: 'home' } },
  { path: 'cv', component: ResumePage, data: { page: 'resume' } },
  { path: 'projects', component: ProjectsPage, data: { page: 'projects' } },
  { path: 'contact', component: ContactPage, data: { page: 'contact' } },
  { path: '**', component: NotFoundPage, data: { page: 'notFound' } },
];

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: DEFAULT_LANG },
  { path: ':lang', canMatch: [langMatch], component: Shell, children: pages },
  // Unknown first segment: show the not-found page in the default language.
  {
    path: '**',
    component: Shell,
    children: [{ path: '**', component: NotFoundPage, data: { page: 'notFound' } }],
  },
];
