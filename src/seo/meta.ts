import type { Locale } from '../i18n/ui';
import { SITE_URL, pathForLocale } from '../i18n/routes';

/** Per-language page metadata, shared by the client and the build-time prerender. */
export const PAGE_META: Record<Locale, { title: string; description: string; ogLocale: string }> = {
  en: {
    title: 'Dominic Alvarez — Software Technical Lead & Founder',
    description:
      'Software Technical Lead in payments at Banco Bolivariano and founder of Syncita. 7+ years with .NET, NestJS, React, ISO 8583 and Clean Architecture.',
    ogLocale: 'en_US',
  },
  es: {
    title: 'Dominic Alvarez — Líder Técnico de Software y Fundador',
    description:
      'Líder Técnico en medios de pago en Banco Bolivariano y fundador de Syncita. Más de 7 años con .NET, NestJS, React, ISO 8583 y Clean Architecture.',
    ogLocale: 'es_EC',
  },
};

export const OG_IMAGE = `${SITE_URL}/og/dominic-alvarez-og.png`;
export const canonicalFor = (l: Locale) => `${SITE_URL}${pathForLocale(l)}`;
