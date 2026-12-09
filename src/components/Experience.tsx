import React from 'react';
import { motion } from 'framer-motion';
import { useReducedMotion } from '../hooks/useReducedMotion';
import { usePreferences } from '../context/preferences';
import { EXPERIENCE, type ExperienceItem, type Role } from '../data/experience';
import { Section, SectionHeader, Tag } from './ui/primitives';

const EASE = [0.23, 1, 0.32, 1] as const;

const fmt = (ym: string, locale: string) => {
  const [y, m] = ym.split('-').map(Number);
  return new Intl.DateTimeFormat(locale === 'es' ? 'es-EC' : 'en-US', { month: 'short', year: 'numeric', timeZone: 'UTC' })
    .format(new Date(Date.UTC(y, m - 1, 1)))
    .replace('.', '');
};

const RoleBlock: React.FC<{ role: Role; first: boolean; last: boolean; multi: boolean }> = ({ role, first, last, multi }) => {
  const { t, locale } = usePreferences();
  const current = !role.end;
  return (
    <div className={`relative ${multi ? 'pl-6' : ''} ${last ? '' : 'pb-7'}`}>
      {multi && (
        <>
          {/* Progression rail inside the company */}
          {!last && <span aria-hidden className="absolute top-3 bottom-0 left-[3px] w-px bg-line-strong" />}
          <span
            aria-hidden
            className={`absolute top-[7px] left-0 h-[7px] w-[7px] rounded-full ${first ? 'bg-fg' : 'border border-line-strong bg-bg'}`}
          />
        </>
      )}
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <h4 className="text-[17px] font-medium tracking-tight text-fg">{role.title[locale]}</h4>
        <p className="font-mono text-xs text-fg-subtle tabular-nums">
          {fmt(role.start, locale)} — {current ? <span className="text-accent">{t('experience.present')}</span> : fmt(role.end!, locale)}
        </p>
      </div>
      {role.points.length > 0 && (
        <ul className="mt-3 space-y-2 text-[15px] leading-7 text-fg-muted">
          {role.points.map((p, i) => (
            <li key={i} className="relative pl-4">
              <span aria-hidden className="absolute top-[0.8em] left-0 h-px w-2 bg-line-strong" />
              {p[locale]}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

const CompanyRow: React.FC<{ item: ExperienceItem; index: number }> = ({ item, index }) => {
  const { locale } = usePreferences();
  const reduce = useReducedMotion();
  const current = item.roles.some((r) => !r.end);
  const multi = item.roles.length > 1;

  return (
    <motion.li
      initial={reduce ? false : { opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '0px 0px -60px 0px' }}
      transition={{ duration: 0.6, ease: EASE, delay: index * 0.05 }}
      className="group grid grid-cols-1 gap-4 border-t border-line py-9 first:border-t-0 md:grid-cols-12 md:gap-8"
    >
      <div className="md:col-span-4">
        <div className="flex items-center gap-2.5">
          {current ? (
            <span className="relative flex h-2 w-2 shrink-0">
              {!reduce && <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-accent opacity-50" />}
              <span className="relative inline-flex h-2 w-2 rounded-full bg-accent" />
            </span>
          ) : (
            <span aria-hidden className="h-2 w-2 shrink-0 rounded-full border border-line-strong" />
          )}
          <h3 className="text-xl font-semibold tracking-tight text-fg">
            {item.href ? (
              <a href={item.href} target="_blank" rel="noopener noreferrer" className="prose-link">
                {item.company}
              </a>
            ) : (
              item.company
            )}
          </h3>
        </div>
        <p className="mt-1.5 pl-[18px] text-sm text-fg-muted">{item.location[locale]}</p>
        {item.tags && (
          <div className="mt-4 hidden flex-wrap gap-1.5 pl-[18px] md:flex">
            {item.tags.map((tag) => (
              <Tag key={tag}>{tag}</Tag>
            ))}
          </div>
        )}
      </div>
      <div className="pl-[18px] md:col-span-8 md:pl-0">
        {item.roles.map((role, i) => (
          <RoleBlock key={role.start} role={role} first={i === 0} last={i === item.roles.length - 1} multi={multi} />
        ))}
      </div>
    </motion.li>
  );
};

const Experience: React.FC<{ className?: string }> = ({ className = '' }) => {
  const { t } = usePreferences();
  return (
    <Section id="experience" className={className}>
      <SectionHeader title={t('experience.title')} description={t('experience.desc')} />
      <ol className="border-y border-line">
        {EXPERIENCE.map((item, i) => (
          <CompanyRow key={item.company} item={item} index={i} />
        ))}
      </ol>
    </Section>
  );
};

export default Experience;
