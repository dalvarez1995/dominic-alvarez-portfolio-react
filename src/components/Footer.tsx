import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { usePortfolioConfig } from '../hooks/usePortfolioConfig';
import { usePreferences } from '../context/preferences';
import { Container, Monogram, Rule } from './ui/primitives';
import { LanguageSwitch, ThemeToggle } from './ui/Controls';

const TIME_ZONE = 'America/Guayaquil';

const formatTime = (locale: string) =>
  new Intl.DateTimeFormat(locale === 'es' ? 'es-EC' : 'en-US', {
    hour: '2-digit',
    minute: '2-digit',
    timeZone: TIME_ZONE,
  }).format(new Date());

/** 24h HH:MM in Guayaquil, for the 13:37 easter egg. */
const clock24 = () =>
  new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', hourCycle: 'h23', timeZone: TIME_ZONE }).format(new Date());

/** Live local time in Guayaquil, refreshed every 30s. */
function useLocalTime(locale: string) {
  // Starts empty so the prerendered HTML (built at another time) matches the first client render.
  const [now, setNow] = useState({ time: '', leet: false });
  useEffect(() => {
    const tick = () => setNow({ time: formatTime(locale), leet: clock24() === '13:37' });
    tick();
    const id = setInterval(tick, 30_000);
    return () => clearInterval(id);
  }, [locale]);
  return now;
}

export default function Footer() {
  const { config } = usePortfolioConfig();
  const { t, locale } = usePreferences();
  const { personal, contact, navigation } = config;
  const currentYear = new Date().getFullYear();
  const [showTop, setShowTop] = useState(false);
  const { time, leet } = useLocalTime(locale);
  const location = config.about.location;
  const shortName = personal.name.split(' ').slice(0, 2).join(' ');

  useEffect(() => {
    const onScroll = () => setShowTop(window.scrollY > 800);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const go = (href: string) => document.querySelector(href)?.scrollIntoView({ behavior: 'smooth' });
  const links = navigation.filter((item) => item.href !== '#home');

  return (
    <footer className="relative bg-bg">
      <Container>
        <Rule />
        <div className="grid grid-cols-1 gap-10 py-14 md:grid-cols-12 md:gap-8 md:py-16">
          {/* Identity */}
          <div className="md:col-span-5">
            <div className="flex items-center gap-3">
              <Monogram size={36} />
              <div>
                <p className="text-[15px] font-semibold tracking-tight text-fg">{shortName}</p>
                <p className="text-sm text-fg-muted">{t('footer.role')}</p>
              </div>
            </div>
            {location && (
              <p className="mt-6 flex items-center gap-2 text-sm text-fg-muted">
                <span className="relative flex h-1.5 w-1.5">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-60" />
                  <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-emerald-500" />
                </span>
                <span>
                  {location.city ?? location.country} · {t('footer.localTime')}{' '}
                  <time className="font-medium text-fg tabular-nums">{time}</time>
                  {leet && <span className="ml-1.5 font-mono text-[11px] text-accent">· {locale === 'es' ? 'hora leet' : 'leet o\x27clock'}</span>}
                </span>
              </p>
            )}
          </div>

          {/* Navigation */}
          <nav aria-label="Footer" className="md:col-span-3">
            <ul className="grid grid-cols-2 gap-x-6 gap-y-3 text-sm md:grid-cols-1">
              {links.map((item) => (
                <li key={item.href}>
                  <a
                    href={item.href}
                    onClick={(e) => {
                      e.preventDefault();
                      go(item.href);
                    }}
                    className="text-fg-muted transition-colors duration-200 hover:text-fg"
                  >
                    {item.name}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          {/* Elsewhere + preferences */}
          <div className="flex flex-col gap-5 md:col-span-4 md:items-end">
            <div className="-ml-2.5 flex items-center md:-mr-2.5 md:ml-0">
              {contact.social.map((s) => (
                <a
                  key={s.name}
                  href={s.url}
                  target={s.url.startsWith('mailto:') ? undefined : '_blank'}
                  rel="noopener noreferrer"
                  aria-label={s.name}
                  className="inline-flex h-10 w-10 items-center justify-center rounded-lg text-fg-muted transition-[color,background-color,transform] duration-200 hover:bg-card-muted hover:text-fg active:scale-[0.94]"
                >
                  <i className={`${s.icon} text-base`} aria-hidden />
                </a>
              ))}
            </div>
            <div className="flex items-center gap-2">
              <LanguageSwitch id="lang-footer" />
              <ThemeToggle />
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-2 border-t border-line py-6 text-xs text-fg-subtle sm:flex-row sm:items-center sm:justify-between">
          <p>
            &copy; {currentYear} DomalTech. {t('footer.rights')}
          </p>
          <p className="flex items-center gap-3">
            {t('footer.built')}
            <span aria-hidden title="psst" className="font-mono tracking-[0.2em] text-fg-subtle/40 transition-colors duration-300 hover:text-accent">
              ↑↑↓↓←→←→BA
            </span>
          </p>
        </div>
      </Container>

      <AnimatePresence>
        {showTop && (
          <motion.button
            type="button"
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            initial={{ opacity: 0, y: 8, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.9 }}
            transition={{ duration: 0.25, ease: [0.23, 1, 0.32, 1] }}
            whileTap={{ scale: 0.92 }}
            className="fixed right-5 bottom-5 z-40 inline-flex h-11 w-11 items-center justify-center rounded-full border border-line bg-card/90 text-fg-muted shadow-float backdrop-blur transition-colors hover:text-fg"
            title={t('nav.backToTop')}
            aria-label={t('nav.backToTop')}
          >
            <i className="fas fa-arrow-up text-sm" aria-hidden />
          </motion.button>
        )}
      </AnimatePresence>
    </footer>
  );
}
