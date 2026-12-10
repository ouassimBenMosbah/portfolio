export type Lang = 'fr' | 'en';

export const LANGS: readonly Lang[] = ['fr', 'en'];
export const DEFAULT_LANG: Lang = 'fr';

export interface Localized {
  fr: string;
  en: string;
}

export interface LocalizedNullable {
  fr: string | null;
  en: string | null;
}

export interface Profile {
  name: string;
  headline: Localized;
  tagline: Localized;
  summary: Localized;
  careerStart?: string;
  location?: { city: string; postalCode: string; country: string };
  availability?: {
    status: 'available' | 'open' | 'not-available';
    from?: string | null;
    note?: LocalizedNullable;
  } | null;
  workModes?: string[] | null;
  contact: { email: string; phone: string; phoneDisplay: string; website: string };
  socials: { network: string; handle: string; url: string }[];
  picture?: string;
  languages: { name: Localized; level: Localized; certification?: string }[];
  strengths?: Localized[];
  interests?: Localized[];
  resumePdf?: { fr: string | null; en: string | null };
}

export interface Experience {
  id: string;
  company: string;
  companyUrl: string | null;
  role: Localized;
  location: string;
  start: string;
  end: string | null;
  contractType: string | null;
  missions: Localized[];
  achievements: Localized[];
  tech: string[];
}

export interface Education {
  id: string;
  degree: Localized;
  school: string;
  location: string;
  startYear: number;
  endYear: number;
}

export interface Project {
  id: string;
  title: string;
  featured: boolean;
  year: number | null;
  summary: Localized;
  description: Localized;
  skills: string[];
  links: { code: string | null; demo: string | null; preview: string | null };
  tags: string[];
}

export interface SkillGroup {
  id: string;
  label: Localized;
  items: { name: string; level: string | null; since: string | null }[];
}

export interface Opinion {
  id: string;
  question: Localized;
  answer: Localized | null;
}

export interface Persona {
  id: string;
  label: Localized;
  greeting: Localized;
  goal: Localized;
  emphasis: string[];
  suggestedQuestions: Localized[];
  promptHint: string;
}
