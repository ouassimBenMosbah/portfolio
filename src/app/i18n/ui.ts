import { Localized } from '../content/content.types';

/** Interface labels. Biographical text lives in /content, never here. */
export const UI = {
  skipToContent: { fr: 'Aller au contenu', en: 'Skip to content' },
  mainNav: { fr: 'Navigation principale', en: 'Main navigation' },
  langNav: { fr: 'Langue', en: 'Language' },
  switchTo: { fr: 'Read in English', en: 'Lire en français' },
  nav: {
    home: { fr: 'Accueil', en: 'Home' },
    resume: { fr: 'CV', en: 'Resume' },
    projects: { fr: 'Projets', en: 'Projects' },
    contact: { fr: 'Contact', en: 'Contact' },
  },
  home: {
    hello: { fr: 'Bonjour, moi c’est Ouassim.', en: 'Hi, I’m Ouassim.' },
    years: { fr: 'ans de front-end', en: 'years of front-end' },
    seeResume: { fr: 'Voir mon parcours', en: 'See my experience' },
    seeProjects: { fr: 'Voir mes projets', en: 'See my projects' },
    writeMe: { fr: 'M’écrire', en: 'Write to me' },
    featured: { fr: 'Quelques projets', en: 'A few projects' },
  },
  resume: {
    title: { fr: 'Mon parcours', en: 'My experience' },
    download: { fr: 'Télécharger mon CV (PDF)', en: 'Download my resume (PDF, French)' },
    experience: { fr: 'Expériences', en: 'Experience' },
    education: { fr: 'Formation', en: 'Education' },
    skills: { fr: 'Compétences', en: 'Skills' },
    languages: { fr: 'Langues', en: 'Languages' },
    strengths: { fr: 'Atouts', en: 'Strengths' },
    interests: { fr: 'Centres d’intérêt', en: 'Interests' },
    present: { fr: 'aujourd’hui', en: 'present' },
    from: { fr: 'De', en: 'From' },
    to: { fr: 'à', en: 'to' },
    since: { fr: 'Depuis', en: 'Since' },
    stack: { fr: 'Technologies', en: 'Tech' },
  },
  projects: {
    title: { fr: 'Mes projets', en: 'My projects' },
    intro: {
      fr: 'Des projets perso, pour apprendre et pour le plaisir.',
      en: 'Side projects, built to learn and for fun.',
    },
    code: { fr: 'Code source', en: 'Source code' },
    demo: { fr: 'Démo en ligne', en: 'Live demo' },
    preview: { fr: 'Aperçu animé de', en: 'Animated preview of' },
    more: { fr: 'Tous mes projets sur GitHub', en: 'All my projects on GitHub' },
  },
  contact: {
    title: { fr: 'Me contacter', en: 'Contact me' },
    intro: { fr: 'J’ai hâte de vous lire.', en: 'I look forward to hearing from you.' },
    email: { fr: 'Email', en: 'Email' },
    phone: { fr: 'Téléphone', en: 'Phone' },
    elsewhere: { fr: 'Ailleurs', en: 'Elsewhere' },
    formTitle: { fr: 'Écrivez-moi', en: 'Write to me' },
    name: { fr: 'Votre nom', en: 'Your name' },
    yourEmail: { fr: 'Votre email', en: 'Your email' },
    message: { fr: 'Votre message', en: 'Your message' },
    messageHint: { fr: 'Au moins 10 caractères.', en: 'At least 10 characters.' },
    send: { fr: 'Envoyer le message', en: 'Send message' },
  },
  notFound: {
    title: { fr: 'Cette page n’existe pas', en: 'This page does not exist' },
    back: { fr: 'Retour à l’accueil', en: 'Back to home' },
  },
  footer: {
    source: { fr: 'Code source du site', en: 'Site source code' },
  },
} satisfies Record<string, unknown>;

export type UiText = Localized;
