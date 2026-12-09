import type { Locale } from './ui';

export const SITE_URL = 'https://dominic-alvarez.dev';

/** Each language has its own prerendered URL: / (English) and /es/ (Spanish). */
export const localeFromPath = (path: string): Locale => (path === '/es' || path.startsWith('/es/') ? 'es' : 'en');
export const pathForLocale = (l: Locale) => (l === 'es' ? '/es/' : '/');
