import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion, useScroll, useSpring } from 'framer-motion';
import type { NavItem } from '../types/ui.types';
import { Container, Monogram } from './ui/primitives';
import { buttonClass } from './ui/helpers';
import { LanguageSwitch, ThemeToggle } from './ui/Controls';
import { usePreferences } from '../context/preferences';

interface HeaderProps {
  name: string;
  navigation: NavItem[];
  className?: string;
}

const Header: React.FC<HeaderProps> = ({ name, navigation, className = '' }) => {
  const { t } = usePreferences();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [active, setActive] = useState<string>('#home');
  const [hovered, setHovered] = useState<string | null>(null);

  const { scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, { stiffness: 200, damping: 40, restDelta: 0.001 });

  useEffect(() => {
    const onScroll = () => setIsScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Highlight the section currently in view
  useEffect(() => {
    const sections = navigation
      .map((item) => document.querySelector<HTMLElement>(item.href))
      .filter((el): el is HTMLElement => Boolean(el));
    if (sections.length === 0) return;
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) setActive(`#${entry.target.id}`);
        });
      },
      { rootMargin: '-45% 0px -50% 0px' }
    );
    sections.forEach((s) => observer.observe(s));
    return () => observer.disconnect();
  }, [navigation]);

  // Close the mobile menu when the viewport reaches the desktop (md) breakpoint
  useEffect(() => {
    const mq = window.matchMedia('(min-width: 768px)');
    const onChange = (e: MediaQueryListEvent) => {
      if (e.matches) setIsMenuOpen(false);
    };
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  // Lock scroll while the mobile menu is open
  useEffect(() => {
    document.body.style.overflow = isMenuOpen ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [isMenuOpen]);

  const go = (href: string) => {
    setIsMenuOpen(false);
    document.querySelector(href)?.scrollIntoView({ behavior: 'smooth' });
  };

  const links = navigation.filter((item) => item.href !== '#home');
  const shortName = name.split(' ').slice(0, 2).join(' ');

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-[background-color,border-color] duration-300 ${
        isScrolled || isMenuOpen
          ? 'border-b border-line bg-bg/75 backdrop-blur-xl backdrop-saturate-150'
          : 'border-b border-transparent'
      } ${className}`}
    >
      <Container>
        <div className="flex h-16 items-center justify-between gap-4">
          <a
            href="#home"
            onClick={(e) => {
              e.preventDefault();
              go('#home');
            }}
            data-egg="logo"
            className="group -m-1 flex items-center gap-3 rounded-lg p-1"
            aria-label={`${name}, ${t('nav.home')}`}
          >
            <Monogram
              size={32}
              className="transition-transform duration-300 ease-[cubic-bezier(0.23,1,0.32,1)] group-hover:-rotate-6 group-active:scale-95"
            />
            <span className="text-[15px] font-semibold tracking-tight text-fg">{shortName}</span>
          </a>

          <nav className="hidden items-center md:flex" aria-label="Primary" onMouseLeave={() => setHovered(null)}>
            {links.map((item) => {
              const isActive = active === item.href;
              const isHovered = hovered === item.href;
              return (
                <a
                  key={item.href}
                  href={item.href}
                  onMouseEnter={() => setHovered(item.href)}
                  onClick={(e) => {
                    e.preventDefault();
                    go(item.href);
                  }}
                  aria-current={isActive ? 'true' : undefined}
                  className={`relative isolate rounded-md px-3 py-2 text-sm font-medium transition-colors duration-200 ${
                    isActive ? 'text-fg' : 'text-fg-muted hover:text-fg'
                  }`}
                >
                  {isHovered && (
                    <motion.span
                      layoutId="nav-hover"
                      className="absolute inset-0 -z-[1] rounded-md bg-card-muted"
                      transition={{ type: 'spring', stiffness: 500, damping: 40 }}
                    />
                  )}
                  {item.name}
                  {isActive && (
                    <motion.span
                      layoutId="nav-active"
                      className="absolute inset-x-3 -bottom-[13px] h-px bg-fg"
                      transition={{ type: 'spring', stiffness: 500, damping: 40 }}
                    />
                  )}
                </a>
              );
            })}
          </nav>

          <div className="hidden items-center gap-2 md:flex">
            <LanguageSwitch id="lang-desktop" />
            <ThemeToggle />
            <a
              href="#contact"
              onClick={(e) => {
                e.preventDefault();
                go('#contact');
              }}
              className={`${buttonClass('primary')} ml-1 h-9`}
            >
              {t('nav.cta')}
            </a>
          </div>

          <div className="flex items-center gap-1 md:hidden">
            <ThemeToggle />
            <button
              type="button"
              className="inline-flex h-10 w-10 items-center justify-center rounded-lg text-fg transition-transform active:scale-[0.94]"
              onClick={() => setIsMenuOpen((v) => !v)}
              aria-expanded={isMenuOpen}
              aria-controls="mobile-menu"
              aria-label={isMenuOpen ? t('nav.closeMenu') : t('nav.openMenu')}
            >
              <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden>
                <motion.path
                  stroke="currentColor"
                  strokeWidth="1.75"
                  strokeLinecap="round"
                  initial={false}
                  animate={{ d: isMenuOpen ? 'M6 6L18 18' : 'M4 8L20 8' }}
                  transition={{ duration: 0.25, ease: [0.23, 1, 0.32, 1] }}
                />
                <motion.path
                  stroke="currentColor"
                  strokeWidth="1.75"
                  strokeLinecap="round"
                  initial={false}
                  animate={{ d: isMenuOpen ? 'M6 18L18 6' : 'M4 16L20 16' }}
                  transition={{ duration: 0.25, ease: [0.23, 1, 0.32, 1] }}
                />
              </svg>
            </button>
          </div>
        </div>
      </Container>

      {/* Reading progress */}
      <motion.div
        aria-hidden
        className="absolute inset-x-0 bottom-[-1px] h-px origin-left bg-accent"
        style={{ scaleX: progress, opacity: isScrolled ? 1 : 0 }}
      />

      <AnimatePresence>
        {isMenuOpen && (
          <motion.div
            id="mobile-menu"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'calc(100dvh - 64px)' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.3, ease: [0.23, 1, 0.32, 1] }}
            className="overflow-hidden border-t border-line bg-bg md:hidden"
          >
            <Container className="flex h-full flex-col py-4">
              <motion.nav
                className="flex flex-col"
                aria-label="Mobile"
                initial="hidden"
                animate="show"
                variants={{ show: { transition: { staggerChildren: 0.04, delayChildren: 0.05 } } }}
              >
                {navigation.map((item) => (
                  <motion.a
                    key={item.href}
                    href={item.href}
                    variants={{ hidden: { opacity: 0, x: -8 }, show: { opacity: 1, x: 0 } }}
                    onClick={(e) => {
                      e.preventDefault();
                      go(item.href);
                    }}
                    className={`flex h-14 items-center justify-between border-b border-line text-2xl font-medium tracking-tight ${
                      active === item.href ? 'text-fg' : 'text-fg-muted'
                    }`}
                  >
                    {item.name}
                    <i className="fas fa-arrow-right text-sm text-fg-subtle" aria-hidden />
                  </motion.a>
                ))}
              </motion.nav>
              <div className="mt-auto flex items-center justify-between pb-[env(safe-area-inset-bottom)]">
                <LanguageSwitch id="lang-mobile" />
                <a
                  href="#contact"
                  onClick={(e) => {
                    e.preventDefault();
                    go('#contact');
                  }}
                  className={buttonClass('primary')}
                >
                  {t('nav.cta')}
                </a>
              </div>
            </Container>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
};

export default Header;
