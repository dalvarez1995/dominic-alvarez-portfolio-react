import React, { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import type { EducationStat, Certification, Specialization } from '../types/education.types';
import { loadCertifications, loadSpecializations } from '../utils/educationData';
import { getVerificationUrl, getSpecializationVerificationUrl, getProviderInfo } from '../config/verification.config';
import { usePreferences } from '../context/preferences';
import { AnimatedNumber, Reveal, Section, SectionHeader, SpotlightCard } from './ui/primitives';
import { staggerChild, staggerParent } from './ui/helpers';
import { BrandIcon } from './ui/BrandIcon';
import { partnerBrand } from './ui/brands';
import { DEGREE, PUBLICATION } from '../data/experience';

interface EducationProps {
  title: string;
  description: string;
  stats: EducationStat[];
  certifications: {
    dataSource: string;
    searchEnabled: boolean;
    filterEnabled: boolean;
  };
  specializations?: {
    dataSource: string;
  };
  className?: string;
}

const INITIAL_VISIBLE = 8;
const EASE = [0.23, 1, 0.32, 1] as const;

/** Partner logo with a text fallback when the remote image fails to load. */
const PartnerLogo: React.FC<{ name: string; logo?: string }> = ({ name, logo }) => {
  const [failed, setFailed] = useState(false);
  // Known partners get a vector mark in currentColor: Coursera's raster logos (e.g. Google's
  // opaque 160x60 PNG) turn into solid blocks under the dark-mode invert filter.
  const brand = partnerBrand(name);
  if (brand) {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-fg-muted" title={name}>
        <BrandIcon brand={brand} size={13} />
        {name}
      </span>
    );
  }
  if (!logo || failed) return <span className="text-xs font-medium text-fg-muted">{name}</span>;
  return (
    <img
      src={logo}
      alt={name}
      title={name}
      loading="lazy"
      onError={() => setFailed(true)}
      className="h-5 w-auto object-contain dark:brightness-0 dark:invert dark:opacity-80"
    />
  );
};

