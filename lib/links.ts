import { CONTACT_EMAIL, projectMailto } from './cta';

/**
 * Every destination on the homepage. The design links to separate Services, Work,
 * Process, About and Contact pages. Until those exist, the links point to the
 * matching homepage section. When a page ships, change it here.
 */
export const LINKS = {
  home: '/',
  services: '#services',
  work: '#work',
  project: '#work',
  process: '#steps',
  about: '#about',
  goss: '#goss',
  bookCall: projectMailto("Hi OlanAI team,\n\nI'd like to book a call about a project."),
  email: `mailto:${CONTACT_EMAIL}`,
  instagram: 'https://instagram.com/olanai.tech',
  github: 'https://github.com/olanai',
} as const;
