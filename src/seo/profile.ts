/**
 * Machine-readable views of the portfolio, generated at build time from the same config and data the
 * page renders, so they can never drift from the site: head tags + JSON-LD, llms.txt, profile.md and
 * resume.json (JSON Resume schema). Used only by src/entry-server.tsx (see scripts/prerender.mjs).
 */
import { defaultPortfolioConfig } from '../config/portfolio.config';
import { localizeConfig } from '../i18n/localize';
import { translate, type Locale } from '../i18n/ui';
import { SITE_URL, pathForLocale } from '../i18n/routes';
import { EXPERIENCE, DEGREE, PUBLICATION } from '../data/experience';
import { certifications } from '../data/certifications';
import { specializations } from '../data/specializations';
import { getVerificationUrl, getSpecializationVerificationUrl } from '../config/verification.config';
import { PAGE_META, OG_IMAGE, canonicalFor } from './meta';

const LOCALES: Locale[] = ['en', 'es'];
const PERSON_ID = `${SITE_URL}/#person`;
const SYNCITA_ID = 'https://syncita.app/#organization';
const SHORT_NAME = 'Dominic Alvarez';

const plain = (md: string) => md.replace(/\[([^\]]+)\]\([^)]+\)/g, '$1');
const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const month = (ym: string, l: Locale) =>
  new Intl.DateTimeFormat(l === 'es' ? 'es-EC' : 'en-US', { month: 'short', year: 'numeric', timeZone: 'UTC' }).format(
    new Date(`${ym}-01T00:00:00Z`)
  );
const isoDate = (ts: number) => new Date(ts).toISOString().slice(0, 10);

const cfg = (l: Locale) => localizeConfig(defaultPortfolioConfig, l);

const credentials = () => [
  ...specializations.map((s) => ({
    name: s.name,
    kind: 'Professional Certificate',
    issuers: s.partnerNames,
    date: isoDate(s.completionDate),
    url: s.verificationUrl ?? getSpecializationVerificationUrl(s.verifyCode, s.provider),
  })),
  ...[...certifications]
    .sort((a, b) => b.completionDate - a.completionDate)
    .map((c) => ({
      name: c.name,
      kind: 'Course certificate',
      issuers: c.partners.map((p) => p.name),
      date: isoDate(c.completionDate),
      url: c.verificationUrl ?? getVerificationUrl(c.verifyCode, c.provider),
    })),
];

const profileLinks = () => defaultPortfolioConfig.contact.social.filter((s) => s.url.startsWith('http'));
const skillNames = (l: Locale) => [...new Set(cfg(l).about.skills.flatMap((g) => g.skills))];

// ─── JSON-LD ────────────────────────────────────────────────────────────────

