import { Component, computed, inject } from '@angular/core';
import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import {
  ActivatedRoute,
  IsActiveMatchOptions,
  NavigationEnd,
  Router,
  RouterLink,
  RouterLinkActive,
  RouterOutlet,
} from '@angular/router';
import { filter, map } from 'rxjs';
import { CONTENT, isLang } from '../content/content';
import { DEFAULT_LANG, Lang } from '../content/content.types';
import { LangService } from '../i18n/lang.service';
import { switchLangInUrl } from '../i18n/paths';
import { UI } from '../i18n/ui';
import { SeoService } from '../shared/seo.service';
import { PageId, pageMeta } from './page-meta';

@Component({
  selector: 'app-shell',
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  templateUrl: './shell.html',
  styleUrl: './shell.scss',
})
export class Shell {
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly seo = inject(SeoService);
  protected readonly i18n = inject(LangService);
  protected readonly ui = UI;
  protected readonly profile = CONTENT.profile;
  /** Home stays active whatever the ?profil= value. */
  protected readonly homeActive: IsActiveMatchOptions = {
    paths: 'exact',
    queryParams: 'ignored',
    fragment: 'ignored',
    matrixParams: 'ignored',
  };

  private readonly url = toSignal(
    this.router.events.pipe(
      filter((e): e is NavigationEnd => e instanceof NavigationEnd),
      map((e) => e.urlAfterRedirects),
    ),
    { initialValue: this.router.url },
  );

  protected readonly lang = this.i18n.current;
  protected readonly otherLang = computed<Lang>(() => (this.lang() === 'fr' ? 'en' : 'fr'));
  protected readonly otherLangUrl = computed(() => switchLangInUrl(this.url(), this.otherLang()));
  protected readonly base = computed(() => `/${this.lang()}`);

  constructor() {
    this.route.paramMap.pipe(takeUntilDestroyed()).subscribe((params) => {
      const lang = params.get('lang');
      this.i18n.set(isLang(lang) ? lang : DEFAULT_LANG);
    });

    this.router.events
      .pipe(
        filter((e): e is NavigationEnd => e instanceof NavigationEnd),
        takeUntilDestroyed(),
      )
      .subscribe((e) => this.updateMeta(e.urlAfterRedirects));
  }

  private updateMeta(url: string): void {
    let snapshot = this.router.routerState.snapshot.root;
    while (snapshot.firstChild) snapshot = snapshot.firstChild;
    const page = (snapshot.data['page'] as PageId | undefined) ?? 'notFound';
    const lang = this.lang();
    const path = url.split(/[?#]/)[0];
    this.seo.update({ ...pageMeta(page, lang), path, lang });
  }
}
