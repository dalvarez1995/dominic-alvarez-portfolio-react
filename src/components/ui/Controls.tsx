import React, { useId } from 'react';
import { motion } from 'framer-motion';
import { usePreferences } from '../../context/preferences';
import { LOCALES } from '../../i18n/ui';

const spring = { type: 'spring', stiffness: 380, damping: 30 } as const;

/** Sun ↔ moon morph: the sun's rays retract and a masking circle slides in to carve the crescent. */
export const ThemeToggle: React.FC<{ className?: string }> = ({ className = '' }) => {
  const { theme, toggleTheme, t } = usePreferences();
  const dark = theme === 'dark';
  const maskId = `moon-${useId().replace(/:/g, '')}`;
  return (
    <button
      type="button"
      onClick={(e) => {
        const r = e.currentTarget.getBoundingClientRect();
        toggleTheme({ x: r.left + r.width / 2, y: r.top + r.height / 2 });
      }}
      aria-label={dark ? t('theme.toLight') : t('theme.toDark')}
      title={dark ? t('theme.toLight') : t('theme.toDark')}
      className={`inline-flex h-9 w-9 items-center justify-center rounded-lg text-fg-muted transition-[color,background-color,transform] duration-200 hover:bg-card-muted hover:text-fg active:scale-[0.94] ${className}`}
    >
      <svg viewBox="0 0 24 24" width="18" height="18" fill="none" aria-hidden>
        <mask id={maskId}>
          <rect width="24" height="24" fill="white" />
          <motion.circle
            r="9"
            fill="black"
            initial={false}
            animate={dark ? { cx: 17, cy: 7 } : { cx: 30, cy: -6 }}
            transition={spring}
          />
        </mask>
        <motion.circle
          cx="12"
          cy="12"
          fill="currentColor"
          mask={`url(#${maskId})`}
          initial={false}
          animate={{ r: dark ? 9 : 5 }}
          transition={spring}
        />
        <motion.g
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          initial={false}
          animate={dark ? { opacity: 0, rotate: -45, scale: 0.6 } : { opacity: 1, rotate: 0, scale: 1 }}
          transition={spring}
          style={{ originX: '12px', originY: '12px' }}
        >
          <path d="M12 1.5v2.5M12 20v2.5M4.6 4.6l1.8 1.8M17.6 17.6l1.8 1.8M1.5 12H4M20 12h2.5M4.6 19.4l1.8-1.8M17.6 6.4l1.8-1.8" />
        </motion.g>
      </svg>
    </button>
  );
};

/** EN / ES segmented control with a sliding pill. */
export const LanguageSwitch: React.FC<{ className?: string; id?: string }> = ({ className = '', id = 'lang' }) => {
  const { locale, setLocale, t } = usePreferences();
  return (
    <div
      role="radiogroup"
      aria-label={t('lang.label')}
      className={`relative inline-flex h-9 items-center rounded-lg border border-line bg-card p-0.5 ${className}`}
    >
      {LOCALES.map((l) => {
        const active = l.code === locale;
        return (
          <button
            key={l.code}
            type="button"
            role="radio"
            aria-checked={active}
            title={l.name}
            onClick={() => setLocale(l.code)}
            className={`relative z-[1] h-full rounded-md px-2.5 font-mono text-[11px] font-medium tracking-wider transition-colors duration-200 ${
              active ? 'text-inverse-fg' : 'text-fg-muted hover:text-fg'
            }`}
          >
            {active && (
              <motion.span
                layoutId={`${id}-pill`}
                className="absolute inset-0 -z-[1] rounded-md bg-inverse"
                transition={spring}
              />
            )}
            {l.label}
          </button>
        );
      })}
    </div>
  );
};