export function jsonLd(l: Locale) {
  const c = cfg(l);
  const meta = PAGE_META[l];
  const url = canonicalFor(l);
  const current = EXPERIENCE.filter((e) => e.roles.some((r) => !r.end));
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebSite',
        '@id': `${SITE_URL}/#website`,
        url: `${SITE_URL}/`,
        name: SHORT_NAME,
        inLanguage: LOCALES,
        publisher: { '@id': PERSON_ID },
      },
      {
        '@type': 'ProfilePage',
        '@id': `${url}#profilepage`,
        url,
        name: meta.title,
        description: meta.description,
        inLanguage: l,
        isPartOf: { '@id': `${SITE_URL}/#website` },
        dateModified: new Date().toISOString(),
        primaryImageOfPage: OG_IMAGE,
        mainEntity: { '@id': PERSON_ID },
      },
      {
        '@type': 'Person',
        '@id': PERSON_ID,
        name: SHORT_NAME,
        alternateName: c.personal.name,
        givenName: 'Dominic',
        familyName: 'Alvarez Robles',
        jobTitle: l === 'es' ? 'Líder Técnico de Software' : 'Software Technical Lead',
        description: plain(c.about.description[0]),
        url: `${SITE_URL}/`,
        image: OG_IMAGE,
        email: `mailto:${c.contact.email}`,
        address: { '@type': 'PostalAddress', addressLocality: 'Guayaquil', addressCountry: 'EC' },
        knowsLanguage: [
          { '@type': 'Language', name: 'Spanish', alternateName: 'es' },
          { '@type': 'Language', name: 'English', alternateName: 'en' },
        ],
        knowsAbout: skillNames(l),
        worksFor: current
          .filter((e) => e.company !== 'Syncita')
          .map((e) => ({ '@type': 'Organization', name: e.company })),
        alumniOf: { '@type': 'CollegeOrUniversity', name: DEGREE.school },
        hasCredential: credentials().map((x) => ({
          '@type': 'EducationalOccupationalCredential',
          name: x.name,
          credentialCategory: x.kind,
          dateCreated: x.date,
          url: x.url,
          recognizedBy: x.issuers.map((name) => ({ '@type': 'Organization', name })),
        })),
        sameAs: profileLinks().map((s) => s.url),
      },
      {
        '@type': 'Organization',
        '@id': SYNCITA_ID,
        name: 'Syncita',
        url: 'https://syncita.app',
        founder: { '@id': PERSON_ID },
        foundingDate: '2026-04',
        areaServed: 'EC',
      },
      {
        '@type': 'SoftwareApplication',
        name: 'Syncita',
        url: 'https://syncita.app',
        applicationCategory: 'BusinessApplication',
        operatingSystem: 'Web',
        description: c.projects.featured.find((p) => p.id === 'syncita')?.tagline,
        author: { '@id': PERSON_ID },
        publisher: { '@id': SYNCITA_ID },
      },
      {
        '@type': 'Article',
        headline: PUBLICATION.title,
        url: PUBLICATION.href,
        datePublished: PUBLICATION.date,
        inLanguage: 'en',
        author: { '@id': PERSON_ID },
      },
    ],
  };
}

// ─── <head> ─────────────────────────────────────────────────────────────────

export function headTags(l: Locale) {
  const m = PAGE_META[l];
  const url = canonicalFor(l);
  const alt = LOCALES.filter((x) => x !== l)[0];
  const json = JSON.stringify(jsonLd(l)).replace(/</g, '\\u003c');
  return [
    `<title>${esc(m.title)}</title>`,
    `<meta name="description" content="${esc(m.description)}" />`,
    `<meta name="author" content="${SHORT_NAME}" />`,
    `<meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1" />`,
    `<link rel="canonical" href="${url}" />`,
    ...LOCALES.map((x) => `<link rel="alternate" hreflang="${x}" href="${canonicalFor(x)}" />`),
    `<link rel="alternate" hreflang="x-default" href="${canonicalFor('en')}" />`,
    `<link rel="alternate" type="text/markdown" href="${SITE_URL}/llms.txt" title="Profile summary for AI agents (llms.txt)" />`,
    `<link rel="alternate" type="text/markdown" href="${SITE_URL}${pathForLocale(l)}profile.md" title="Full profile (Markdown)" />`,
    `<link rel="alternate" type="application/json" href="${SITE_URL}/resume.json" title="Résumé (JSON Resume)" />`,
    `<meta property="og:type" content="profile" />`,
    `<meta property="og:url" content="${url}" />`,
    `<meta property="og:site_name" content="${SHORT_NAME}" />`,
    `<meta property="og:title" content="${esc(m.title)}" />`,
    `<meta property="og:description" content="${esc(m.description)}" />`,
    `<meta property="og:locale" content="${m.ogLocale}" />`,
    `<meta property="og:locale:alternate" content="${PAGE_META[alt].ogLocale}" />`,
    `<meta property="og:image" content="${OG_IMAGE}" />`,
    `<meta property="og:image:type" content="image/png" />`,
    `<meta property="og:image:width" content="1200" />`,
    `<meta property="og:image:height" content="630" />`,
    `<meta property="og:image:alt" content="${esc(`${SHORT_NAME} — ${m.title.split('—')[1]?.trim() ?? ''}`)}" />`,
    `<meta property="profile:first_name" content="Dominic" />`,
    `<meta property="profile:last_name" content="Alvarez Robles" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:title" content="${esc(m.title)}" />`,
    `<meta name="twitter:description" content="${esc(m.description)}" />`,
    `<meta name="twitter:image" content="${OG_IMAGE}" />`,
    `<script type="application/ld+json">${json}</script>`,
  ].join('\n    ');
}

