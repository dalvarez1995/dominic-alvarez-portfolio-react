// Prerenders the portfolio for crawlers and AI agents that do not run JavaScript, then writes the
// crawl and agent files. Runs after `vite build` (client, dist/) and `vite build --ssr` (dist-ssr/).
//
//   dist/index.html        English page, full HTML + head tags + JSON-LD (hydrated on the client)
//   dist/es/index.html     Spanish page
//   dist/robots.txt        allows everyone, AI crawlers named explicitly
//   dist/sitemap.xml       both languages with hreflang alternates
//   dist/llms.txt          short profile for LLMs (llmstxt.org)
//   dist/profile.md, dist/es/profile.md, dist/resume.json
process.env.NODE_ENV = 'production';
import { readFile, writeFile, mkdir, readdir, rm } from 'node:fs/promises';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const root = path.resolve(import.meta.dirname, '..');
const dist = path.join(root, 'dist');
const ssrDir = path.join(root, 'dist-ssr');

const ssr = await import(pathToFileURL(path.join(ssrDir, 'entry-server.js')).href);
const { render, headTags, llmsTxt, profileMd, resumeJson, canonicalFor, SITE_URL } = ssr;

const template = await readFile(path.join(dist, 'index.html'), 'utf8');

// Preload the primary text font so the hero headline (LCP) does not wait on CSS discovery.
const assets = await readdir(path.join(dist, 'assets'));
const inter = assets.find((f) => /^inter-latin-wght-normal-.*\.woff2$/.test(f));
const preload = inter
  ? `<link rel="preload" href="/assets/${inter}" as="font" type="font/woff2" crossorigin />\n    `
  : '';

const page = (locale) => {
  const html = render(locale);
  if (!html.includes('Dominic')) throw new Error(`Prerender for "${locale}" produced no content`);
  return template
    .replace('<html lang="en">', `<html lang="${locale}">`)
    .replace(/<!--seo:start-->[\s\S]*?<!--seo:end-->/, preload + headTags(locale))
    .replace('<div id="root"></div>', `<div id="root">${html}</div>`);
};

const write = async (rel, content) => {
  const file = path.join(dist, rel);
  await mkdir(path.dirname(file), { recursive: true });
  await writeFile(file, content);
  console.log(`  ✓ ${rel}`);
};

console.log('Prerendering…');
await write('index.html', page('en'));
await write('es/index.html', page('es'));

// Every major AI crawler and AI search/user agent is welcome; listed explicitly so intent is unambiguous.
const AI_AGENTS = [
  'GPTBot', 'OAI-SearchBot', 'ChatGPT-User', // OpenAI
  'ClaudeBot', 'Claude-SearchBot', 'Claude-User', // Anthropic
  'PerplexityBot', 'Perplexity-User', // Perplexity
  'Google-Extended', 'Googlebot', 'Bingbot', // Google Gemini / Search, Microsoft Bing + Copilot
  'Applebot', 'Applebot-Extended', 'meta-externalagent', 'CCBot', 'DuckAssistBot', 'MistralAI-User',
];
await write(
  'robots.txt',
  `# ${SITE_URL}: public portfolio. Search engines and AI agents are welcome.
# Agent-friendly summaries: ${SITE_URL}/llms.txt · ${SITE_URL}/profile.md · ${SITE_URL}/resume.json

User-agent: *
Allow: /

${AI_AGENTS.map((a) => `User-agent: ${a}`).join('\n')}
Allow: /

Sitemap: ${SITE_URL}/sitemap.xml
`
);

const today = new Date().toISOString().slice(0, 10);
const alternates = ['en', 'es', 'x-default']
  .map((l) => `    <xhtml:link rel="alternate" hreflang="${l}" href="${canonicalFor(l === 'x-default' ? 'en' : l)}"/>`)
  .join('\n');
await write(
  'sitemap.xml',
  `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${['en', 'es']
  .map((l) => `  <url>\n    <loc>${canonicalFor(l)}</loc>\n    <lastmod>${today}</lastmod>\n${alternates}\n  </url>`)
  .join('\n')}
</urlset>
`
);

await write('llms.txt', llmsTxt());
await write('profile.md', profileMd('en'));
await write('es/profile.md', profileMd('es'));
await write('resume.json', JSON.stringify(resumeJson(), null, 2) + '\n');

await rm(ssrDir, { recursive: true, force: true });
console.log('Done.');
