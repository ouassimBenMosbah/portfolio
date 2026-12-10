import { DOCUMENT } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Title } from '@angular/platform-browser';
import { provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { routes } from './app.routes';
import { CONTACT_FORM_ENDPOINT } from './pages/contact/contact.page';

describe('routes', () => {
  let harness: RouterTestingHarness;

  beforeEach(async () => {
    TestBed.configureTestingModule({ providers: [provideRouter(routes)] });
    harness = await RouterTestingHarness.create();
  });

  const text = (selector: string) =>
    (harness.routeNativeElement as HTMLElement).querySelector(selector)?.textContent?.trim();

  it('redirects / to French', async () => {
    await harness.navigateByUrl('/');
    expect(text('h1')).toBe(
      "Bonjour, moi c’est Ouassim. Partagez-moi vos besoins, je vous détaille mon expertise sur le sujet.",
    );
  });

  it('adapts the home page to the visitor profile', async () => {
    await harness.navigateByUrl('/en?profil=developer');
    expect(text('h1')).toBe('Hey, I’m Ouassim. Want to see some code, or how this site works?');
    const active = (harness.routeNativeElement as HTMLElement).querySelector('.persona.is-active');
    expect(active?.textContent?.trim()).toBe('Developer');
    expect(text('.prompt__text--persona')).toContain('Profil choisi : Dev');
  });

  it('falls back to the recruiter profile for an unknown value', async () => {
    await harness.navigateByUrl('/fr?profil=nope');
    expect(text('.persona.is-active')).toBe('Recruteur·se');
  });

  it('renders the resume in English and sets lang and title', async () => {
    await harness.navigateByUrl('/en/cv');
    expect(text('h1')).toBe('My experience');
    expect(TestBed.inject(DOCUMENT).documentElement.lang).toBe('en');
    expect(TestBed.inject(Title).getTitle()).toBe('My experience | Ouassim Ben Mosbah');
    expect(text('.timeline__when')).toBe('Since September 2021');
  });

  it('switches language on the same page', async () => {
    await harness.navigateByUrl('/fr/projects');
    const link = (harness.routeNativeElement as HTMLElement).querySelector<HTMLAnchorElement>(
      '.lang-switch',
    );
    expect(link?.getAttribute('href')).toBe('/en/projects');
    expect(text('h1')).toBe('Mes projets');
  });

  it('lists every project', async () => {
    await harness.navigateByUrl('/en/projects');
    const titles = Array.from(
      (harness.routeNativeElement as HTMLElement).querySelectorAll('app-project-card h2'),
    ).map((h) => h.textContent?.trim());
    expect(titles).toEqual(['Self-service bicycles', 'Short reckonings', 'Portfolio']);
  });

  it('posts the contact form without JavaScript', async () => {
    await harness.navigateByUrl('/fr/contact');
    const form = (harness.routeNativeElement as HTMLElement).querySelector('form');
    expect(form?.getAttribute('action')).toBe(CONTACT_FORM_ENDPOINT);
    expect(form?.getAttribute('method')).toBe('POST');
    expect(form?.querySelector('textarea[name="message"]')?.getAttribute('minlength')).toBe('10');
  });

  it('shows the not-found page for unknown urls', async () => {
    await harness.navigateByUrl('/fr/nope');
    expect(text('h1')).toBe('Cette page n’existe pas');
    await harness.navigateByUrl('/xyz');
    expect(text('h1')).toBe('Cette page n’existe pas');
  });
});
