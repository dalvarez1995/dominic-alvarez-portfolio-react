import React, { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import ReactCountryFlag from 'react-country-flag';
import type { StatItem, SkillCategory, LocationInfo, LanguageInfo } from '../types/ui.types';
import type { Certification, Specialization } from '../types/education.types';
import { loadCertifications, loadSpecializations } from '../utils/educationData';
import { getYearsOfExperience } from '../utils/experienceYears';
import { usePreferences } from '../context/preferences';
import { AnimatedNumber, Reveal, Section, SectionHeader, SpotlightCard, Tag } from './ui/primitives';
import { renderInline, staggerChild, staggerParent } from './ui/helpers';

interface AboutProps {
  title?: string;
  description: string[];
  stats: StatItem[];
  skills: SkillCategory[];
  location?: LocationInfo;
  languages?: LanguageInfo[];
  className?: string;
}

const flagStyle = { width: '1.25rem', height: '0.9rem', borderRadius: 2 };

const About: React.FC<AboutProps> = ({ description, stats, skills, location, languages, className = '' }) => {
  const { t } = usePreferences();
  const [allCertifications, setAllCertifications] = useState<Certification[]>([]);
  const [allSpecializations, setAllSpecializations] = useState<Specialization[]>([]);

  useEffect(() => {
    Promise.all([loadCertifications(), loadSpecializations()])
      .then(([certs, specs]) => {
        setAllCertifications(certs);
        setAllSpecializations(specs);
      })
      .catch((error) => console.error('Failed to load certification data:', error));
  }, []);

  // Stats are computed from live data where possible
  const displayStats = useMemo(() => {
    const totalCredentials = allCertifications.length + allSpecializations.length;
    return stats.map((stat) => {
      if (stat.label === 'Certificates' && totalCredentials > 0) return { ...stat, value: String(totalCredentials) };
      if (stat.label === 'Years Exp') return { ...stat, value: `${getYearsOfExperience()}+` };
      return stat;
    });
  }, [allCertifications, allSpecializations, stats]);

  return (
    <Section id="about" className={className}>
      <SectionHeader index="01" eyebrow={t('about.eyebrow')} title={t('about.title')} />

      <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-16">
        {/* Narrative + expertise */}
        <div className="min-w-0 lg:col-span-7">
          <Reveal className="space-y-6 text-lg leading-8 text-fg-muted">
            {description.map((paragraph, i) => (
              <p key={i}>{renderInline(paragraph)}</p>
            ))}
          </Reveal>

          <div className="mt-12">
            <Reveal>
              <h3 className="text-sm font-semibold text-fg">{t('about.expertise')}</h3>
            </Reveal>
            <motion.div
              className="mt-4 divide-y divide-line border-y border-line"
              variants={staggerParent}
              initial="hidden"
              whileInView="show"
              viewport={{ once: true, margin: '0px 0px -40px 0px' }}
            >
              {skills.map((group) => (
                <motion.div
                  key={group.name}
                  variants={staggerChild}
                  className="group grid gap-3 py-5 sm:grid-cols-[180px_1fr] sm:items-center sm:gap-6"
                >
                  <div className="flex items-center gap-3">
                    <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-line bg-card text-fg-muted transition-[color,transform] duration-300 ease-[cubic-bezier(0.23,1,0.32,1)] group-hover:-rotate-6 group-hover:text-accent">
                      <i className={`${group.icon} text-sm`} aria-hidden />
                    </span>
                    <span className="text-sm font-medium text-fg">{group.name}</span>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {group.skills.map((s) => (
                      <Tag key={s}>{s}</Tag>
                    ))}
                  </div>
                </motion.div>
              ))}
            </motion.div>
          </div>
        </div>

        {/* Facts card */}
        <Reveal delay={0.1} className="min-w-0 lg:col-span-5">
          <SpotlightCard innerClassName="p-6 sm:p-8">
            <dl className="grid grid-cols-3 gap-4 border-b border-line pb-8">
              {displayStats.map((stat) => (
                <div key={stat.label}>
                  <dt className="text-xs text-fg-muted">{t(`stat.${stat.label}`)}</dt>
                  <dd className="mt-2 text-[2rem] leading-none font-semibold tracking-tight text-fg">
                    <AnimatedNumber value={stat.value} />
                  </dd>
                </div>
              ))}
            </dl>

            {location && (
              <div className="flex items-center justify-between gap-4 border-b border-line py-6">
                <span className="text-sm text-fg-muted">{t('about.basedIn')}</span>
                <span className="flex items-center gap-2.5 text-sm font-medium text-fg">
                  <ReactCountryFlag countryCode={location.countryCode} svg style={flagStyle} aria-label={location.country} />
                  {location.city ? `${location.city}, ${location.country}` : location.country}
                </span>
              </div>
            )}

            {languages && languages.length > 0 && (
              <div className="pt-6">
                <h3 className="text-sm text-fg-muted">{t('about.languages')}</h3>
                <ul className="mt-4 space-y-5">
                  {languages.map((lang) => (
                    <li key={lang.name}>
                      <div className="flex items-center justify-between gap-3 text-sm">
                        <span className="flex items-center gap-2.5 font-medium text-fg">
                          {lang.countryCode && (
                            <ReactCountryFlag countryCode={lang.countryCode} svg style={flagStyle} aria-label={lang.name} />
                          )}
                          {lang.name}
                        </span>
                        <span className="text-right text-fg-muted">{t(`level.${lang.level}`)}</span>
                      </div>
                      {lang.proficiency !== undefined && (
                        <div
                          className="mt-2.5 h-1 overflow-hidden rounded-full bg-card-muted"
                          role="progressbar"
                          aria-valuenow={lang.proficiency}
                          aria-valuemin={0}
                          aria-valuemax={100}
                          aria-label={lang.name}
                        >
                          <motion.div
                            className="h-full origin-left rounded-full bg-gradient-to-r from-fg-muted to-accent"
                            style={{ width: `${lang.proficiency}%` }}
                            initial={{ scaleX: 0 }}
                            whileInView={{ scaleX: 1 }}
                            viewport={{ once: true }}
                            transition={{ duration: 1.1, ease: [0.23, 1, 0.32, 1], delay: 0.2 }}
                          />
                        </div>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </SpotlightCard>
        </Reveal>
      </div>
    </Section>
  );
};

export default About;
