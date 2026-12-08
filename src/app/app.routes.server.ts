import { RenderMode, ServerRoute } from '@angular/ssr';
import { LANGS } from './content/content.types';

const langParams = async () => LANGS.map((lang) => ({ lang }));

/** Content is static, so every real page is prerendered at build time in both languages. */
export const serverRoutes: ServerRoute[] = [
  { path: '', renderMode: RenderMode.Prerender },
  { path: ':lang', renderMode: RenderMode.Prerender, getPrerenderParams: langParams },
  { path: ':lang/cv', renderMode: RenderMode.Prerender, getPrerenderParams: langParams },
  { path: ':lang/projects', renderMode: RenderMode.Prerender, getPrerenderParams: langParams },
  { path: ':lang/contact', renderMode: RenderMode.Prerender, getPrerenderParams: langParams },
  { path: '**', renderMode: RenderMode.Server, status: 404 },
];
