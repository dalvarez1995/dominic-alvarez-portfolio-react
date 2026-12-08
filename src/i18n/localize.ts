import type { PortfolioConfig } from '../types/portfolio.types';
import type { Locale } from './ui';
import { esContent, esProjects } from './content.es';

type Obj = Record<string, unknown>;
const isObj = (v: unknown): v is Obj => typeof v === 'object' && v !== null && !Array.isArray(v);

/** Deep merge where arrays in `source` replace arrays in `target`. */
function merge<T>(target: T, source: unknown): T {
  if (!isObj(target) || !isObj(source)) return (source ?? target) as T;
  const out: Obj = { ...target };
  for (const [k, v] of Object.entries(source)) {
    out[k] = isObj(v) && isObj(out[k]) ? merge(out[k], v) : v;
  }
  return out as T;
}

export function localizeConfig(base: PortfolioConfig, locale: Locale): PortfolioConfig {
  if (locale === 'en') return base;
  const merged = merge(base, esContent);
  merged.projects = {
    ...merged.projects,
    featured: base.projects.featured.map((p) => {
      const o = esProjects[p.id];
      if (!o) return p;
      return {
        ...p,
        ...o,
        features: p.features.map((f, i) => ({ ...f, ...(o.features?.[i] ?? {}) })),
      };
    }),
  };
  return merged;
}
