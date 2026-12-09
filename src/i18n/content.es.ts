// Spanish content. Keys mirror portfolio.config.ts; projects are matched by id.
// Anything not listed here falls back to the English config.
import type { PortfolioConfig } from '../types/portfolio.types';
import type { Project } from '../types/project.types';

type ProjectOverride = Partial<Omit<Project, 'features'>> & {
  features?: { title: string; description: string }[];
};

export const esProjects: Record<string, ProjectOverride> = {
  syncita: {
    category: 'Plataforma SaaS',
    tagline: 'Agendamiento y gestión para clínicas, centros de estética y spas en Ecuador.',
    description: 'Citas, cobros y facturación electrónica en un solo producto, construido de punta a punta: una API en NestJS 11 y un cliente web en React 19.',
    capabilities: [
      { icon: 'fab fa-whatsapp', title: 'Agente de IA en WhatsApp', description: 'Agenda, confirma y reprograma sobre la Cloud API de Meta, con traspaso a una persona.' },
      { icon: 'fas fa-microchip', title: 'Multi-LLM con trazas', description: 'Vercel AI SDK con Anthropic, OpenAI, Google y Groq, trazado en Langfuse.' },
      { icon: 'fas fa-file-invoice', title: 'Facturación SRI', description: 'Facturas y notas de crédito firmadas con XAdES-BES, con punto de emisión por sede.' },
      { icon: 'fas fa-credit-card', title: 'Pagos con Payphone', description: 'Suscripciones, links de pago y recordatorios de deuda en WhatsApp, el panel y el portal.' },
      { icon: 'fas fa-building', title: 'Multi-tenant y multi-sede', description: 'Datos aislados por tenant en más de 100 modelos; horario y zona horaria por sede.' },
      { icon: 'fas fa-shield-halved', title: 'Integraciones verificadas', description: 'Verificación OAuth de Google para scopes restringidos de Calendar; Meta Tech Provider.' },
    ],
    highlights: [
      { icon: 'fas fa-signature', title: 'Firma desde el celular del cliente', when: 'dic 2026' },
      { icon: 'fas fa-link', title: 'Recordatorios de deuda con link de pago', when: 'dic 2026' },
      { icon: 'fas fa-stamp', title: 'Tarjetas de fidelización en Google y Apple Wallet', when: 'nov 2026' },
      { icon: 'fas fa-cube', title: 'Visor 3D para STL, PLY, OBJ y GLB', when: 'nov 2026' },
      { icon: 'fas fa-code-branch', title: 'Varias sedes', when: 'oct 2026' },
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
    { name: 'Experiencia', href: '#experience', icon: 'fas fa-briefcase' },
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
      'Ingeniero de software y líder técnico con más de 7 años construyendo sistemas de misión crítica. Soy Líder Técnico de Medios de Pago (Débito) en Banco Bolivariano y fundador y único desarrollador de [Syncita](https://syncita.app), un SaaS B2B multi-tenant que automatiza la gestión de citas.',
      'Gran parte de mi trabajo está en medios de pago: integraciones con procesadoras como Datafast, mensajería ISO 8583 y controladores de pago que conectan terminales POS físicos con aplicaciones web mediante WebSockets en .NET. Diseño con Clean Architecture, CQRS y DDD en microservicios y sistemas orientados a eventos, defino CI/CD y estándares de calidad, y disfruto mentorear equipos. Mis certificaciones en UX me ayudan a cerrar la brecha entre la ingeniería compleja y productos que la gente realmente puede usar.',
    ],
    skills: [
      { name: 'Frontend', icon: 'fas fa-code', color: 'primary', skills: ['React', 'Angular', 'Vue', 'TypeScript', 'Blazor'] },
      { name: 'Backend', icon: 'fas fa-server', color: 'accent', skills: ['.NET Core', 'C#', 'Node.js', 'SQL Server', 'Azure', 'AWS'] },
      { name: 'Pagos y arquitectura', icon: 'fas fa-credit-card', color: 'accent', skills: ['ISO 8583', 'Integración POS', 'WebSockets', 'Clean Architecture', 'CQRS', 'DDD', 'Microservicios', 'Event-driven'] },
      { name: 'Ingeniería con IA', icon: 'fas fa-wand-magic-sparkles', color: 'primary', skills: ['Claude Code', 'MCP', 'Vercel AI SDK', 'Agentes LLM'] },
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