// ─── Markdown for agents ────────────────────────────────────────────────────

function experienceMd(l: Locale) {
  const present = translate(l, 'experience.present');
  return EXPERIENCE.map((e) => {
    const roles = e.roles
      .map((r) => {
        const head = `- **${r.title[l]}**, ${month(r.start, l)} – ${r.end ? month(r.end, l) : present}`;
        return [head, ...r.points.map((p) => `  - ${p[l]}`)].join('\n');
      })
      .join('\n');
    return `### ${e.company}${e.href ? ` (${e.href})` : ''} · ${e.location[l]}\n${roles}`;
  }).join('\n\n');
}

function projectsMd(l: Locale) {
  return cfg(l)
    .projects.featured.map((p) => {
      const link = p.links?.find((x) => x.type === 'demo')?.url;
      const lines = [`### ${p.title}${link ? ` — ${link}` : ''}`, `*${p.category}*`, ''];
      if (p.tagline) lines.push(p.tagline, '');
      lines.push(p.description, '');
      p.capabilities?.forEach((c) => lines.push(`- **${c.title}:** ${c.description}`));
      p.features.forEach((f) => lines.push(`- **${f.title}:** ${f.description}`));
      lines.push('', `Stack: ${p.technologies.map((t) => t.name).join(', ')}`);
      return lines.join('\n');
    })
    .join('\n\n');
}

const contactMd = () =>
  [
    `- Email: ${defaultPortfolioConfig.contact.email}`,
    ...profileLinks().map((s) => `- ${s.name}: ${s.url}`),
    `- Website: ${SITE_URL}/ (English) · ${SITE_URL}/es/ (Español)`,
  ].join('\n');

export function profileMd(l: Locale) {
  const c = cfg(l);
  const es = l === 'es';
  const h = es
    ? { about: 'Sobre mí', skills: 'Habilidades', exp: 'Experiencia', proj: 'Proyectos', edu: 'Formación', certs: 'Certificaciones', writing: 'Publicaciones', lang: 'Idiomas', contact: 'Contacto' }
    : { about: 'About', skills: 'Skills', exp: 'Experience', proj: 'Projects', edu: 'Education', certs: 'Certifications', writing: 'Writing', lang: 'Languages', contact: 'Contact' };
  return `# ${c.personal.name}

> ${PAGE_META[l].description}

${es ? 'Ubicación' : 'Location'}: Guayaquil, Ecuador · ${canonicalFor(l)}

## ${h.about}

${c.about.description.map(plain).join('\n\n')}

## ${h.skills}

${c.about.skills.map((g) => `- **${g.name}:** ${g.skills.join(', ')}`).join('\n')}

## ${h.exp}

${experienceMd(l)}

## ${h.proj}

${projectsMd(l)}

## ${h.edu}

- **${DEGREE.title[l]}**, ${DEGREE.school} (${DEGREE.start}–${DEGREE.end})

### ${h.certs}

${credentials()
  .map((x) => `- ${x.name} — ${x.issuers.join(', ')} (${x.kind}, ${x.date.slice(0, 7)}): ${x.url}`)
  .join('\n')}

## ${h.writing}

- [${PUBLICATION.title}](${PUBLICATION.href}) — ${PUBLICATION.where}, ${PUBLICATION.date}

## ${h.lang}

${(c.about.languages ?? []).map((x) => `- ${x.name}: ${x.level}`).join('\n')}

## ${h.contact}

${contactMd()}
`;
}

