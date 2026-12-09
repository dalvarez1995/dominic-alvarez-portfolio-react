import type { PortfolioConfig } from '../types/portfolio.types';

// Default configuration (Dominic's portfolio as template)
export const defaultPortfolioConfig: PortfolioConfig = {
  personal: {
    name: "Dominic Alvarez Robles",
    title: "Software Technical Lead & Founder",
    shortDescription: "I architect, build, and ship production SaaS — from multi-tenant backends to mobile apps.",
    availability: {
      status: true,
      text: "🚀 Available for new opportunities"
    }
  },

  contact: {
    email: "dom.alva1995@gmail.com",
    location: "Available Worldwide",
    social: [
      { name: "LinkedIn", url: "https://www.linkedin.com/in/dominic-alvarez-robles-1598a018a", icon: "fab fa-linkedin", color: "#0077b5" },
      { name: "GitHub", url: "https://github.com/dalvarez1995", icon: "fab fa-github", color: "#333" },
      { name: "Email", url: "mailto:dom.alva1995@gmail.com", icon: "fas fa-envelope", color: "#ea4335" },
      { name: "Medium", url: "https://medium.com/@dom.alva1995", icon: "fab fa-medium", color: "#00ab6c" }
    ]
  },

  navigation: [
    { name: "Home", href: "#home", icon: "fas fa-home" },
    { name: "About", href: "#about", icon: "fas fa-user" },
    { name: "Experience", href: "#experience", icon: "fas fa-briefcase" },
    { name: "Projects", href: "#projects", icon: "fas fa-briefcase" },
    { name: "Education", href: "#education", icon: "fas fa-graduation-cap" },
    { name: "Contact", href: "#contact", icon: "fas fa-envelope" }
  ],

  hero: {
    greeting: "Software Technical Lead",
    title: ["Builder & Founder"],
    description: "I architect, build, and ship production SaaS — from multi-tenant backends to mobile apps. Currently founder & creator of [Syncita](https://syncita.app), a production platform built end-to-end.",
    buttons: [
      { text: "View My Work", href: "#projects", type: "primary", icon: "fas fa-arrow-right" },
      { text: "Get In Touch", href: "#contact", type: "secondary", icon: "fas fa-paper-plane" }
    ],
    backgroundEffects: true,
    scrollIndicator: true
  },

  about: {
    description: [
      "Software engineer and technical lead with 7+ years building mission-critical systems. I am Technical Lead for debit payments at Banco Bolivariano and the founder and sole developer of [Syncita](https://syncita.app), a multi-tenant B2B SaaS that automates appointment management.",
      "Much of my work is in payments: integrations for card processors such as Datafast, ISO 8583 messaging, and payment controllers that connect physical POS terminals to web apps over WebSockets on .NET. I design with Clean Architecture, CQRS and DDD across microservices and event-driven systems, set up CI/CD and quality standards, and enjoy mentoring teams. UX certifications help me close the gap between complex engineering and products people can actually use."
    ],
    stats: [
      { value: "7+", label: "Years Exp", description: "Professional experience" },
      { value: "20+", label: "Projects", description: "Completed successfully" },
      { value: "0", label: "Certificates", description: "Professional certifications" } // Will be computed dynamically
    ],
    skills: [
      {
        name: "Frontend Excellence",
        icon: "fas fa-code",
        color: "primary",
        skills: ["React", "Angular", "Vue", "TypeScript", "Blazor"]
      },
      {
        name: "Backend Mastery",
        icon: "fas fa-server",
        color: "accent",
        skills: [".NET Core", "C#", "Node.js", "SQL Server", "Azure", "AWS"]
      },
      {
        name: "Payments & Architecture",
        icon: "fas fa-credit-card",
        color: "accent",
        skills: ["ISO 8583", "POS integration", "WebSockets", "Clean Architecture", "CQRS", "DDD", "Microservices", "Event-driven"]
      },
      {
        name: "AI Engineering",
        icon: "fas fa-wand-magic-sparkles",
        color: "primary",
        skills: ["Claude Code", "MCP", "Vercel AI SDK", "LLM Agents"]
      }
    ],
    location: {
      country: "Ecuador",
      countryCode: "EC", // ISO 3166-1 alpha-2 code for Ecuador
      flag: "🇪🇨", // Fallback emoji
      city: "Guayaquil"
    },
    languages: [
      {
        name: "Spanish",
        level: "Native",
        proficiency: 100,
        countryCode: "ES",
        flag: "🇪🇸"
      },
      {
        name: "English",
        level: "B2", // Upper-intermediate level
        proficiency: 75,
        countryCode: "US",
        flag: "🇺🇸"
      },
    ]
  },

  projects: {
    title: "Featured Projects",
    description: "Enterprise solutions that drive business transformation and innovation",
    featured: [
      {
        id: "syncita",
        title: "Syncita",
        category: "SaaS Platform",
        tagline: "Scheduling and practice management for clinics, aesthetic centers and spas in Ecuador.",
        description: "Bookings, payments and electronic invoicing in one product, built end to end as a NestJS 11 API and a React 19 web client.",
        logo: "/images/syncita/syncita-logo-dark.webp",
        flagship: true,
        capabilities: [
          { icon: "fab fa-whatsapp", title: "WhatsApp AI agent", description: "Books, confirms and reschedules on Meta’s Cloud API, with handoff to a person." },
          { icon: "fas fa-microchip", title: "Multi-LLM, fully traced", description: "Vercel AI SDK across Anthropic, OpenAI, Google and Groq, traced in Langfuse." },
          { icon: "fas fa-file-invoice", title: "SRI e-invoicing", description: "XAdES-BES-signed invoices and credit notes, with an emission point per location." },
          { icon: "fas fa-credit-card", title: "Payphone payments", description: "Subscriptions, payment links and debt reminders on WhatsApp, the panel and the portal." },
          { icon: "fas fa-building", title: "Multi-tenant, multi-location", description: "Tenant-scoped data across 100+ models; hours and time zone per location." },
          { icon: "fas fa-shield-halved", title: "Verified integrations", description: "Google OAuth verification for restricted Calendar scopes; Meta Tech Provider." }
        ],
        highlights: [
          { icon: "fas fa-signature", title: "Signatures from the client’s phone", when: "Dec 2026" },
          { icon: "fas fa-link", title: "Debt reminders with a payment link", when: "Dec 2026" },
          { icon: "fas fa-stamp", title: "Loyalty cards in Google & Apple Wallet", when: "Nov 2026" },
          { icon: "fas fa-cube", title: "3D viewer for STL, PLY, OBJ and GLB", when: "Nov 2026" },
          { icon: "fas fa-code-branch", title: "Multiple locations", when: "Oct 2026" }
        ],
        technologies: [
          { name: "NestJS 11", color: "accent" },
          { name: "React 19", color: "accent" },
          { name: "TypeScript", color: "accent" },
          { name: "PostgreSQL", color: "accent" },
          { name: "Prisma", color: "accent" },
          { name: "Redis", color: "accent" },
          { name: "Socket.IO", color: "accent" },
          { name: "Docker", color: "accent" },
          { name: "Coolify", color: "accent" }
        ],
        features: [],
        type: "personal",
        links: [
          { type: "demo", url: "https://syncita.app" }
        ]
      },
      {
        id: "payment-controller",
        title: "Payment Controller",
        category: "Payment Processing · Enterprise",
        description: "Architected a payment orchestration service for Servientrega S.A., managing real-time communication between POS terminals and the corporate web platform. Modular 3-tier architecture: Web App + Web API with WebSocket server + WPF Desktop client.",
        screenshots: [
          "/images/payment-controller/login.webp",
          "/images/payment-controller/dashboard.webp",
          "/images/payment-controller/desktop.webp",
          "/images/payment-controller/transaction.webp"
        ],
        screenshotLabels: [
          "Login screen — secure access for operators and administrators",
          "Dashboard — real-time transaction monitoring across all POS terminals",
          "WPF Desktop client — local agent bridging POS hardware to the web platform",
          "Transaction detail — full audit trail with status, amount, and terminal info"
        ],
        technologies: [
          { name: ".NET 9", color: "accent" },
          { name: "SignalR", color: "primary" },
          { name: "WPF", color: "primary" },
          { name: "WebSocket", color: "primary" },
          { name: "C#", color: "accent" }
        ],
        features: [
          { icon: "fas fa-bolt", title: "Real-time", description: "WebSocket sync", color: "accent" },
          { icon: "fas fa-cube", title: "Modular", description: "3-tier design", color: "accent" },
          { icon: "fas fa-credit-card", title: "POS Bridge", description: "Terminal ↔ Web", color: "accent" },
          { icon: "fas fa-shield", title: "Enterprise", description: "Servientrega scale", color: "accent" }
        ],
        company: {
          name: "Sismetic",
          logo: "/images/sismetic-logo-light.webp",
          description: "Developed as Sismetic collaborator for Servientrega S.A."
        },
        type: "enterprise"
      },
      {
        id: "fast-order-app",
        title: "Fast Order",
        category: "Restaurant POS · Mobile",
        description: "Restaurant order management system: monorepo with React Native 19, Node.js backend, and shared TypeScript library. Optimistic UI, dual-ID system for offline-first flow, and bidirectional mobile↔desktop sync. Built and tested in real restaurant operations.",
        screenshots: [
          "/images/fastorder/login.webp",
          "/images/fastorder/order-tab.webp",
          "/images/fastorder/table-selection.webp",
          "/images/fastorder/split-bill.webp"
        ],
        screenshotLabels: [
          "Login — staff authentication flow",
          "Order tab — real-time item management with optimistic updates",
          "Table selection — restaurant floor plan with live table status",
          "Split bill — flexible payment splitting between multiple customers"
        ],
        technologies: [
          { name: "React Native 19", color: "accent" },
          { name: "Expo", color: "accent" },
          { name: "Node.js", color: "primary" },
          { name: "TypeScript", color: "primary" },
          { name: "Monorepo", color: "primary" }
        ],
        features: [
          { icon: "fas fa-bolt", title: "Optimistic UI", description: "Instant updates", color: "accent" },
          { icon: "fas fa-layer-group", title: "Monorepo", description: "Shared codebase", color: "accent" },
          { icon: "fas fa-mobile-screen", title: "Offline-first", description: "Dual-ID sync", color: "accent" },
          { icon: "fas fa-receipt", title: "Real-world", description: "Production tested", color: "accent" }
        ],
        type: "personal"
      }
    ],
    cta: {
      title: "Ready to Build Something Amazing?",
      description: "Let's collaborate on your next project and create innovative solutions that drive real business impact.",
      buttonText: "Get In Touch"
    }
  },

  education: {
    title: "Education & Certifications",
    description: "Continuous learning and professional development through industry-recognized programs and specialized certifications",
    stats: [], // Stats are now computed automatically from certification and specialization data
    certifications: {
      dataSource: "src/data/certifications.ts", // ✅ TypeScript data with enhanced functionality
      searchEnabled: true,
      filterEnabled: true
    },
    specializations: {
      dataSource: "src/data/specializations.ts" // ✅ TypeScript data with enhanced functionality
    }
  },

  theme: {
    colors: {
      primary: {
        50:  '#f8fafc',
        100: '#f1f5f9',
        200: '#e2e8f0',
        300: '#cbd5e1',
        400: '#94a3b8',
        500: '#64748b',
        600: '#475569',
        700: '#334155',
        800: '#1e293b',
        900: '#0f172a',
        950: '#020617'
      },
      accent: {
        50:  '#ecfeff',
        100: '#cffafe',
        200: '#a5f3fc',
        300: '#67e8f9',
        400: '#22d3ee',
        500: '#06b6d4',
        600: '#0891b2',
        700: '#0e7490',
        800: '#155e75',
        900: '#164e63'
      }
    },
    fonts: {
      display: 'Poppins',
      body: 'Inter'
    },
    animations: true
  },

  seo: {
    title: "Dominic Alvarez — Software Technical Lead & Full-Stack Engineer",
    titleTemplate: "{name} — {role} | Portfolio",
    description: "Portfolio of Dominic Alvarez — Software Technical Lead in payments and fintech, founder of Syncita. .NET, NestJS, React, TypeScript, ISO 8583 and POS payment integrations, Clean Architecture.",
    keywords: ["Dominic Alvarez", "Software Technical Lead", "Full Stack Developer", "Payments", "Fintech", "ISO 8583", ".NET", "NestJS", "React", "TypeScript", "SaaS", "Syncita", "Ecuador"],
    ogImage: "/images/syncita/syncita-og.webp"
  }
};

