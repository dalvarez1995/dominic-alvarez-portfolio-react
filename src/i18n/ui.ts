// Interface strings (everything that is not content from portfolio.config.ts)
export type Locale = 'en' | 'es';

export const LOCALES: { code: Locale; label: string; name: string }[] = [
  { code: 'en', label: 'EN', name: 'English' },
  { code: 'es', label: 'ES', name: 'Español' },
];

const en = {
  'nav.cta': "Let's talk",
  'nav.openMenu': 'Open menu',
  'nav.closeMenu': 'Close menu',
  'nav.backToTop': 'Back to top',
  'nav.home': 'back to top',
  'theme.toLight': 'Switch to light theme',
  'theme.toDark': 'Switch to dark theme',
  'lang.label': 'Language',

  'hero.scroll': 'Scroll',
  'hero.stackLabel': 'Tech I work with',

  'about.eyebrow': 'About',
  'about.title': 'Passionate about creating exceptional digital experiences that make a difference.',
  'about.expertise': 'Core expertise',
  'about.basedIn': 'Based in',
  'about.languages': 'Languages',
  'stat.Years Exp': 'Years exp.',
  'stat.Projects': 'Projects',
  'stat.Certificates': 'Certificates',
  'level.Native': 'Native',
  'level.B2': 'Upper-intermediate · B2',
  'level.C1': 'Advanced · C1',
  'level.C2': 'Proficient · C2',
  'level.B1': 'Intermediate · B1',

  'projects.eyebrow': 'Work',
  'projects.founder': 'Founder',
  'projects.responsibilities': 'Key responsibilities',
  'projects.live': 'Live in production',
  'projects.whatsNew': "What's new",
  'projects.fullscreen': 'View full screen',
  'projects.openGallery': 'Open gallery',
  'projects.type.personal': 'Personal project',
  'projects.type.freelance': 'Freelance',
  'projects.type.enterprise': 'Enterprise',
  'projects.link.github': 'Source code',
  'projects.link.demo': 'Visit live site',
  'projects.link.case-study': 'Case study',
  'projects.close': 'Close',
  'projects.prev': 'Previous',
  'projects.next': 'Next',

  'edu.eyebrow': 'Education',
  'edu.stat.total': 'Total credentials',
  'edu.stat.partners': 'Leading partners',
  'edu.stat.years': 'Years learning',
  'edu.specs.title': 'Professional specializations',
  'edu.specs.desc': 'Comprehensive professional certificate programs demonstrating expertise in complete technology stacks.',
  'edu.specs.badge': 'Professional Certificate',
  'edu.courses.title': 'Course certifications',
  'edu.courses.desc': 'Individual course completions spanning various technologies and methodologies.',
  'edu.search': 'Search certifications…',
  'edu.all': 'All',
  'edu.filterBy': 'Filter by partner',
  'edu.empty.title': 'No certifications found',
  'edu.empty.desc': 'Try adjusting your search or filter criteria.',
  'edu.error': 'Unable to load certifications',
  'edu.verify': 'Verify',
  'edu.verifyOn': 'Verify on {provider}',
  'edu.showAll': 'Show all {count} certifications',
  'edu.showLess': 'Show less',

  'contact.eyebrow': 'Get in touch',
  'contact.title': "Let's create something extraordinary",
  'contact.desc':
    "Whether you need a full-stack web application, technical leadership, or digital transformation consulting, I'm here to help turn your vision into reality.",
  'contact.lead': "Ready to bring your ideas to life? Let's discuss your next project and create something amazing together.",
  'contact.send': 'Send email',
  'contact.copy': 'Copy address',
  'contact.copied': 'Copied',
  'contact.linkedin': 'Connect on LinkedIn',

  'footer.rights': 'All rights reserved.',
  'footer.built': 'Designed & built by Dominic Alvarez',
  'footer.role': 'Software Technical Lead & Founder',
  'footer.localTime': 'local time',
};

export type UIKey = keyof typeof en;

