import { createContext, useContext } from 'react';
import type { Locale, UIKey } from '../i18n/ui';

export type Theme = 'light' | 'dark';

export interface Preferences {
  theme: Theme;
  /** Toggles the theme; pass the click origin for the circular reveal. */
  toggleTheme: (origin?: { x: number; y: number }) => void;
  locale: Locale;
  setLocale: (l: Locale) => void;
  t: (key: UIKey | string, vars?: Record<string, string | number>) => string;
}

export const PreferencesContext = createContext<Preferences | null>(null);

export const usePreferences = () => {
  const ctx = useContext(PreferencesContext);
  if (!ctx) throw new Error('usePreferences must be used inside <PreferencesProvider>');
  return ctx;
};
