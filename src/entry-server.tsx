// Build-time entry: renders each language to HTML and exposes the generated SEO/agent files.
// Consumed by scripts/prerender.mjs after `vite build --ssr`.
import { StrictMode } from 'react';
import { renderToString } from 'react-dom/server';
import { Root } from './Root';
import type { Locale } from './i18n/ui';

export { headTags, jsonLd, llmsTxt, profileMd, resumeJson } from './seo/profile';
export { PAGE_META, canonicalFor } from './seo/meta';
export { SITE_URL, pathForLocale } from './i18n/routes';

export const render = (locale: Locale) =>
  renderToString(
    <StrictMode>
      <Root locale={locale} />
    </StrictMode>
  );
