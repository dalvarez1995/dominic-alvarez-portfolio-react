// Career timeline, from Dominic's LinkedIn profile (Dec 2026). Text is bilingual inline.
export type L10n = { en: string; es: string };

export interface Role {
  title: L10n;
  start: string; // YYYY-MM
  end?: string; // YYYY-MM, omitted = present
  points: L10n[];
}

export interface ExperienceItem {
  company: string;
  location: L10n;
  href?: string;
  roles: Role[]; // newest first; more than one = progression inside the company
  tags?: string[];
}

const GYE = { en: 'Guayaquil, Ecuador', es: 'Guayaquil, Ecuador' };
const EC = { en: 'Ecuador', es: 'Ecuador' };

export const EXPERIENCE: ExperienceItem[] = [
  {
    company: 'Banco Bolivariano',
    location: GYE,
    roles: [{ title: { en: 'Technical Lead, Debit Payments', es: 'Líder Técnico, Medios de Pago (Débito)' }, start: '2026-05', points: [] }],
  },
  {
    company: 'Syncita',
    location: EC,
    href: 'https://syncita.app',
    roles: [
      {
        title: { en: 'Founder', es: 'Fundador' },
        start: '2026-04',
        points: [
          {
            en: 'Built a multi-tenant B2B SaaS for appointment management on my own, end to end: NestJS API on Clean Architecture and a React SPA.',
            es: 'Construí solo, de punta a punta, un SaaS B2B multi-tenant de gestión de citas: API en NestJS con Clean Architecture y una SPA en React.',
          },
          {
            en: 'AI agents that book over WhatsApp, and Payphone payments across WhatsApp, the admin panel and the public portal.',
            es: 'Agentes de IA que agendan por WhatsApp y pagos con Payphone en WhatsApp, el panel de administración y el portal público.',
          },
          {
            en: 'Passed Google’s OAuth verification for restricted Calendar scopes and led the technical process to become a Meta Tech Provider.',
            es: 'Superé la verificación OAuth de Google para scopes restringidos de Calendar y lideré el proceso técnico para ser Meta Tech Provider.',
          },
        ],
      },
    ],
    tags: ['NestJS', 'React', 'PostgreSQL', 'Payphone'],
  },
  {
    company: 'Sismetic',
    location: GYE,
    roles: [
      {
        title: { en: 'Software Technical Lead', es: 'Líder Técnico de Software' },
        start: '2023-06',
        end: '2026-04',
        points: [
          {
            en: 'Set architecture, patterns, conventions and the stack for each project.',
            es: 'Definí arquitectura, patrones, convenciones y el stack de cada proyecto.',
          },
          {
            en: 'Broke user stories into tasks and schedules, and owned pull-request review.',
            es: 'Convertí historias de usuario en tareas y cronogramas, y gestioné la revisión de pull requests.',
          },
          {
            en: 'CI/CD on Azure DevOps pipelines; shared libraries on the private NuGet feed.',
            es: 'CI/CD con pipelines de Azure DevOps; librerías compartidas en el feed privado de NuGet.',
          },
        ],
      },
      {
        title: { en: 'Software Engineer', es: 'Ingeniero de Software' },
        start: '2019-03',
        end: '2023-05',
        points: [
          {
            en: 'ASP.NET WebForms, MVC and Core MVC apps, .NET desktop apps, and SOAP/REST services (WCF, ASMX).',
            es: 'Apps en ASP.NET WebForms, MVC y Core MVC, apps de escritorio .NET y servicios SOAP/REST (WCF, ASMX).',
          },
          {
            en: 'Express APIs, Vue and Nuxt.js SPAs, Laravel, nopCommerce plugins and Dynamics AX 2012.',
            es: 'APIs con Express, SPAs con Vue y Nuxt.js, Laravel, plugins de nopCommerce y Dynamics AX 2012.',
          },
        ],
      },
    ],
    tags: ['.NET', 'Azure', 'Node.js', 'Vue'],
  },
  {
    company: 'Grupo Mavesa',
    location: EC,
    roles: [
      {
        title: { en: 'Development Intern', es: 'Pasante de Desarrollo' },
        start: '2018-08',
        end: '2018-11',
        points: [
          {
            en: 'Oracle BI reports and dashboards, JD Edwards ERP, bulk data loads and requirements gathering.',
            es: 'Reportes y dashboards en Oracle BI, ERP JD Edwards, cargas masivas y levantamiento de requerimientos.',
          },
        ],
      },
    ],
  },
];

export const DEGREE = {
  school: 'Universidad Politécnica Salesiana del Ecuador',
  title: { en: 'Systems Engineering', es: 'Ingeniería de Sistemas' },
  start: '2016',
  end: '2021',
};

export const PUBLICATION = {
  title: 'How to use local authentication with Azure AD Microsoft Entra (including Microsoft Graph) in .NET 8',
  where: 'Medium',
  date: '2024-05',
  href: 'https://medium.com/@dom.alva1995/combine-custom-local-authentication-with-microsoft-entra-including-microsoft-graph-in-web-app-1d96715d7645',
};
