import React, { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { PreferencesContext, type Theme } from './preferences';
import { translate, type Locale } from '../i18n/ui';
import { pathForLocale } from '../i18n/routes';

const THEME_KEY = 'da-theme';
const LOCALE_KEY = 'da-locale';

const initialTheme = (): Theme => {
  if (typeof window === 'undefined') return 'light';
  const stored = localStorage.getItem(THEME_KEY);
  if (stored === 'light' || stored === 'dark') return stored;
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
};


/** The language the visitor asked for explicitly (?lang= or an earlier choice), if any. */
const requestedLocale = (): Locale | null => {
  const fromUrl = new URLSearchParams(window.location.search).get('lang');
  if (fromUrl === 'es' || fromUrl === 'en') return fromUrl;
  const stored = localStorage.getItem(LOCALE_KEY);
  return stored === 'es' || stored === 'en' ? stored : null;
};

const syncUrl = (l: Locale) => {
  const url = new URL(window.location.href);
  url.searchParams.delete('lang');
  url.pathname = pathForLocale(l);
  window.history.replaceState(window.history.state, '', url);
};

const applyTheme = (theme: Theme) => {
  const root = document.documentElement;
  root.classList.toggle('dark', theme === 'dark');
  document.querySelectorAll('meta[name="theme-color"]').forEach((m) => m.setAttribute('content', theme === 'dark' ? '#08080a' : '#ffffff'));
};

/**
 * `locale` comes from the URL so the first client render matches the prerendered HTML.
 * When hydrating, the theme also starts at the prerender default and is synced right after,
 * before paint (the no-flash script in index.html has already set the right class).
 */
export const PreferencesProvider: React.FC<React.PropsWithChildren<{ locale: Locale; hydrating?: boolean }>> = ({
  children,
  locale: initial,
  hydrating = false,
}) => {
  const [theme, setTheme] = useState<Theme>(() => (hydrating ? 'light' : initialTheme()));
  const [locale, setLocaleState] = useState<Locale>(initial);
  const themeSynced = useRef(false);

  const useIsoLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect;
  useIsoLayoutEffect(() => {
    if (hydrating) setTheme(initialTheme());
    const wanted = requestedLocale();
    if (wanted && wanted !== initial) setLocaleState(wanted);
    if (wanted || window.location.search.includes('lang=')) syncUrl(wanted ?? initial);
  }, []);

  useEffect(() => {
    // The first pass only mirrors what the no-flash script already applied.
    if (!themeSynced.current) {
      themeSynced.current = true;
      if (hydrating) return;
    }
    applyTheme(theme);
  }, [theme, hydrating]);

  useEffect(() => {
    document.documentElement.lang = locale;
  }, [locale]);

  // Follow the OS setting until the visitor picks a theme explicitly
  useEffect(() => {
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const onChange = (e: MediaQueryListEvent) => {
      if (!localStorage.getItem(THEME_KEY)) setTheme(e.matches ? 'dark' : 'light');
    };
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  const toggleTheme = useCallback(
    (origin?: { x: number; y: number }) => {
      const next: Theme = theme === 'dark' ? 'light' : 'dark';
      localStorage.setItem(THEME_KEY, next);

      const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      const doc = document as Document & {
        startViewTransition?: (cb: () => void) => { ready: Promise<void> };
      };
      if (!doc.startViewTransition || reduce) {
        setTheme(next);
        return;
      }

      const x = origin?.x ?? window.innerWidth - 40;
      const y = origin?.y ?? 32;
      const r = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y));

      const transition = doc.startViewTransition(() => {
        flushSync(() => setTheme(next));
        applyTheme(next);
      });
      transition.ready.then(() => {
        document.documentElement.animate(
          { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${r}px at ${x}px ${y}px)`] },
          { duration: 560, easing: 'cubic-bezier(0.65, 0, 0.35, 1)', pseudoElement: '::view-transition-new(root)' }
        );
      });
    },
    [theme]
  );

  const setLocale = useCallback((l: Locale) => {
    localStorage.setItem(LOCALE_KEY, l);
    setLocaleState(l);
    syncUrl(l);
  }, []);

  const t = useCallback(
    (key: string, vars?: Record<string, string | number>) => translate(locale, key, vars),
    [locale]
  );

  const value = useMemo(() => ({ theme, toggleTheme, locale, setLocale, t }), [theme, toggleTheme, locale, setLocale, t]);

  return <PreferencesContext.Provider value={value}>{children}</PreferencesContext.Provider>;
};
