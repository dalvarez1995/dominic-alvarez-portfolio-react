import React, { useEffect, useMemo, useState } from 'react';
import type { EducationStat, Certification, Specialization } from '../types/education.types';
import { loadCertifications, loadSpecializations } from '../utils/educationData';
import { getVerificationUrl, getSpecializationVerificationUrl, getProviderInfo } from '../config/verification.config';
import { Reveal, Section, SectionHeader } from './ui/primitives';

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

const formatDate = (timestamp: number) =>
  new Date(timestamp).toLocaleDateString('en-US', { year: 'numeric', month: 'short' });

/** Partner logo with a text fallback when the remote image fails to load. */
const PartnerLogo: React.FC<{ name: string; logo?: string; className?: string }> = ({ name, logo, className = '' }) => {
  const [failed, setFailed] = useState(false);
  if (!logo || failed) {
    return <span className={`text-xs font-medium text-zinc-500 ${className}`}>{name}</span>;
  }
  return (
    <img
      src={logo}
      alt={name}
      title={name}
      loading="lazy"
      onError={() => setFailed(true)}
      className={`h-5 w-auto object-contain ${className}`}
    />
  );
};

const Education: React.FC<EducationProps> = ({
  title,
  description,
  stats,
  certifications,
  specializations,
  className = '',
}) => {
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
      { value: String(allCertifications.length + allSpecializations.length), label: 'Total credentials', icon: '', color: '' },
      { value: String(partners.size), label: 'Leading partners', icon: '', color: '' },
      { value: `${years}+`, label: 'Years learning', icon: '', color: '' },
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
      const matchesSearch =
        !q || c.name.toLowerCase().includes(q) || c.partners.some((p) => p.name.toLowerCase().includes(q));
      return matchesFilter && matchesSearch;
    });
  }, [allCertifications, activeFilter, searchTerm]);

  const isFiltering = searchTerm.trim() !== '' || activeFilter !== 'all';
  const visible = showAll || isFiltering ? filtered : filtered.slice(0, INITIAL_VISIBLE);
  const hiddenCount = filtered.length - visible.length;

  const chip = (isActive: boolean) =>
    `inline-flex h-9 items-center gap-1.5 rounded-lg px-3 text-sm font-medium transition-colors ${
      isActive ? 'bg-zinc-950 text-white' : 'text-zinc-600 hover:bg-zinc-100 hover:text-zinc-950'
    }`;

  return (
    <Section id="education" tone="white" className={className}>
      <SectionHeader index="03" eyebrow="Education" title={title} description={description} />

      {/* Stats */}
      <Reveal>
        <dl className="grid grid-cols-3 divide-x divide-zinc-200 rounded-2xl border border-zinc-200">
          {displayStats.map((stat) => (
            <div key={stat.label} className="px-4 py-6 sm:px-8 sm:py-8">
              <dt className="text-xs text-zinc-500 sm:text-sm">{stat.label}</dt>
              <dd className="mt-1 text-3xl font-semibold tracking-tight text-zinc-950 tabular-nums sm:text-4xl">
                {loading ? <span className="inline-block h-8 w-12 animate-pulse rounded bg-zinc-100" /> : stat.value}
              </dd>
            </div>
          ))}
        </dl>
      </Reveal>

      {/* Specializations */}
      {allSpecializations.length > 0 && (
        <div className="mt-20">
          <Reveal className="mb-8">
            <h3 className="text-xl font-semibold tracking-tight text-zinc-950">Professional specializations</h3>
            <p className="mt-2 text-zinc-600">
              Comprehensive professional certificate programs demonstrating expertise in complete technology stacks.
            </p>
          </Reveal>

          <div className="grid gap-6 md:grid-cols-3">
            {allSpecializations.map((spec, i) => {
              const provider = getProviderInfo(spec.provider || 'coursera');
              return (
                <Reveal key={spec.specializationId} delay={i * 0.05} as="article" className="h-full">
                  <div className="flex h-full flex-col rounded-2xl border border-zinc-200 bg-white p-6">
                    <div className="flex items-center justify-between">
                      <span className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-zinc-950 text-white">
                        <i className="fas fa-award text-sm" aria-hidden />
                      </span>
                      <span className="font-mono text-xs text-zinc-400">{formatDate(spec.completionDate)}</span>
                    </div>
                    <h4 className="mt-6 font-semibold text-zinc-950">{spec.name}</h4>
                    <div className="mt-2 flex items-center gap-2">
                      {spec.partnerNames.map((p) => (
                        <PartnerLogo key={p} name={p} logo={partnerLogos[p]} />
                      ))}
                      <span className="text-xs text-zinc-500">· Professional Certificate</span>
                    </div>
                    {spec.verifyCode && (
                      <a
                        href={getSpecializationVerificationUrl(spec.verifyCode, spec.provider || 'coursera', spec.verificationUrl)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-auto inline-flex items-center gap-2 pt-6 text-sm font-medium text-zinc-900 hover:text-accent-700"
                      >
                        Verify on {provider.displayName}
                        <i className="fas fa-arrow-up-right-from-square text-[10px]" aria-hidden />
                      </a>
                    )}
                  </div>
                </Reveal>
              );
            })}
          </div>
        </div>
      )}

      {/* Course certifications */}
      <div className="mt-20">
        <Reveal className="mb-8 flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <h3 className="text-xl font-semibold tracking-tight text-zinc-950">Course certifications</h3>
            <p className="mt-2 text-zinc-600">
              Individual course completions spanning various technologies and methodologies.
            </p>
          </div>

          {certifications.searchEnabled && (
            <label className="relative block w-full lg:w-72">
              <span className="sr-only">Search certifications</span>
              <i
                className="fas fa-magnifying-glass pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-xs text-zinc-400"
                aria-hidden
              />
              <input
                type="search"
                placeholder="Search certifications…"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="h-10 w-full rounded-lg border border-zinc-300 bg-white pr-3 pl-9 text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-zinc-950 focus:outline-none"
              />
            </label>
          )}
        </Reveal>

        {certifications.filterEnabled && partners.length > 1 && (
          <div className="mb-4 flex flex-wrap gap-1" role="group" aria-label="Filter by partner">
            <button type="button" className={chip(activeFilter === 'all')} onClick={() => setActiveFilter('all')}>
              All <span className="text-xs opacity-60">{allCertifications.length}</span>
            </button>
            {partners.map((p) => (
              <button
                key={p.name}
                type="button"
                className={chip(activeFilter === p.name)}
                onClick={() => setActiveFilter(p.name)}
              >
                {p.name} <span className="text-xs opacity-60">{p.count}</span>
              </button>
            ))}
          </div>
        )}

        <div className="overflow-hidden rounded-2xl border border-zinc-200">
          {loading ? (
            <ul className="divide-y divide-zinc-200">
              {Array.from({ length: 5 }).map((_, i) => (
                <li key={i} className="flex items-center gap-4 px-6 py-5">
                  <div className="h-4 w-20 animate-pulse rounded bg-zinc-100" />
                  <div className="h-4 flex-1 animate-pulse rounded bg-zinc-100" />
                </li>
              ))}
            </ul>
          ) : error ? (
            <div className="px-6 py-16 text-center">
              <p className="font-medium text-zinc-950">Unable to load certifications</p>
              <p className="mt-1 text-sm text-zinc-500">{error}</p>
            </div>
          ) : filtered.length === 0 ? (
            <div className="px-6 py-16 text-center">
              <p className="font-medium text-zinc-950">No certifications found</p>
              <p className="mt-1 text-sm text-zinc-500">Try adjusting your search or filter criteria.</p>
            </div>
          ) : (
            <ul className="divide-y divide-zinc-200">
              {visible.map((cert) => {
                const provider = getProviderInfo(cert.provider || 'coursera');
                return (
                  <li
                    key={cert.courseId}
                    className="grid grid-cols-[1fr_auto] items-center gap-x-6 gap-y-1 px-5 py-4 transition-colors hover:bg-zinc-50 sm:grid-cols-[112px_1fr_96px_auto] sm:px-6"
                  >
                    <div className="col-span-2 flex items-center gap-2 sm:col-span-1">
                      {cert.partners.map((p) => (
                        <PartnerLogo key={p.name} name={p.name} logo={p.logo} />
                      ))}
                    </div>
                    <p className="text-sm font-medium text-zinc-900">{cert.name}</p>
                    <p className="row-start-3 font-mono text-xs text-zinc-400 sm:row-start-auto">
                      {formatDate(cert.completionDate)}
                    </p>
                    {cert.verifyCode ? (
                      <a
                        href={getVerificationUrl(cert.verifyCode, cert.provider || 'coursera', cert.verificationUrl)}
                        target="_blank"
                        rel="noopener noreferrer"
                        title={`Verify on ${provider.displayName} · ${cert.verifyCode}`}
                        className="row-span-2 inline-flex h-8 items-center gap-1.5 rounded-md px-2.5 text-xs font-medium text-zinc-600 ring-1 ring-zinc-200 transition-colors hover:text-zinc-950 hover:ring-zinc-400 sm:row-span-1"
                      >
                        Verify
                        <i className="fas fa-arrow-up-right-from-square text-[9px]" aria-hidden />
                      </a>
                    ) : (
                      <span />
                    )}
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {hiddenCount > 0 && (
          <div className="mt-6 flex justify-center">
            <button
              type="button"
              onClick={() => setShowAll(true)}
              className="inline-flex h-10 items-center gap-2 rounded-lg border border-zinc-300 bg-white px-4 text-sm font-medium text-zinc-900 transition-colors hover:border-zinc-400 hover:bg-zinc-50"
            >
              Show all {filtered.length} certifications
              <i className="fas fa-chevron-down text-[10px]" aria-hidden />
            </button>
          </div>
        )}
      </div>
    </Section>
  );
};

export default Education;
