import { Component, inject } from '@angular/core';
import { CONTENT } from '../../content/content';
import { LangService } from '../../i18n/lang.service';
import { UI } from '../../i18n/ui';

/** Formcarry endpoint used by the previous site. A plain HTML POST, so it works without JavaScript. */
export const CONTACT_FORM_ENDPOINT = 'https://formcarry.com/s/scpVq67jrLm';

@Component({
  selector: 'app-contact-page',
  template: `
    <section class="page">
      <h1 class="title">{{ i18n.t(ui.contact.title) }}</h1>
      <p class="lead">{{ i18n.t(ui.contact.intro) }}</p>

      <div class="contact">
        <dl class="details">
          <dt>{{ i18n.t(ui.contact.email) }}</dt>
          <dd>
            <a [href]="'mailto:' + contact.email">{{ contact.email }}</a>
          </dd>
          <dt>{{ i18n.t(ui.contact.phone) }}</dt>
          <dd>
            <a [href]="'tel:' + contact.phone">{{ contact.phoneDisplay }}</a>
          </dd>
          <dt>{{ i18n.t(ui.contact.elsewhere) }}</dt>
          @for (social of socials; track social.network) {
            <dd>
              <a [href]="social.url" rel="me">{{ social.url.replace('https://', '') }}</a>
            </dd>
          }
        </dl>

        <form class="form" [action]="endpoint" method="POST" accept-charset="UTF-8">
          <h2 class="form__title">{{ i18n.t(ui.contact.formTitle) }}</h2>
          <label
            >{{ i18n.t(ui.contact.name) }}
            <input name="name" type="text" autocomplete="name" required />
          </label>
          <label
            >{{ i18n.t(ui.contact.yourEmail) }}
            <input name="email" type="email" autocomplete="email" required />
          </label>
          <label
            >{{ i18n.t(ui.contact.message) }}
            <textarea
              name="message"
              rows="6"
              minlength="10"
              required
              aria-describedby="message-hint"
            ></textarea>
          </label>
          <p id="message-hint" class="muted small">{{ i18n.t(ui.contact.messageHint) }}</p>
          <input
            class="visually-hidden"
            type="text"
            name="_gotcha"
            tabindex="-1"
            autocomplete="off"
            aria-hidden="true"
          />
          <button class="button button--primary" type="submit">
            {{ i18n.t(ui.contact.send) }}
          </button>
        </form>
      </div>
    </section>
  `,
  styles: `
    .contact {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(min(100%, 20rem), 1fr));
      gap: 3rem 5rem;
      align-items: start;
      max-width: 62rem;
      margin-top: 3rem;
    }
    .details {
      margin: 0;
      font-size: 1.125rem;
    }
    dt {
      color: var(--muted);
      font-size: 0.875rem;
      font-weight: 600;
      margin-top: 1.5rem;
    }
    dd a {
      display: inline-block;
      padding: 0.25rem 0;
      overflow-wrap: anywhere;
    }
    .form__title {
      font-size: 1.5rem;
      font-weight: 560;
    }
    dt:first-child {
      margin-top: 0;
    }
    dd {
      margin: 0;
    }
    .form {
      display: flex;
      flex-direction: column;
      gap: 0.875rem;
    }
    .form p {
      margin: -0.5rem 0 0;
    }
    label {
      display: flex;
      flex-direction: column;
      gap: 0.375rem;
      font-weight: 600;
    }
    .button {
      align-self: flex-start;
    }
  `,
})
export class ContactPage {
  protected readonly i18n = inject(LangService);
  protected readonly ui = UI;
  protected readonly contact = CONTENT.profile.contact;
  protected readonly socials = CONTENT.profile.socials;
  protected readonly endpoint = CONTACT_FORM_ENDPOINT;
}
