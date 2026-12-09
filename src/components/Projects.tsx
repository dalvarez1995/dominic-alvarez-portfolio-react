import React, { useState, useEffect, useCallback } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useReducedMotion } from '../hooks/useReducedMotion';
import type { Project, ProjectHighlight } from '../types/project.types';
import { usePreferences } from '../context/preferences';
import { Reveal, Section, SectionHeader, SpotlightCard, Tag } from './ui/primitives';
import { buttonClass, staggerChild, staggerParent } from './ui/helpers';

const EASE = [0.23, 1, 0.32, 1] as const;

// ─── Lightbox ────────────────────────────────────────────────────────────────

interface LightboxProps {
  images: string[];
  labels?: string[];
  startIndex: number;
  title: string;
  onClose: () => void;
}

const Lightbox: React.FC<LightboxProps> = ({ images, labels, startIndex, title, onClose }) => {
  const { t } = usePreferences();
  const [[current, dir], setState] = useState<[number, number]>([startIndex, 0]);

  const prev = useCallback(() => setState(([c]) => [(c - 1 + images.length) % images.length, -1]), [images.length]);
  const next = useCallback(() => setState(([c]) => [(c + 1) % images.length, 1]), [images.length]);

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowLeft') prev();
      if (e.key === 'ArrowRight') next();
    };
    window.addEventListener('keydown', handleKey);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', handleKey);
      document.body.style.overflow = '';
    };
  }, [onClose, prev, next]);

  return createPortal(
    <motion.div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/90 backdrop-blur-md"
      onClick={onClose}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.2 }}
      role="dialog"
      aria-modal="true"
      aria-label={title}
    >
      <button
        type="button"
        onClick={onClose}
        className="fixed top-4 right-4 z-[101] flex h-10 items-center gap-2 rounded-full border border-white/15 bg-white/10 px-4 text-sm font-medium text-white backdrop-blur transition-[background-color,transform] hover:bg-white/20 active:scale-[0.96]"
      >
        <i className="fas fa-xmark" aria-hidden />
        {t('projects.close')}
      </button>

      {images.length > 1 && (
        <div className="fixed top-4 left-4 z-[101] rounded-full border border-white/10 bg-black/50 px-3 py-2 font-mono text-xs text-white/70 tabular-nums">
          {current + 1} / {images.length}
        </div>
      )}

      <div className="relative flex h-full w-full flex-col items-center px-4 pt-16 pb-6" onClick={(e) => e.stopPropagation()}>
        <div className="relative flex w-full flex-1 items-center justify-center overflow-hidden">
          <AnimatePresence initial={false} custom={dir} mode="popLayout">
            <motion.img
              key={current}
              src={images[current]}
              alt={labels?.[current] ?? `${title} ${current + 1}`}
              custom={dir}
              initial={{ opacity: 0, x: dir * 60, scale: 0.98 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              exit={{ opacity: 0, x: dir * -60, scale: 0.98 }}
              transition={{ duration: 0.35, ease: EASE }}
              className="max-h-[calc(100vh-150px)] max-w-full rounded-xl object-contain shadow-2xl"
            />
          </AnimatePresence>

          {images.length > 1 && (
            <>
              <button
                type="button"
                onClick={prev}
                className="absolute left-0 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-white/10 text-white backdrop-blur transition-[background-color,transform] hover:bg-white/25 active:scale-[0.94]"
                aria-label={t('projects.prev')}
              >
                <i className="fas fa-chevron-left" aria-hidden />
              </button>
              <button
                type="button"
                onClick={next}
                className="absolute right-0 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-white/10 text-white backdrop-blur transition-[background-color,transform] hover:bg-white/25 active:scale-[0.94]"
                aria-label={t('projects.next')}
              >
                <i className="fas fa-chevron-right" aria-hidden />
              </button>
            </>
          )}
        </div>

        <div className="mt-4 flex shrink-0 flex-col items-center gap-3">
          {labels?.[current] && <p className="max-w-xl text-center text-sm leading-relaxed text-zinc-300">{labels[current]}</p>}
          {images.length > 1 && (
            <div className="flex gap-2">
              {images.map((_, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => setState([i, i > current ? 1 : -1])}
                  aria-label={`${i + 1}`}
                  className={`h-1.5 rounded-full transition-all duration-300 ${i === current ? 'w-6 bg-white' : 'w-1.5 bg-white/30 hover:bg-white/60'}`}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </motion.div>,
    document.body
  );
};

// ─── Projects section ─────────────────────────────────────────────────────────

interface ProjectsProps {
  title: string;
  description: string;
  projects: Project[];
  cta: {
    title: string;
    description: string;
    buttonText: string;
  };
  className?: string;
}

const Projects: React.FC<ProjectsProps> = ({ title, description, projects, cta, className = '' }) => {
  const flagship = projects.find((p) => p.flagship);
  const regularProjects = projects.filter((p) => !p.flagship);

  return (
    <Section id="projects" tone="subtle" className={className}>
      <SectionHeader title={title} description={description} />

      {flagship && <FlagshipCard project={flagship} />}

      <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-2">
        {regularProjects.map((project, i) => (
          <Reveal key={project.id} delay={i * 0.08} className="h-full min-w-0">
            <ProjectCard project={project} />
          </Reveal>
        ))}
      </div>

      {/* CTA */}
      <Reveal className="mt-16">
        <div className="relative overflow-hidden rounded-2xl border border-line bg-card p-8 shadow-card md:p-10">
          <div
            aria-hidden
            className="pointer-events-none absolute -top-24 -right-24 h-64 w-64 rounded-full bg-[radial-gradient(closest-side,rgb(var(--glow)/0.18),transparent)]"
          />
          <div className="relative flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-center">
            <div className="max-w-xl">
              <h3 className="text-xl font-semibold tracking-tight text-fg">{cta.title}</h3>
              <p className="mt-2 text-fg-muted">{cta.description}</p>
            </div>
            <a href="#contact" className={`${buttonClass('primary', 'lg')} group shrink-0`}>
              {cta.buttonText}
              <i
                className="fas fa-arrow-right text-xs transition-transform duration-300 ease-[cubic-bezier(0.23,1,0.32,1)] group-hover:translate-x-1"
                aria-hidden
              />
            </a>
          </div>
        </div>
      </Reveal>
    </Section>
  );
};

// ─── Shared bits ──────────────────────────────────────────────────────────────

const FeatureList: React.FC<{ features: Project['features'] }> = ({ features }) => (
  <motion.dl
    className="grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-line bg-line"
    variants={staggerParent}
    initial="hidden"
    whileInView="show"
    viewport={{ once: true, margin: '0px 0px -40px 0px' }}
  >
    {features.map((f) => (
      <motion.div key={f.icon + f.title} variants={staggerChild} className="group bg-card p-4">
        <dt className="flex items-center gap-2 text-sm font-medium text-fg">
          <i
            className={`${f.icon} w-4 text-center text-xs text-accent transition-transform duration-300 ease-[cubic-bezier(0.23,1,0.32,1)] group-hover:scale-110`}
            aria-hidden
          />
          {f.title}
        </dt>
        <dd className="mt-1 pl-6 text-xs text-fg-muted">{f.description}</dd>
      </motion.div>
    ))}
  </motion.dl>
);

/** Slim dated changelog: one line per shipped capability. */
const WhatsNew: React.FC<{ items: ProjectHighlight[] }> = ({ items }) => {
  const { t } = usePreferences();
  return (
    <section aria-labelledby="whats-new">
      <h4 id="whats-new" className="font-mono text-[11px] tracking-wide text-fg-subtle uppercase">
        {t('projects.whatsNew')}
      </h4>
      <motion.ol
        className="mt-3 divide-y divide-line border-y border-line"
        variants={staggerParent}
        initial="hidden"
        whileInView="show"
        viewport={{ once: true, margin: '0px 0px -40px 0px' }}
      >
        {items.map((h) => (
          <motion.li key={h.title} variants={staggerChild} className="flex items-baseline gap-3 py-2.5 text-sm">
            <i className={`${h.icon} w-4 shrink-0 text-center text-[11px] text-fg-subtle`} aria-hidden />
            <span className="min-w-0 flex-1 leading-5 text-fg-muted">{h.title}</span>
            {h.when && <span className="shrink-0 font-mono text-[11px] text-fg-subtle tabular-nums">{h.when}</span>}
          </motion.li>
        ))}
      </motion.ol>
    </section>
  );
};

const CHAT = {
  en: {
    biz: 'Your clinic',
    status: 'AI assistant · online',
    note: 'Illustrative conversation',
    msgs: [
      { me: false, text: 'Hi! Do you have a facial on Thursday afternoon?' },
      { me: true, text: 'Hi! Thursday I have 3:30 pm or 5:00 pm at the downtown location. Which works for you?' },
      { me: false, text: '3:30 please' },
      { me: true, text: 'Booked: facial, Thu 3:30 pm, downtown. Here is your Payphone link to confirm.', pay: 'Pay with Payphone' },
    ],
  },
  es: {
    biz: 'Tu clínica',
    status: 'Asistente IA · en línea',
    note: 'Conversación ilustrativa',
    msgs: [
      { me: false, text: 'Hola, ¿tienen cita para limpieza facial el jueves en la tarde?' },
      { me: true, text: '¡Hola! El jueves tengo 15:30 o 17:00 en la sede Centro. ¿Cuál prefieres?' },
      { me: false, text: 'A las 15:30 porfa' },
      { me: true, text: 'Listo: limpieza facial, jue 15:30, sede Centro. Te dejo el link de Payphone para confirmar.', pay: 'Pagar con Payphone' },
    ],
  },
} as const;

/** A small WhatsApp-style thread showing what the AI agent actually does: book, then send a payment link. */
const AgentChat: React.FC = () => {
  const { locale } = usePreferences();
  const reduce = useReducedMotion();
  const c = CHAT[locale];
  return (
    <figure className="relative mx-auto w-full max-w-[360px]">
      <div className="overflow-hidden rounded-2xl border border-line bg-card shadow-card">
        <div className="flex items-center gap-3 border-b border-line px-4 py-3">
          <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-emerald-500/15 text-emerald-600 dark:text-emerald-400">
            <i className="fab fa-whatsapp text-sm" aria-hidden />
          </span>
          <div className="min-w-0 leading-tight">
            <p className="text-sm font-medium text-fg">{c.biz}</p>
            <p className="text-[11px] text-fg-subtle">{c.status}</p>
          </div>
        </div>
        <motion.ol
          className="space-y-2 bg-bg-subtle px-3 py-4"
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, margin: '0px 0px -80px 0px' }}
          variants={{ hidden: {}, show: { transition: { staggerChildren: reduce ? 0 : 0.35, delayChildren: 0.15 } } }}
        >
          {c.msgs.map((m, i) => (
            <motion.li
              key={i}
              className={`flex ${m.me ? 'justify-end' : 'justify-start'}`}
              variants={{
                hidden: reduce ? { opacity: 1 } : { opacity: 0, y: 8, scale: 0.97 },
                show: { opacity: 1, y: 0, scale: 1, transition: { duration: 0.35, ease: EASE } },
              }}
              style={{ transformOrigin: m.me ? 'bottom right' : 'bottom left' }}
            >
              <div
                className={`max-w-[82%] rounded-xl px-3 py-2 text-[13px] leading-5 ${
                  m.me
                    ? 'rounded-br-sm bg-emerald-500/12 text-fg ring-1 ring-emerald-500/20'
                    : 'rounded-bl-sm bg-card text-fg ring-1 ring-line'
                }`}
              >
                {m.text}
                {'pay' in m && (
                  <span className="mt-2 flex items-center gap-2 rounded-lg bg-card px-2.5 py-2 text-xs font-medium text-fg ring-1 ring-line">
                    <i className="fas fa-credit-card text-[10px] text-accent" aria-hidden />
                    {m.pay}
                  </span>
                )}
              </div>
            </motion.li>
          ))}
        </motion.ol>
      </div>
      <figcaption className="mt-2 text-center text-[11px] text-fg-subtle">{c.note}</figcaption>
    </figure>
  );
};

// ─── Flagship Card ────────────────────────────────────────────────────────────

const FlagshipCard: React.FC<{ project: Project }> = ({ project }) => {
  const { t } = usePreferences();
  const live = project.links?.find((l) => l.type === 'demo');
  const host = live?.url.replace(/^https?:\/\//, '').replace(/\/$/, '');
  return (
    <Reveal>
      <SpotlightCard className="overflow-hidden">
        <article className="grid grid-cols-1 lg:grid-cols-12">
          {/* Content */}
          <div className="min-w-0 p-6 sm:p-8 lg:col-span-7 lg:p-12">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                {project.logo ? (
                  <h3 className="inline-flex h-10 items-center rounded-lg bg-ink px-3 ring-1 ring-line">
                    <img src={project.logo} alt={project.title} width={218} height={48} className="h-6 w-auto object-contain" />
                  </h3>
                ) : (
                  <h3 className="text-2xl font-semibold tracking-tight text-fg">{project.title}</h3>
                )}
                <span className="text-sm text-balance text-fg-muted">
                  {t('projects.founder')} · {project.category}
                </span>
              </div>
              {live && (
                <a
                  href={live.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`${buttonClass('primary')} group`}
                  aria-label={`${t('projects.live')}: ${host}`}
                >
                  <span className="relative flex h-1.5 w-1.5" aria-hidden>
                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-60 motion-reduce:hidden" />
                    <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-emerald-500" />
                  </span>
                  {host}
                  <i
                    className="fas fa-arrow-up-right-from-square text-[10px] transition-transform duration-300 ease-[cubic-bezier(0.23,1,0.32,1)] group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                    aria-hidden
                  />
                </a>
              )}
            </div>

            {project.tagline && (
              <p className="mt-8 text-[clamp(1.35rem,2.4vw,1.75rem)] leading-tight font-semibold tracking-[-0.02em] text-balance text-fg">
                {project.tagline}
              </p>
            )}
            <p className="mt-4 max-w-xl leading-7 text-fg-muted">{project.description}</p>

            {project.capabilities && (
              <motion.ul
                className="mt-10 grid grid-cols-1 gap-x-8 gap-y-6 sm:grid-cols-2"
                variants={staggerParent}
                initial="hidden"
                whileInView="show"
                viewport={{ once: true, margin: '0px 0px -40px 0px' }}
              >
                {project.capabilities.map((c) => (
                  <motion.li key={c.title} variants={staggerChild} className="flex gap-3">
                    <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-line bg-bg-subtle text-accent">
                      <i className={`${c.icon} text-xs`} aria-hidden />
                    </span>
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-fg">{c.title}</p>
                      <p className="mt-1 text-[13px] leading-5 text-fg-muted">{c.description}</p>
                    </div>
                  </motion.li>
                ))}
              </motion.ul>
            )}

            <div className="mt-10 flex flex-wrap gap-2 border-t border-line pt-6">
              {project.technologies.map((tech) => (
                <Tag key={tech.name}>{tech.name}</Tag>
              ))}
            </div>
          </div>

          {/* Visual */}
          <div className="relative min-w-0 overflow-hidden border-t border-line bg-bg-subtle p-6 sm:p-8 lg:col-span-5 lg:border-t-0 lg:border-l lg:p-10">
            <div aria-hidden className="bg-dots pointer-events-none absolute inset-0 [mask-image:radial-gradient(ellipse_at_center,black,transparent_75%)]" />
            <div className="relative flex flex-col gap-10 lg:sticky lg:top-28">
              <AgentChat />
              {project.highlights && project.highlights.length > 0 && <WhatsNew items={project.highlights} />}
            </div>
          </div>
        </article>
      </SpotlightCard>
    </Reveal>
  );
};

const linkIcon = (type: string) =>
  type === 'github' ? 'fab fa-github' : type === 'demo' ? 'fas fa-arrow-up-right-from-square' : 'fas fa-book-open';

// ─── Regular Project Card ─────────────────────────────────────────────────────

const ProjectCard: React.FC<{ project: Project }> = ({ project }) => {
  const { t } = usePreferences();
  const [activeScreenshot, setActiveScreenshot] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const reduce = useReducedMotion();

  const screenshots = project.screenshots ?? (project.image ? [project.image] : []);
  const labels = project.screenshotLabels;

  return (
    <>
      <SpotlightCard className="h-full overflow-hidden transition-transform duration-500 ease-[cubic-bezier(0.23,1,0.32,1)] hover:-translate-y-1">
        <article className="flex h-full flex-col">
          {screenshots.length > 0 && (
            <div className="border-b border-line bg-card-muted p-4 sm:p-6">
              <motion.div
                initial={reduce ? false : { clipPath: 'inset(14% 10% 14% 10% round 14px)', scale: 0.96 }}
                whileInView={{ clipPath: 'inset(0% 0% 0% 0% round 8px)', scale: 1 }}
                viewport={{ once: true, margin: '0px 0px -15% 0px' }}
                transition={{ duration: 1.1, ease: EASE }}
              >
              <button
                type="button"
                onClick={() => setLightboxOpen(true)}
                className="group relative block aspect-[16/10] w-full cursor-zoom-in overflow-hidden rounded-lg bg-zinc-900 shadow-card ring-1 ring-line"
                aria-label={`${t('projects.openGallery')}: ${project.title}`}
              >
                <AnimatePresence initial={false} mode="popLayout">
                  <motion.img
                    key={screenshots[activeScreenshot]}
                    src={screenshots[activeScreenshot]}
                    alt={labels?.[activeScreenshot] ?? `${project.title} ${activeScreenshot + 1}`}
                    className="absolute inset-0 h-full w-full object-cover object-top transition-transform duration-700 ease-[cubic-bezier(0.23,1,0.32,1)] group-hover:scale-[1.03]"
                    loading="lazy"
                    initial={{ opacity: 0, filter: 'blur(8px)' }}
                    animate={{ opacity: 1, filter: 'blur(0px)' }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.4, ease: EASE }}
                  />
                </AnimatePresence>
                <span className="absolute right-3 bottom-3 inline-flex h-8 translate-y-1 items-center gap-2 rounded-md bg-black/70 px-3 text-xs font-medium text-white opacity-0 backdrop-blur transition-all duration-300 ease-[cubic-bezier(0.23,1,0.32,1)] group-hover:translate-y-0 group-hover:opacity-100">
                  <i className="fas fa-expand text-[10px]" aria-hidden />
                  {t('projects.fullscreen')}
                </span>
              </button>
              </motion.div>

              {screenshots.length > 1 && (
                <div className="mt-4 flex items-center justify-between gap-4">
                  <p className="min-w-0 truncate text-xs text-fg-muted">{labels?.[activeScreenshot]}</p>
                  <div className="flex shrink-0 gap-2">
                    {screenshots.map((src, i) => (
                      <button
                        key={src}
                        type="button"
                        onClick={() => setActiveScreenshot(i)}
                        aria-label={labels?.[i] ?? `${i + 1}`}
                        aria-pressed={i === activeScreenshot}
                        className={`h-8 w-11 overflow-hidden rounded-md ring-1 transition-[opacity,box-shadow,transform] duration-200 active:scale-[0.94] ${
                          i === activeScreenshot ? 'ring-2 ring-fg' : 'opacity-50 ring-line hover:opacity-100'
                        }`}
                      >
                        <img src={src} alt="" className="h-full w-full object-cover object-top" loading="lazy" />
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          <div className="flex flex-1 flex-col p-6 sm:p-8">
            <p className="text-sm text-fg-muted">{project.category}</p>
            <h3 className="mt-1 text-xl font-semibold tracking-tight text-fg">{project.title}</h3>
            <p className="mt-4 leading-7 text-fg-muted">{project.description}</p>

            <div className="mt-6">
              <FeatureList features={project.features} />
            </div>

            <div className="mt-6 flex flex-wrap gap-2">
              {project.technologies.map((tech) => (
                <Tag key={tech.name}>{tech.name}</Tag>
              ))}
            </div>

            <div className="mt-auto pt-8">
              <div className="flex flex-wrap items-center justify-between gap-4 border-t border-line pt-6">
                {project.company ? (
                  <div className="flex items-center gap-3">
                    <span className="inline-flex h-9 shrink-0 items-center rounded-md bg-ink px-3 ring-1 ring-line">
                      <img src={project.company.logo} alt={project.company.name} width={302} height={91} loading="lazy" className="h-5 w-auto object-contain" />
                    </span>
                    <span className="text-xs text-fg-muted">{project.company.description}</span>
                  </div>
                ) : (
                  <span className="inline-flex h-7 items-center rounded-full border border-line px-3 text-xs font-medium text-fg-muted">
                    {t(`projects.type.${project.type}`)}
                  </span>
                )}

                {project.links?.map((link) => (
                  <a
                    key={link.url}
                    href={link.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 text-sm font-medium text-fg hover:text-accent"
                  >
                    {t(`projects.link.${link.type}`)}
                    <i className={`${linkIcon(link.type)} text-xs`} aria-hidden />
                  </a>
                ))}
              </div>
            </div>
          </div>
        </article>
      </SpotlightCard>

      <AnimatePresence>
        {lightboxOpen && screenshots.length > 0 && (
          <Lightbox
            images={screenshots}
            labels={labels}
            startIndex={activeScreenshot}
            title={project.title}
            onClose={() => setLightboxOpen(false)}
          />
        )}
      </AnimatePresence>
    </>
  );
};

export default Projects;