const es: Record<UIKey, string> = {
  'nav.cta': 'Hablemos',
  'nav.openMenu': 'Abrir menú',
  'nav.closeMenu': 'Cerrar menú',
  'nav.backToTop': 'Volver arriba',
  'nav.home': 'volver al inicio',
  'theme.toLight': 'Cambiar a tema claro',
  'theme.toDark': 'Cambiar a tema oscuro',
  'lang.label': 'Idioma',

  'hero.scroll': 'Desliza',
  'hero.stackLabel': 'Tecnologías con las que trabajo',

  'about.eyebrow': 'Sobre mí',
  'about.title': 'Me apasiona crear experiencias digitales excepcionales que marquen la diferencia.',
  'about.expertise': 'Especialidades',
  'about.basedIn': 'Ubicación',
  'about.languages': 'Idiomas',
  'stat.Years Exp': 'Años de exp.',
  'stat.Projects': 'Proyectos',
  'stat.Certificates': 'Certificados',
  'level.Native': 'Nativo',
  'level.B2': 'Intermedio alto · B2',
  'level.C1': 'Avanzado · C1',
  'level.C2': 'Dominio · C2',
  'level.B1': 'Intermedio · B1',

  'projects.eyebrow': 'Proyectos',
  'projects.founder': 'Fundador',
  'projects.responsibilities': 'Responsabilidades clave',
  'projects.live': 'En producción',
  'projects.whatsNew': 'Lo nuevo',
  'projects.fullscreen': 'Ver en pantalla completa',
  'projects.openGallery': 'Abrir galería',
  'projects.type.personal': 'Proyecto personal',
  'projects.type.freelance': 'Freelance',
  'projects.type.enterprise': 'Empresarial',
  'projects.link.github': 'Código fuente',
  'projects.link.demo': 'Visitar sitio',
  'projects.link.case-study': 'Caso de estudio',
  'projects.close': 'Cerrar',
  'projects.prev': 'Anterior',
  'projects.next': 'Siguiente',

  'edu.eyebrow': 'Formación',
  'edu.stat.total': 'Credenciales',
  'edu.stat.partners': 'Instituciones',
  'edu.stat.years': 'Años aprendiendo',
  'edu.specs.title': 'Especializaciones profesionales',
  'edu.specs.desc': 'Programas de certificación profesional que demuestran dominio de stacks tecnológicos completos.',
  'edu.specs.badge': 'Certificado profesional',
  'edu.courses.title': 'Certificaciones de cursos',
  'edu.courses.desc': 'Cursos completados en distintas tecnologías y metodologías.',
  'edu.search': 'Buscar certificaciones…',
  'edu.all': 'Todas',
  'edu.filterBy': 'Filtrar por institución',
  'edu.empty.title': 'No se encontraron certificaciones',
  'edu.empty.desc': 'Prueba con otra búsqueda o filtro.',
  'edu.error': 'No se pudieron cargar las certificaciones',
  'edu.verify': 'Verificar',
  'edu.verifyOn': 'Verificar en {provider}',
  'edu.showAll': 'Ver las {count} certificaciones',
  'edu.showLess': 'Ver menos',

  'contact.eyebrow': 'Contacto',
  'contact.title': 'Creemos algo extraordinario',
  'contact.desc':
    'Ya sea que necesites una aplicación web full-stack, liderazgo técnico o consultoría en transformación digital, estoy para ayudarte a hacer realidad tu visión.',
  'contact.lead': '¿Listo para dar vida a tus ideas? Conversemos sobre tu próximo proyecto y creemos algo increíble juntos.',
  'contact.send': 'Enviar email',
  'contact.copy': 'Copiar dirección',
  'contact.copied': 'Copiado',
  'contact.linkedin': 'Conectar en LinkedIn',

  'footer.rights': 'Todos los derechos reservados.',
  'footer.built': 'Diseñado y desarrollado por Dominic Alvarez',
  'footer.role': 'Líder Técnico de Software y Fundador',
  'footer.localTime': 'hora local',
};

export const dictionaries: Record<Locale, Record<UIKey, string>> = { en, es };

export const translate = (locale: Locale, key: UIKey | string, vars?: Record<string, string | number>) => {
  const dict = dictionaries[locale] as Record<string, string>;
  let s = dict[key] ?? (en as Record<string, string>)[key] ?? key;
  if (vars) for (const [k, v] of Object.entries(vars)) s = s.replace(`{${k}}`, String(v));
  return s;
};