const Education: React.FC<EducationProps> = ({ title, description, stats, certifications, specializations, className = '' }) => {
  const { t, locale } = usePreferences();
  const [allCertifications, setAllCertifications] = useState<Certification[]>([]);
  const [allSpecializations, setAllSpecializations] = useState<Specialization[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [activeFilter, setActiveFilter] = useState('all');
  const [showAll, setShowAll] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const loadData = async () => {
      try {
        setLoading(true);
        setAllCertifications(await loadCertifications());
        if (specializations) setAllSpecializations(await loadSpecializations());
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to load data');
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, [specializations]);

  const formatDate = (ts: number) =>
    new Date(ts).toLocaleDateString(locale === 'es' ? 'es-EC' : 'en-US', { year: 'numeric', month: 'short' });

  // Stats computed from the data itself
  const displayStats = useMemo(() => {
    if (allCertifications.length === 0 && allSpecializations.length === 0) return stats;
    const partners = new Set<string>();
    allCertifications.forEach((c) => c.partners.forEach((p) => partners.add(p.name)));
    allSpecializations.forEach((s) => s.partnerNames.forEach((p) => partners.add(p)));
    const dates = [...allCertifications, ...allSpecializations].map((x) => x.completionDate);
    const earliest = dates.length ? Math.min(...dates) : Date.now();
    const years = Math.max(1, Math.floor((Date.now() - earliest) / (1000 * 60 * 60 * 24 * 365)));
    return [
      { value: String(allCertifications.length + allSpecializations.length), label: 'edu.stat.total', icon: 'fas fa-certificate', color: '' },
      { value: String(partners.size), label: 'edu.stat.partners', icon: 'fas fa-building-columns', color: '' },
      { value: `${years}+`, label: 'edu.stat.years', icon: 'fas fa-graduation-cap', color: '' },
    ];
  }, [allCertifications, allSpecializations, stats]);

  const partners = useMemo(() => {
    const counts: Record<string, number> = {};
    allCertifications.forEach((c) => c.partners.forEach((p) => (counts[p.name] = (counts[p.name] || 0) + 1)));
    return Object.entries(counts)
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count);
  }, [allCertifications]);

  const partnerLogos = useMemo(() => {
    const map: Record<string, string> = {};
    allCertifications.forEach((c) => c.partners.forEach((p) => (map[p.name] = p.logo)));
    return map;
  }, [allCertifications]);

  const filtered = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return allCertifications.filter((c) => {
      const matchesFilter = activeFilter === 'all' || c.partners.some((p) => p.name === activeFilter);
      const matchesSearch = !q || c.name.toLowerCase().includes(q) || c.partners.some((p) => p.name.toLowerCase().includes(q));
      return matchesFilter && matchesSearch;
    });
  }, [allCertifications, activeFilter, searchTerm]);

  const isFiltering = searchTerm.trim() !== '' || activeFilter !== 'all';
  const expanded = showAll || isFiltering;
  const visible = expanded ? filtered : filtered.slice(0, INITIAL_VISIBLE);
  const canToggle = !isFiltering && filtered.length > INITIAL_VISIBLE;

  const filters = [{ name: 'all', label: t('edu.all'), count: allCertifications.length }, ...partners.map((p) => ({ ...p, label: p.name }))];

  return (
    <Section id="education" className={className}>
      <SectionHeader title={title} description={description} />

      {/* Stats */}
      <Reveal>
        <dl className="grid grid-cols-3 divide-x divide-line overflow-hidden rounded-2xl border border-line bg-card shadow-card">
          {displayStats.map((stat) => (
            <div key={stat.label} className="group relative px-4 py-6 sm:px-8 sm:py-8">
              <span className="absolute top-6 right-6 hidden text-sm text-fg-subtle transition-[color,transform] duration-300 group-hover:-rotate-12 group-hover:text-accent sm:block" aria-hidden>
                <i className={stat.icon} />
              </span>
              <dt className="text-xs text-fg-muted sm:text-sm">{t(stat.label)}</dt>
              <dd className="mt-2 text-3xl leading-none font-semibold tracking-tight text-fg sm:text-[2.5rem]">
                {loading ? <span className="inline-block h-8 w-12 animate-pulse rounded bg-card-muted" /> : <AnimatedNumber value={stat.value} />}
              </dd>
            </div>
          ))}
        </dl>
      </Reveal>

      {/* Degree + writing */}
      <Reveal className="mt-10 grid grid-cols-1 gap-4 md:grid-cols-2">
        <div className="rounded-2xl border border-line bg-card p-6 shadow-card sm:p-7">
          <p className="flex items-center gap-2 font-mono text-[11px] tracking-wide text-fg-subtle uppercase">
            <i className="fas fa-graduation-cap" aria-hidden /> {t('edu.degree')}
          </p>
          <h3 className="mt-4 text-lg font-semibold tracking-tight text-fg">{DEGREE.title[locale]}</h3>
          <p className="mt-1 text-fg-muted">{DEGREE.school}</p>
          <p className="mt-4 font-mono text-xs text-fg-subtle tabular-nums">
            {DEGREE.start} — {DEGREE.end}
          </p>
        </div>
        <a
          href={PUBLICATION.href}
          target="_blank"
          rel="noopener noreferrer"
          className="group rounded-2xl border border-line bg-card p-6 shadow-card transition-[border-color,transform] duration-200 hover:border-line-strong active:scale-[0.99] sm:p-7"
        >
          <p className="flex items-center gap-2 font-mono text-[11px] tracking-wide text-fg-subtle uppercase">
            <i className="fas fa-pen-nib" aria-hidden /> {t('edu.writing')}
          </p>
          <h3 className="mt-4 text-lg leading-snug font-semibold tracking-tight text-fg">{PUBLICATION.title}</h3>
          <p className="mt-4 flex items-center gap-2 text-sm font-medium text-fg-muted group-hover:text-accent">
            <i className="fab fa-medium" aria-hidden /> {t('edu.readOn', { site: PUBLICATION.where })}
            <i className="fas fa-arrow-up-right-from-square text-[10px] transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden />
          </p>
        </a>
      </Reveal>

      {/* Specializations */}
      {allSpecializations.length > 0 && (
        <div className="mt-20">
          <Reveal className="mb-8">
            <h3 className="text-xl font-semibold tracking-tight text-fg">{t('edu.specs.title')}</h3>
            <p className="mt-2 text-fg-muted">{t('edu.specs.desc')}</p>
          </Reveal>

          <motion.div
            className="grid gap-6 md:grid-cols-3"
            variants={staggerParent}
            initial="hidden"
            whileInView="show"
            viewport={{ once: true, margin: '0px 0px -60px 0px' }}
          >
            {allSpecializations.map((spec) => {
              const provider = getProviderInfo(spec.provider || 'coursera');
              return (
                <motion.div key={spec.specializationId} variants={staggerChild} className="h-full">
                  <SpotlightCard className="h-full" innerClassName="flex flex-col p-6">
                    <div className="flex items-center justify-between">
                      <span className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-inverse text-inverse-fg">
                        <i className="fas fa-award text-sm" aria-hidden />
                      </span>
                      <span className="font-mono text-xs text-fg-subtle">{formatDate(spec.completionDate)}</span>
                    </div>
                    <h4 className="mt-6 font-semibold text-fg">{spec.name}</h4>
                    <div className="mt-2 flex flex-wrap items-center gap-2">
                      {spec.partnerNames.map((p) => (
                        <PartnerLogo key={p} name={p} logo={partnerLogos[p]} />
                      ))}
                      <span className="text-xs text-fg-muted">· {t('edu.specs.badge')}</span>
                    </div>
                    {spec.verifyCode && (
                      <a
                        href={getSpecializationVerificationUrl(spec.verifyCode, spec.provider || 'coursera', spec.verificationUrl)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="group mt-auto inline-flex items-center gap-2 pt-6 text-sm font-medium text-fg hover:text-accent"
                      >
                        {t('edu.verifyOn', { provider: provider.displayName })}
                        <i
                          className="fas fa-arrow-up-right-from-square text-[10px] transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                          aria-hidden
                        />
                      </a>
                    )}
                  </SpotlightCard>
                </motion.div>
              );
            })}
          </motion.div>
        </div>
      )}

      {/* Course certifications */}
      <div className="mt-20">
        <Reveal className="mb-6 flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <h3 className="text-xl font-semibold tracking-tight text-fg">{t('edu.courses.title')}</h3>
            <p className="mt-2 text-fg-muted">{t('edu.courses.desc')}</p>
          </div>

          {certifications.searchEnabled && (
            <label className="relative block w-full lg:w-72">
              <span className="sr-only">{t('edu.search')}</span>
              <i className="fas fa-magnifying-glass pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-xs text-fg-subtle" aria-hidden />
              <input
                type="search"
                placeholder={t('edu.search')}
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="h-10 w-full rounded-lg border border-line-strong bg-card pr-3 pl-9 text-sm text-fg transition-[border-color,box-shadow] duration-200 placeholder:text-fg-subtle focus:border-fg focus:shadow-[0_0_0_4px_rgb(var(--glow)/0.12)] focus:outline-none"
              />
            </label>
          )}
        </Reveal>

        {certifications.filterEnabled && partners.length > 1 && (
          <div className="-mx-5 mb-4 overflow-x-auto px-5 sm:mx-0 sm:px-0" role="group" aria-label={t('edu.filterBy')}>
            <div className="flex w-max gap-1">
              {filters.map((f) => {
                const isActive = activeFilter === f.name;
                return (
                  <button
                    key={f.name}
                    type="button"
                    onClick={() => setActiveFilter(f.name)}
                    aria-pressed={isActive}
                    className={`relative isolate inline-flex h-9 items-center gap-1.5 rounded-lg px-3 text-sm font-medium transition-colors duration-200 active:scale-[0.97] ${
                      isActive ? 'text-inverse-fg' : 'text-fg-muted hover:bg-card-muted hover:text-fg'
                    }`}
                  >
                    {isActive && (
                      <motion.span
                        layoutId="edu-filter-pill"
                        className="absolute inset-0 -z-[1] rounded-lg bg-inverse"
                        transition={{ type: 'spring', stiffness: 450, damping: 35 }}
                      />
                    )}
                    {f.label} <span className="text-xs tabular-nums opacity-60">{f.count}</span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        <div className="overflow-hidden rounded-2xl border border-line bg-card shadow-card">
          {loading ? (
            <ul className="divide-y divide-line">
              {Array.from({ length: 5 }).map((_, i) => (
                <li key={i} className="flex items-center gap-4 px-6 py-5">
                  <div className="h-4 w-20 animate-pulse rounded bg-card-muted" />
                  <div className="h-4 flex-1 animate-pulse rounded bg-card-muted" />
                </li>
              ))}
            </ul>
          ) : error ? (
            <div className="px-6 py-16 text-center">
              <p className="font-medium text-fg">{t('edu.error')}</p>
              <p className="mt-1 text-sm text-fg-muted">{error}</p>
            </div>
          ) : filtered.length === 0 ? (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="px-6 py-16 text-center">
              <i className="fas fa-magnifying-glass mb-4 text-xl text-fg-subtle" aria-hidden />
              <p className="font-medium text-fg">{t('edu.empty.title')}</p>
              <p className="mt-1 text-sm text-fg-muted">{t('edu.empty.desc')}</p>
            </motion.div>
          ) : (
            <motion.ul layout className="divide-y divide-line">
              <AnimatePresence initial={false} mode="popLayout">
                {visible.map((cert, i) => {
                  const provider = getProviderInfo(cert.provider || 'coursera');
                  return (
                    <motion.li
                      key={cert.courseId}
                      layout
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0, transition: { duration: 0.35, ease: EASE, delay: Math.min(i, 10) * 0.02 } }}
                      exit={{ opacity: 0, transition: { duration: 0.15 } }}
                      className="group grid grid-cols-[1fr_auto] items-center gap-x-6 gap-y-1 px-5 py-4 transition-colors duration-200 hover:bg-card-muted/60 sm:grid-cols-[112px_1fr_96px_auto] sm:px-6"
                    >
                      <div className="col-span-2 flex items-center gap-2 sm:col-span-1">
                        {cert.partners.map((p) => (
                          <PartnerLogo key={p.name} name={p.name} logo={p.logo} />
                        ))}
                      </div>
                      <p className="text-sm font-medium text-fg">{cert.name}</p>
                      <p className="row-start-3 font-mono text-xs text-fg-subtle sm:row-start-auto">{formatDate(cert.completionDate)}</p>
                      {cert.verifyCode ? (
                        <a
                          href={getVerificationUrl(cert.verifyCode, cert.provider || 'coursera', cert.verificationUrl)}
                          target="_blank"
                          rel="noopener noreferrer"
                          title={`${t('edu.verifyOn', { provider: provider.displayName })} · ${cert.verifyCode}`}
                          className="row-span-2 inline-flex h-8 items-center gap-1.5 rounded-md px-2.5 text-xs font-medium text-fg-muted ring-1 ring-line transition-[color,box-shadow,transform] duration-200 hover:text-fg hover:ring-line-strong active:scale-[0.96] sm:row-span-1"
                        >
                          {t('edu.verify')}
                          <i className="fas fa-arrow-up-right-from-square text-[9px]" aria-hidden />
                        </a>
                      ) : (
                        <span />
                      )}
                    </motion.li>
                  );
                })}
              </AnimatePresence>
            </motion.ul>
          )}
        </div>

        {canToggle && (
          <div className="mt-6 flex justify-center">
            <button
              type="button"
              onClick={() => setShowAll((v) => !v)}
              className="inline-flex h-10 items-center gap-2 rounded-lg border border-line-strong bg-card px-4 text-sm font-medium text-fg transition-[background-color,transform] duration-200 hover:bg-card-muted active:scale-[0.97]"
            >
              {showAll ? t('edu.showLess') : t('edu.showAll', { count: filtered.length })}
              <motion.i
                className="fas fa-chevron-down text-[10px]"
                animate={{ rotate: showAll ? 180 : 0 }}
                transition={{ duration: 0.3, ease: EASE }}
                aria-hidden
              />
            </button>
          </div>
        )}
      </div>
    </Section>
  );
};

export default Education;
