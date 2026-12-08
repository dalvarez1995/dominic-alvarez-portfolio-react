import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { usePortfolioConfig } from '../hooks/usePortfolioConfig';
import { usePreferences } from '../context/preferences';
import { Container, Monogram } from './ui/primitives';
import { LanguageSwitch, ThemeToggle } from './ui/Controls';

export default function Footer() {
  const { config } = usePortfolioConfig();
  const { t } = usePreferences();
  const { personal, contact } = config;
  const currentYear = new Date().getFullYear();
  const [showTop, setShowTop] = useState(false);

  useEffect(() => {
    const onScroll = () => setShowTop(window.scrollY > 800);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <footer className="relative overflow-hidden border-t border-line bg-bg">
      <Container>
        <div className="flex flex-col gap-8 py-10 md:flex-row md:items-center md:justify-between">
          <div className="flex items-center gap-3">
            <Monogram size={32} />
            <div className="text-sm">
              <p className="font-medium text-fg">{personal.name}</p>
              <p className="text-xs text-fg-muted">
                &copy; {currentYear} DomalTech. {t('footer.rights')}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center">
              {contact.social.map((s) => (
                <a
                  key={s.name}
                  href={s.url}
                  target={s.url.startsWith('mailto:') ? undefined : '_blank'}
                  rel="noopener noreferrer"
                  aria-label={s.name}
                  className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-fg-muted transition-[color,background-color,transform] duration-200 hover:bg-card-muted hover:text-fg active:scale-[0.94]"
                >
                  <i className={`${s.icon} text-base`} aria-hidden />
                </a>
              ))}
            </div>
            <span className="h-5 w-px bg-line" aria-hidden />
            <LanguageSwitch id="lang-footer" />
            <ThemeToggle />
          </div>
        </div>
      </Container>

      {/* Oversized wordmark */}
      <div aria-hidden className="pointer-events-none -mb-[0.22em] select-none">
        <p className="text-center text-[11.5vw] leading-none font-semibold tracking-[-0.06em] whitespace-nowrap text-gradient opacity-[0.07]">
          Dominic Alvarez
        </p>
      </div>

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
