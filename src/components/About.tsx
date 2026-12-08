import React, { useEffect, useMemo, useState } from 'react';
import ReactCountryFlag from 'react-country-flag';
import type { StatItem, SkillCategory, LocationInfo, LanguageInfo } from '../types/ui.types';
import type { Certification, Specialization } from '../types/education.types';
import { loadCertifications, loadSpecializations } from '../utils/educationData';
import { getYearsOfExperience } from '../utils/experienceYears';
import { Reveal, Section, SectionHeader, Tag } from './ui/primitives';
import { renderInline } from './ui/helpers';

interface AboutProps {
  title?: string;
  description: string[];
  stats: StatItem[];
  skills: SkillCategory[];
  location?: LocationInfo;
  languages?: LanguageInfo[];
  className?: string;
}

const LEVEL_LABELS: Record<string, string> = {
  Native: 'Native',
  Bilingual: 'Bilingual',
  C2: 'Proficient · C2',
  C1: 'Advanced · C1',
  B2: 'Upper-intermediate · B2',
  B1: 'Intermediate · B1',
  A2: 'Elementary · A2',
  A1: 'Beginner · A1',
};

const About: React.FC<AboutProps> = ({
  title = 'About Me',
  description,
  stats,
  skills,
  location,
  languages,
  className = '',
}) => {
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
    <Section id="about" tone="white" className={className}>
      <SectionHeader
        index="01"
        eyebrow={title}
        title="Passionate about creating exceptional digital experiences that make a difference."
      />

      <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-16">
        {/* Narrative + expertise */}
        <div className="min-w-0 lg:col-span-7">
          <Reveal className="space-y-6 text-lg leading-8 text-zinc-600">
            {description.map((paragraph, i) => (
              <p key={i}>{renderInline(paragraph)}</p>
            ))}
          </Reveal>

          <Reveal delay={0.05} className="mt-12">
            <h3 className="text-sm font-semibold text-zinc-950">Core expertise</h3>
            <div className="mt-4 divide-y divide-zinc-200 border-y border-zinc-200">
              {skills.map((group) => (
                <div key={group.name} className="grid gap-3 py-5 sm:grid-cols-[200px_1fr] sm:items-center sm:gap-6">
                  <div className="flex items-center gap-3">
                    <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-zinc-100 text-zinc-700">
                      <i className={`${group.icon} text-sm`} aria-hidden />
                    </span>
                    <span className="text-sm font-medium text-zinc-900">{group.name}</span>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {group.skills.map((s) => (
                      <Tag key={s}>{s}</Tag>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </Reveal>
        </div>

        {/* Facts card */}
        <Reveal delay={0.1} className="min-w-0 lg:col-span-5">
          <aside className="rounded-2xl border border-zinc-200 bg-zinc-50/60 p-6 sm:p-8">
            <dl className="grid grid-cols-3 gap-4 border-b border-zinc-200 pb-8">
              {displayStats.map((stat) => (
                <div key={stat.label}>
                  <dt className="text-xs text-zinc-500">{stat.label}</dt>
                  <dd className="mt-1 text-3xl font-semibold tracking-tight text-zinc-950 tabular-nums">{stat.value}</dd>
                </div>
              ))}
            </dl>

            {location && (
              <div className="flex items-center justify-between gap-4 border-b border-zinc-200 py-6">
                <span className="text-sm text-zinc-500">Based in</span>
                <span className="flex items-center gap-2.5 text-sm font-medium text-zinc-900">
                  <ReactCountryFlag
                    countryCode={location.countryCode}
                    svg
                    style={{ width: '1.25rem', height: '0.9rem', borderRadius: 2 }}
                    aria-label={`Flag of ${location.country}`}
                  />
                  {location.city ? `${location.city}, ${location.country}` : location.country}
                </span>
              </div>
            )}

            {languages && languages.length > 0 && (
              <div className="pt-6">
                <h3 className="text-sm text-zinc-500">Languages</h3>
                <ul className="mt-4 space-y-4">
                  {languages.map((lang) => (
                    <li key={lang.name}>
                      <div className="flex items-center justify-between text-sm">
                        <span className="flex items-center gap-2.5 font-medium text-zinc-900">
                          {lang.countryCode && (
                            <ReactCountryFlag
                              countryCode={lang.countryCode}
                              svg
                              style={{ width: '1.25rem', height: '0.9rem', borderRadius: 2 }}
                              aria-label={`Flag representing ${lang.name}`}
                            />
                          )}
                          {lang.name}
                        </span>
                        <span className="text-zinc-500">{LEVEL_LABELS[lang.level] ?? lang.level}</span>
                      </div>
                      {lang.proficiency !== undefined && (
                        <div
                          className="mt-2 h-1 overflow-hidden rounded-full bg-zinc-200"
                          role="progressbar"
                          aria-valuenow={lang.proficiency}
                          aria-valuemin={0}
                          aria-valuemax={100}
                          aria-label={`${lang.name} proficiency`}
                        >
                          <div className="h-full rounded-full bg-zinc-900" style={{ width: `${lang.proficiency}%` }} />
                        </div>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </aside>
        </Reveal>
      </div>
    </Section>
  );
};

export default About;
