import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { usePortfolioConfig } from '../hooks/usePortfolioConfig';
import { usePreferences } from '../context/preferences';
import { Reveal, Section, SectionHeader, SpotlightCard } from './ui/primitives';
import { buttonClass, staggerChild, staggerParent } from './ui/helpers';

const EASE = [0.23, 1, 0.32, 1] as const;

export default function Contact() {
  const { config } = usePortfolioConfig();
  const { t } = usePreferences();
  const { contact } = config;
  const [copied, setCopied] = useState(false);

  const linkedin = contact.social.find((s) => s.name === 'LinkedIn');
  const channels = contact.social.filter((s) => s.name !== 'Email');

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(contact.email);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      window.location.href = `mailto:${contact.email}`;
    }
  };

  return (
    <Section id="contact" tone="subtle" className="overflow-hidden">
      <SectionHeader index="04" eyebrow={t('contact.eyebrow')} title={t('contact.title')} description={t('contact.desc')} />

      <Reveal>
        <SpotlightCard className="grain overflow-hidden" innerClassName="grid grid-cols-1 lg:grid-cols-12">
          {/* Decorative beams */}
          <svg
            aria-hidden
            className="pointer-events-none absolute inset-0 h-full w-full text-fg"
            viewBox="0 0 800 400"
            preserveAspectRatio="xMidYMid slice"
          >
            <defs>
              <radialGradient id="contact-glow" cx="15%" cy="0%" r="70%">
                <stop offset="0%" stopColor="var(--accent)" stopOpacity="0.16" />
                <stop offset="100%" stopColor="var(--accent)" stopOpacity="0" />
              </radialGradient>
              <linearGradient id="beam" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="var(--accent)" stopOpacity="0" />
                <stop offset="50%" stopColor="var(--accent)" stopOpacity="0.9" />
                <stop offset="100%" stopColor="var(--accent)" stopOpacity="0" />
              </linearGradient>
            </defs>
            <rect width="800" height="400" fill="url(#contact-glow)" />
            {[0, 1, 2, 3].map((i) => (
              <path
                key={i}
                d={`M-50 ${330 - i * 26} C 200 ${300 - i * 40}, 420 ${360 - i * 10}, 850 ${250 - i * 30}`}
                fill="none"
                stroke="currentColor"
                strokeOpacity="0.07"
              />
            ))}
            <path
              d="M-50 330 C 200 300, 420 360, 850 250"
              fill="none"
              stroke="url(#beam)"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeDasharray="120 1200"
            >
              <animate attributeName="stroke-dashoffset" from="120" to="-1200" dur="6s" repeatCount="indefinite" />
            </path>
            <path
              d="M-50 278 C 200 220, 420 340, 850 190"
              fill="none"
              stroke="url(#beam)"
              strokeWidth="1"
              strokeLinecap="round"
              strokeDasharray="80 1200"
            >
              <animate attributeName="stroke-dashoffset" from="80" to="-1200" dur="8s" begin="-3s" repeatCount="indefinite" />
            </path>
          </svg>

          <div className="relative min-w-0 p-6 sm:p-10 lg:col-span-7 lg:p-12">
            <p className="max-w-md text-sm leading-6 text-fg-muted">{t('contact.lead')}</p>

            <a
              href={`mailto:${contact.email}`}
              className="group mt-5 inline-block text-[1.375rem] leading-tight font-semibold tracking-[-0.03em] [overflow-wrap:anywhere] text-fg min-[400px]:text-2xl sm:text-4xl lg:text-[2.75rem]"
            >
              {contact.email}
              <span className="mt-2 block h-px origin-left scale-x-[0.15] bg-accent transition-transform duration-500 ease-[cubic-bezier(0.23,1,0.32,1)] group-hover:scale-x-100" />
            </a>

            <div className="mt-10 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
              <a href={`mailto:${contact.email}`} className={buttonClass('primary', 'lg')}>
                <i className="far fa-envelope text-sm" aria-hidden />
                {t('contact.send')}
              </a>
              <button type="button" onClick={copyEmail} className={`${buttonClass('secondary', 'lg')} min-w-[11rem]`} aria-live="polite">
                <span className="relative inline-flex h-4 w-4 items-center justify-center">
                  <AnimatePresence mode="popLayout" initial={false}>
                    <motion.i
                      key={copied ? 'check' : 'copy'}
                      className={`fas ${copied ? 'fa-check text-emerald-500' : 'fa-copy'} text-sm`}
                      initial={{ opacity: 0, scale: 0.5, filter: 'blur(4px)' }}
                      animate={{ opacity: 1, scale: 1, filter: 'blur(0px)' }}
                      exit={{ opacity: 0, scale: 0.5, filter: 'blur(4px)' }}
                      transition={{ duration: 0.25, ease: EASE }}
                      aria-hidden
                    />
                  </AnimatePresence>
                </span>
                {copied ? t('contact.copied') : t('contact.copy')}
              </button>
              {linkedin && (
                <a href={linkedin.url} target="_blank" rel="noopener noreferrer" className={buttonClass('ghost', 'lg')}>
                  <i className="fab fa-linkedin-in text-sm" aria-hidden />
                  {t('contact.linkedin')}
                </a>
              )}
            </div>
          </div>

          <div className="relative min-w-0 border-t border-line p-6 sm:p-10 lg:col-span-5 lg:border-t-0 lg:border-l lg:p-12">
            <motion.ul
              className="divide-y divide-line"
              variants={staggerParent}
              initial="hidden"
              whileInView="show"
              viewport={{ once: true }}
            >
              {channels.map((s) => (
                <motion.li key={s.name} variants={staggerChild}>
                  <a
                    href={s.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group flex h-16 items-center gap-4 text-fg-muted transition-colors duration-200 hover:text-fg"
                  >
                    <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-line bg-card transition-transform duration-300 ease-[cubic-bezier(0.23,1,0.32,1)] group-hover:-rotate-6">
                      <i className={`${s.icon} text-base`} aria-hidden />
                    </span>
                    <span className="flex-1 font-medium">{s.name}</span>
                    <i
                      className="fas fa-arrow-right text-xs text-fg-subtle transition-transform duration-300 ease-[cubic-bezier(0.23,1,0.32,1)] group-hover:translate-x-1 group-hover:text-fg"
                      aria-hidden
                    />
                  </a>
                </motion.li>
              ))}
            </motion.ul>
          </div>
        </SpotlightCard>
      </Reveal>
    </Section>
  );
}
