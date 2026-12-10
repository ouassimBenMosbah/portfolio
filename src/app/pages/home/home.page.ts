import {
  Component,
  DOCUMENT,
  DestroyRef,
  ElementRef,
  afterNextRender,
  computed,
  effect,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { map } from 'rxjs';
import { ChatService } from '../../chat/chat.service';
import { Segment, toSegments } from '../../chat/segments';
import {
  DEFAULT_PERSONA,
  PersonaId,
  buildSystemPrompt,
  findPersona,
  isPersonaId,
} from '../../chat/system-prompt';
import { CONTENT, formatYearMonth } from '../../content/content';
import { LangService } from '../../i18n/lang.service';
import { UI } from '../../i18n/ui';
import { ProjectCard } from '../projects/project-card';

/** Query parameter holding the visitor profile, so the choice works without JavaScript too. */
export const PERSONA_PARAM = 'profil';
/** How many of the latest streamed words are shown as "being written". */
const FRESH_WORDS = 6;

@Component({
  selector: 'app-home-page',
  imports: [RouterLink, ProjectCard],
  templateUrl: './home.page.html',
  styleUrl: './home.page.scss',
})
export class HomePage {
  private readonly route = inject(ActivatedRoute);
  protected readonly i18n = inject(LangService);
  protected readonly chat = inject(ChatService);
  protected readonly ui = UI;
  protected readonly profile = CONTENT.profile;
  protected readonly personas = CONTENT.personas;
  protected readonly experiences = CONTENT.experiences;
  private readonly projectIds = CONTENT.projects.map((p) => p.id);

  protected readonly base = computed(() => `/${this.i18n.current()}`);

  protected readonly personaId = toSignal(
    this.route.queryParamMap.pipe(
      map((params) => {
        const value = params.get(PERSONA_PARAM);
        return isPersonaId(value) ? value : DEFAULT_PERSONA;
      }),
    ),
    { initialValue: DEFAULT_PERSONA as PersonaId },
  );
  protected readonly persona = computed(() => findPersona(this.personaId())!);
  protected readonly prompt = computed(() =>
    buildSystemPrompt(this.personaId(), this.i18n.current()),
  );

  /** Alternates on each profile change to replay the "rebuilding" animation. */
  protected readonly rebuild = signal<'rbA' | 'rbB' | ''>('');
  protected readonly promptOpen = signal(false);
  /** The composer needs JavaScript: it only appears once the page runs in the browser. */
  protected readonly interactive = signal(false);
  protected readonly question = signal('');
  /** The developer profile is spoken to informally ("tu") in French. */
  protected readonly informal = computed(() => this.personaId() === 'developer');

  protected readonly thread = computed(() =>
    this.chat.messages().map((message) => ({
      ...message,
      segments:
        message.role === 'assistant'
          ? toSegments(message.content, this.projectIds, message.pending)
          : ([{ kind: 'text', text: message.content }] as Segment[]),
    })),
  );

  private readonly input = viewChild<ElementRef<HTMLTextAreaElement>>('input');

  constructor() {
    afterNextRender(() => this.interactive.set(true));

    // Backstage mode turns the whole page navy: the class lives on <html> so header and footer follow.
    const root = inject(DOCUMENT).documentElement;
    effect(() => root.classList.toggle('coulisses', this.promptOpen()));
    inject(DestroyRef).onDestroy(() => root.classList.remove('coulisses'));

    let previous: PersonaId | null = null;
    effect(() => {
      const id = this.personaId();
      if (previous !== null && previous !== id) {
        this.chat.reset();
        this.rebuild.update((c) => (c === 'rbA' ? 'rbB' : 'rbA'));
      }
      previous = id;
    });
  }

  protected project(id: string) {
    return CONTENT.projects.find((p) => p.id === id)!;
  }

  protected period(start: string, end: string | null): string {
    const lang = this.i18n.current();
    return `${formatYearMonth(start, lang)} – ${end ? formatYearMonth(end, lang) : this.i18n.t(UI.resume.present)}`;
  }

  /** Splits a streaming answer: the last words stay "fresh" (monospace, blue) until more text arrives. */
  protected tail(text: string): [string, string] {
    const words = text.split(' ');
    const cut = Math.max(0, words.length - FRESH_WORDS);
    return [words.slice(0, cut).join(' '), words.slice(cut).join(' ')];
  }

  protected ask(text: string): void {
    void this.chat.send(text, this.personaId(), this.i18n.current());
  }

  protected submit(event: Event): void {
    event.preventDefault();
    const text = this.question();
    if (this.chat.busy()) return;
    if (!text.trim()) {
      this.input()?.nativeElement.focus();
      return;
    }
    this.question.set('');
    this.ask(text);
  }

  protected onKeydown(event: KeyboardEvent): void {
    // Enter sends, Shift+Enter adds a line (job descriptions are often pasted).
    if (event.key === 'Enter' && !event.shiftKey && !event.isComposing) this.submit(event);
  }

  protected onInput(event: Event): void {
    this.question.set((event.target as HTMLTextAreaElement).value);
  }

  protected restart(): void {
    this.chat.reset();
    this.input()?.nativeElement.focus();
  }
}
