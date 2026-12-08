// Spanish content. Keys mirror portfolio.config.ts; projects are matched by id.
// Anything not listed here falls back to the English config.
import type { PortfolioConfig } from '../types/portfolio.types';
import type { Project } from '../types/project.types';

type ProjectOverride = Partial<Omit<Project, 'features'>> & {
  features?: { title: string; description: string }[];
};

export const esProjects: Record<string, ProjectOverride> = {
  syncita: {
    category: 'Plataforma SaaS · Fundador',
    description:
      'Fundador y creador. SaaS multi-tenant para gestión de citas y negocios basados en tratamientos (clínicas, salones, terapeutas). Sistema en producción con clientes reales: monorepo full-stack en TypeScript con API en NestJS, frontend en React 19, base de datos multi-tenant en PostgreSQL, throttling con Redis, integración de agentes de IA con Langfuse e infraestructura self-hosted en Coolify.',
    responsibilities: [
      'Arquitecto único y fundador: producto, backend, frontend y DevOps en uno',
      'Infraestructura cloud en AWS (S3 para almacenamiento, SES para email transaccional) + self-hosted con Coolify',
      'Pagos en línea con Payphone: suscripciones, ciclos de facturación, periodos de prueba y de gracia, e integración de webhooks',
      'Integración de IA: asistente de WhatsApp con agentes LLM que usan herramientas y observabilidad completa con trazas de Langfuse',
      'Arquitectura orientada a eventos en NestJS: colas Bull, jobs en segundo plano, gateways WebSocket y tareas cron',
      'Aislamiento multi-tenant a nivel de fila: más de 15 módulos de negocio con guards de Prisma por tenant',
      'WhatsApp Business API para recordatorios, confirmaciones y respuestas automáticas con IA',
      'Sistema de errores tipado de punta a punta con códigos estructurados (backend → registro en frontend)',
    ],
    features: [
      { title: 'Multi-tenant', description: 'Aislamiento por espacio' },
      { title: 'Tiempo real', description: 'Redis + colas' },
      { title: 'Agentes IA', description: 'Langfuse + ruteo LLM' },
      { title: 'Producción', description: 'Self-hosted, observable' },
    ],
  },
  'payment-controller': {
    category: 'Procesamiento de pagos · Empresarial',
    description:
      'Diseñé un servicio de orquestación de pagos para Servientrega S.A. que gestiona la comunicación en tiempo real entre terminales POS y la plataforma web corporativa. Arquitectura modular de 3 capas: Web App + Web API con servidor WebSocket + cliente de escritorio WPF.',
    screenshotLabels: [
      'Inicio de sesión: acceso seguro para operadores y administradores',
      'Dashboard: monitoreo en tiempo real de transacciones en todos los POS',
      'Cliente de escritorio WPF: agente local que conecta el hardware POS con la plataforma web',
      'Detalle de transacción: auditoría completa con estado, monto y terminal',
    ],
    features: [
      { title: 'Tiempo real', description: 'Sincronía WebSocket' },
      { title: 'Modular', description: 'Diseño en 3 capas' },
      { title: 'Puente POS', description: 'Terminal ↔ Web' },
      { title: 'Empresarial', description: 'Escala Servientrega' },
    ],
    company: {
      name: 'Sismetic',
      logo: '/images/sismetic-logo-light.webp',
      description: 'Desarrollado como colaborador de Sismetic para Servientrega S.A.',
    },
  },
  'fast-order-app': {
    category: 'POS para restaurantes · Móvil',
    description:
      'Sistema de gestión de pedidos para restaurantes: monorepo con React Native 19, backend en Node.js y librería compartida en TypeScript. UI optimista, sistema de doble ID para flujo offline-first y sincronización bidireccional móvil↔escritorio. Construido y probado en la operación real de un restaurante.',
    screenshotLabels: [
      'Inicio de sesión: autenticación del personal',
      'Pedido: gestión de ítems en tiempo real con actualizaciones optimistas',
      'Mesas: plano del restaurante con el estado de cada mesa en vivo',
      'Dividir cuenta: pagos flexibles entre varios clientes',
    ],
    features: [
      { title: 'UI optimista', description: 'Cambios al instante' },
      { title: 'Monorepo', description: 'Código compartido' },
      { title: 'Offline-first', description: 'Sincronía doble ID' },
      { title: 'Mundo real', description: 'Probado en producción' },
    ],
  },
};

export type DeepPartial<T> = { [K in keyof T]?: T[K] extends (infer U)[] ? U[] : T[K] extends object ? DeepPartial<T[K]> : T[K] };

export const esContent: DeepPartial<PortfolioConfig> = {
  personal: {
    title: 'Líder Técnico de Software y Fundador',
    shortDescription: 'Diseño, construyo y lanzo SaaS en producción, desde backends multi-tenant hasta apps móviles.',
    availability: { status: true, text: 'Disponible para nuevas oportunidades' },
  },
  navigation: [
    { name: 'Inicio', href: '#home', icon: 'fas fa-home' },
    { name: 'Sobre mí', href: '#about', icon: 'fas fa-user' },
    { name: 'Proyectos', href: '#projects', icon: 'fas fa-briefcase' },
    { name: 'Formación', href: '#education', icon: 'fas fa-graduation-cap' },
    { name: 'Contacto', href: '#contact', icon: 'fas fa-envelope' },
  ],
  hero: {
    greeting: 'Líder Técnico de Software',
    title: ['Constructor y Fundador'],
    description:
      'Diseño, construyo y lanzo SaaS en producción, desde backends multi-tenant hasta apps móviles. Actualmente soy fundador y creador de [Syncita](https://syncita.app), una plataforma en producción construida de punta a punta.',
    buttons: [
      { text: 'Ver mi trabajo', href: '#projects', type: 'primary', icon: 'fas fa-arrow-right' },
      { text: 'Contáctame', href: '#contact', type: 'secondary', icon: 'fas fa-paper-plane' },
    ],
  },
  about: {
    description: [
      'Líder Técnico de Software con amplia experiencia en desarrollo full-stack empresarial. Hoy construyo [Syncita](https://syncita.app), una plataforma SaaS multi-tenant, como fundador y arquitecto único. Me importa tanto la calidad de la ingeniería como la experiencia del usuario.',
      'En años trabajando con .NET, NestJS, React, React Native y stacks DevOps self-hosted, he liderado migraciones empresariales, sistemas de orquestación de pagos y, ahora, mi propio producto SaaS en producción.',
    ],
    skills: [
      { name: 'Frontend', icon: 'fas fa-code', color: 'primary', skills: ['React', 'Angular', 'Vue', 'TypeScript', 'Blazor'] },
      { name: 'Backend', icon: 'fas fa-server', color: 'accent', skills: ['.NET Core', 'Node.js', 'SQL Server', 'Azure', 'AWS'] },
    ],
    languages: [
      { name: 'Español', level: 'Native', proficiency: 100, countryCode: 'ES', flag: '🇪🇸' },
      { name: 'Inglés', level: 'B2', proficiency: 75, countryCode: 'US', flag: '🇺🇸' },
    ],
  },
  projects: {
    title: 'Proyectos destacados',
    description: 'Soluciones empresariales que impulsan la transformación y la innovación de los negocios',
    cta: {
      title: '¿Construimos algo increíble?',
      description: 'Colaboremos en tu próximo proyecto y creemos soluciones innovadoras con impacto real en tu negocio.',
      buttonText: 'Contáctame',
    },
  },
  education: {
    title: 'Formación y certificaciones',
    description: 'Aprendizaje continuo y desarrollo profesional a través de programas reconocidos y certificaciones especializadas',
  },
};
