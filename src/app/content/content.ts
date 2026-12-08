import educationJson from '../../../content/education.json';
import experiencesJson from '../../../content/experiences.json';
import opinionsJson from '../../../content/opinions.json';
import personasJson from '../../../content/personas.json';
import profileJson from '../../../content/profile.json';
import projectsJson from '../../../content/projects.json';
import skillsJson from '../../../content/skills.json';
import {
  Education,
  Experience,
  Lang,
  LANGS,
  Localized,
  LocalizedNullable,
  Opinion,
  Persona,
  Profile,
  Project,
  SkillGroup,
} from './content.types';

/**
 * Single source of truth: the JSON files in /content, validated by
 * scripts/validate_content.py against content/schema.
 */
export const CONTENT = {
  profile: profileJson as Profile,
  experiences: experiencesJson.items as Experience[],
  education: educationJson.items as Education[],
  projects: projectsJson.items as Project[],
  projectsMoreUrl: projectsJson.moreUrl,
  skills: skillsJson.groups as SkillGroup[],
  opinions: opinionsJson.items as Opinion[],
  personas: personasJson.items as Persona[],
} as const;

export type Content = typeof CONTENT;

export function isLang(value: unknown): value is Lang {
  return typeof value === 'string' && (LANGS as readonly string[]).includes(value);
}

/** Pick the text for a language. Missing values stay null: never invent them. */
export function tr(
  value: Localized | LocalizedNullable | null | undefined,
  lang: Lang,
): string | null {
  return value?.[lang] ?? null;
}

/** "2021-09" -> "septembre 2021" / "September 2021". */
export function formatYearMonth(value: string, lang: Lang): string {
  const [year, month] = value.split('-').map(Number);
  const date = new Date(Date.UTC(year, month - 1, 1));
  return new Intl.DateTimeFormat(lang === 'fr' ? 'fr-FR' : 'en-GB', {
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(date);
}

/** Whole years since a "YYYY-MM" date, at a given day. */
export function yearsSince(start: string, now: Date = new Date()): number {
  const [year, month] = start.split('-').map(Number);
  const months = (now.getUTCFullYear() - year) * 12 + (now.getUTCMonth() + 1 - month);
  return Math.floor(months / 12);
}
