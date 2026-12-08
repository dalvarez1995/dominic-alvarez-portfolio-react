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
      'Fundador y arquitecto único de Syncita, la plataforma de agendamiento inteligente para negocios de servicios en Ecuador: clínicas, spas, salones, gimnasios y más. Un SaaS en producción que automatiza citas, cobros y recordatorios de punta a punta: un agente de IA en WhatsApp agenda 24/7, las facturas electrónicas autorizadas por el SRI se emiten solas y Payphone procesa los pagos en línea. Monorepo en TypeScript: API en NestJS 11, cliente en React 19, PostgreSQL multi-tenant con Prisma, Redis e infraestructura self-hosted en Coolify.',
    responsibilities: [
      'Arquitecto único y fundador: producto, backend, frontend y DevOps en uno',
      'Agente de IA en WhatsApp sobre la Cloud API de Meta: tool calling con varios proveedores de LLM, traspaso a humano y trazas completas con Langfuse',
      'Facturación electrónica SRI: facturas y notas de crédito firmadas con XAdES-BES por negocio y establecimiento',
      'Pagos con Payphone: suscripciones, periodos de prueba y de gracia, links de pago y recordatorios automáticos de deudas',
      'Aislamiento multi-tenant a nivel de fila en más de 15 módulos, y multi-sede con horarios y zonas horarias por sucursal',
      'Tiempo real con gateways de Socket.IO, tareas programadas y Redis; AWS S3/SES; despliegues self-hosted en Coolify',
      'Sistema de errores tipado de punta a punta con códigos estructurados (backend → registro en frontend)',
    ],
    highlights: [
      { icon: 'fab fa-whatsapp', title: 'Agente IA con traspaso a humano', description: 'Agenda 24/7 por WhatsApp y pasa la conversación al equipo cuando hace falta, con botón de parada de emergencia.', when: 'dic 2026' },
      { icon: 'fas fa-link', title: 'Links de pago y cobro de deudas', description: 'Un link de Payphone por cada saldo pendiente, enviado automáticamente.', when: 'dic 2026' },
      { icon: 'fas fa-stamp', title: 'Fidelización en la billetera', description: 'Tarjetas de sellos como pases de Google y Apple Wallet, check-in con QR y reseñas verificadas.', when: 'nov 2026' },
      { icon: 'fas fa-cube', title: 'Visor clínico 3D', description: 'Modelos STL, PLY, OBJ y GLB, compartidos con laboratorios mediante un PIN.', when: 'nov 2026' },
      { icon: 'fas fa-code-branch', title: 'Multi-sede', description: 'Horarios, zonas horarias, personal, reservas públicas y facturación SRI por sucursal.', when: 'oct 2026' },
    ],
    features: [
      { title: 'Multi-tenant', description: 'Aislamiento por espacio' },
      { title: 'Tiempo real', description: 'Socket.IO + Redis' },
      { title: 'Agentes IA', description: 'Multi-LLM + Langfuse' },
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