export function llmsTxt() {
  const en = cfg('en');
  const es = cfg('es');
  return `# Dominic Alvarez

> ${PAGE_META.en.description}

${plain(en.about.description[0])}

Based in Guayaquil, Ecuador. Languages: Spanish (native), English (B2).

## Profile

- [Full profile (English, Markdown)](${SITE_URL}/profile.md): experience, projects, skills and every certification
- [Perfil completo (Español, Markdown)](${SITE_URL}/es/profile.md)
- [Résumé as JSON Resume](${SITE_URL}/resume.json)
- [Website, English](${SITE_URL}/) · [Sitio, Español](${SITE_URL}/es/)

## Current roles

${EXPERIENCE.filter((e) => e.roles.some((r) => !r.end))
  .map((e) => `- ${e.roles[0].title.en}, ${e.company}${e.href ? ` (${e.href})` : ''}, since ${month(e.roles[0].start, 'en')}`)
  .join('\n')}

## Focus areas

${en.about.skills.map((g) => `- ${g.name}: ${g.skills.join(', ')}`).join('\n')}

## Projects

${en.projects.featured
  .map((p) => {
    const link = p.links?.find((x) => x.type === 'demo')?.url;
    return `- ${link ? `[${p.title}](${link})` : p.title}: ${p.tagline ?? p.description.split('. ')[0]}`;
  })
  .join('\n')}

## Contact

${contactMd()}

## En español

${plain(es.about.description[0])}

- [Perfil completo](${SITE_URL}/es/profile.md)
`;
}

// ─── JSON Resume (https://jsonresume.org/schema) ────────────────────────────

export function resumeJson() {
  const c = cfg('en');
  return {
    $schema: 'https://raw.githubusercontent.com/jsonresume/resume-schema/v1.0.0/schema.json',
    basics: {
      name: c.personal.name,
      label: c.personal.title,
      image: OG_IMAGE,
      email: c.contact.email,
      url: `${SITE_URL}/`,
      summary: c.about.description.map(plain).join(' '),
      location: { city: 'Guayaquil', countryCode: 'EC' },
      profiles: profileLinks().map((s) => ({
        network: s.name,
        url: s.url,
        username: s.url.replace(/\/$/, '').split('/').pop()?.replace(/^@/, ''),
      })),
    },
    work: EXPERIENCE.flatMap((e) =>
      e.roles.map((r) => ({
        name: e.company,
        position: r.title.en,
        location: e.location.en,
        ...(e.href ? { url: e.href } : {}),
        startDate: r.start,
        ...(r.end ? { endDate: r.end } : {}),
        highlights: r.points.map((p) => p.en),
      }))
    ),
    education: [
      { institution: DEGREE.school, area: DEGREE.title.en, studyType: 'Engineering degree', startDate: DEGREE.start, endDate: DEGREE.end },
    ],
    certificates: credentials().map((x) => ({ name: x.name, issuer: x.issuers.join(', '), date: x.date, url: x.url })),
    publications: [{ name: PUBLICATION.title, publisher: PUBLICATION.where, releaseDate: PUBLICATION.date, url: PUBLICATION.href }],
    skills: c.about.skills.map((g) => ({ name: g.name, keywords: g.skills })),
    languages: (c.about.languages ?? []).map((x) => ({ language: x.name, fluency: x.level })),
    projects: c.projects.featured.map((p) => ({
      name: p.title,
      description: p.tagline ?? p.description,
      ...(p.links?.find((x) => x.type === 'demo') ? { url: p.links.find((x) => x.type === 'demo')!.url } : {}),
      keywords: p.technologies.map((t) => t.name),
    })),
    meta: { canonical: `${SITE_URL}/resume.json`, lastModified: new Date().toISOString() },
  };
}
