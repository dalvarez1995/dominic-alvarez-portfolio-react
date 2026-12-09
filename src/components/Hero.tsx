import React, { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useMotionTemplate, useMotionValue, useScroll, useSpring, useTransform } from 'framer-motion';
import { useReducedMotion } from '../hooks/useReducedMotion';
import type { HeroButton } from '../types/ui.types';
import { usePortfolioConfig } from '../hooks/usePortfolioConfig';
import { usePreferences } from '../context/preferences';
import { Container, MaskText } from './ui/primitives';
import { buttonClass, renderInline } from './ui/helpers';
import HeroOrbit from './HeroOrbit';
import { BrandFor } from './ui/BrandIcon';

interface HeroProps {
  greeting: string;
  title: string[];
  description: string;
  buttons: HeroButton[];
  availability?: {
    status: boolean;
    text: string;
  };
  backgroundEffects?: boolean;
  scrollIndicator?: boolean;
  className?: string;
}

const KONAMI = ['ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight', 'b', 'a'];
const CONFETTI_EMOJIS = ['⚡', '🚀', '💻', '🛠️', '🔥', '✨', '🎯', '⚙️'];
const EASE = [0.23, 1, 0.32, 1] as const;

const STACK = [
  'React',
  'TypeScript',
  'NestJS',
  'Node.js',
  '.NET',
  'PostgreSQL',
  'Redis',
  'Prisma',
  'React Native',
  'Angular',
  'Azure',
  'AWS',
  'Docker',
  'Tailwind CSS',
];

/** Removes a leading emoji / symbol so the badge reads cleanly next to the status dot. */
const stripLeadingSymbol = (text: string) => text.replace(/^[^\p{L}\p{N}]+/u, '');

const Hero: React.FC<HeroProps> = ({
  greeting,
  title,
  description,
  buttons,
  availability,
  backgroundEffects = true,
  scrollIndicator = true,
  className = '',
}) => {
  const { config } = usePortfolioConfig();
  const { t, locale } = usePreferences();
  const reduce = useReducedMotion();
  const sectionRef = useRef<HTMLElement>(null);
  const [konamiActive, setKonamiActive] = useState(false);
  const [confetti, setConfetti] = useState<{ id: number; x: number; y: number; angle: number; emoji: string }[]>([]);
  const clickCountRef = useRef(0);
  const clickTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const konamiSeqRef = useRef<string[]>([]);

  // Gentle parallax as the hero scrolls away
  const { scrollYProgress } = useScroll({ target: sectionRef, offset: ['start start', 'end start'] });
  const contentY = useTransform(scrollYProgress, [0, 1], [0, reduce ? 0 : 80]);
  const contentOpacity = useTransform(scrollYProgress, [0, 0.8], [1, reduce ? 1 : 0]);
  const visualY = useTransform(scrollYProgress, [0, 1], [0, reduce ? 0 : 140]);

  // Pointer-reactive dot field: the grid lights up in the accent colour around the cursor,
  // trailing it on a spring so it feels like light, not a cursor sticker. Fine pointers only.
  const px = useMotionValue(-1000);
  const py = useMotionValue(-1000);
  const sx = useSpring(px, { stiffness: 140, damping: 22, mass: 0.6 });
  const sy = useSpring(py, { stiffness: 140, damping: 22, mass: 0.6 });
  const fieldMask = useMotionTemplate`radial-gradient(220px circle at ${sx}px ${sy}px, black 0%, rgb(0 0 0 / 0.35) 45%, transparent 100%)`;
  const [pointerActive, setPointerActive] = useState(false);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el || reduce || !window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    const move = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      px.set(e.clientX - r.left);
      py.set(e.clientY - r.top);
      setPointerActive(true);
    };
    const leave = () => setPointerActive(false);
    el.addEventListener('pointermove', move);
    el.addEventListener('pointerleave', leave);
    return () => {
      el.removeEventListener('pointermove', move);
      el.removeEventListener('pointerleave', leave);
    };
  }, [px, py, reduce]);

  // Easter egg: triple-click the heading
  const triggerConfetti = useCallback((e: React.MouseEvent) => {
    clickCountRef.current += 1;
    if (clickTimerRef.current) clearTimeout(clickTimerRef.current);
    clickTimerRef.current = setTimeout(() => {
      clickCountRef.current = 0;
    }, 600);
    if (clickCountRef.current >= 3) {
      clickCountRef.current = 0;
      const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      setConfetti(
        Array.from({ length: 14 }, (_, i) => ({
          id: Date.now() + i,
          x: cx,
          y: cy,
          angle: (i / 14) * 360,
          emoji: CONFETTI_EMOJIS[i % CONFETTI_EMOJIS.length],
        }))
      );
      setTimeout(() => setConfetti([]), 1800);
    }
  }, []);

  useEffect(() => {




    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setKonamiActive(false);
        return;
      }
      konamiSeqRef.current = [...konamiSeqRef.current, e.key.length === 1 ? e.key.toLowerCase() : e.key].slice(-KONAMI.length);
      if (konamiSeqRef.current.join(',') === KONAMI.join(',')) {
        setKonamiActive(true);
        konamiSeqRef.current = [];
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const go = (href: string) => {
    if (href.startsWith('#')) document.querySelector(href)?.scrollIntoView({ behavior: 'smooth' });
    else window.open(href, '_blank', 'noopener,noreferrer');
  };

  const location = config.about.location;
  const social = config.contact.social.filter((s) => s.name !== 'Email');

  const fade = (delay: number) =>
    reduce
      ? {}
      : {
          initial: { opacity: 0, y: 16, filter: 'blur(6px)' },
          animate: { opacity: 1, y: 0, filter: 'blur(0px)' },
          transition: { duration: 0.8, ease: EASE, delay },
        };

  // The intro paragraph is the LCP element: it only rises into place, never starts invisible, so it
  // paints with the prerendered HTML instead of waiting for JavaScript.
  const rise = (delay: number) =>
    reduce ? {} : { initial: { y: 12 }, animate: { y: 0 }, transition: { duration: 0.8, ease: EASE, delay } };

  return (
    <section
      ref={sectionRef}
      id="home"
      className={`grain relative flex flex-col overflow-hidden pt-28 md:min-h-[min(100svh,920px)] md:pt-32 ${className}`}
    >
      {backgroundEffects && (
        <div aria-hidden className="pointer-events-none absolute inset-0">
          <div className="bg-dots absolute inset-0 [mask-image:radial-gradient(ellipse_80%_70%_at_70%_35%,black,transparent)]" />
          {!reduce && (
            <motion.div
              className="bg-dots-accent absolute inset-0 transition-opacity duration-500"
              style={{ maskImage: fieldMask, WebkitMaskImage: fieldMask, opacity: pointerActive ? 1 : 0 }}
            />
          )}
          <div className="absolute -top-48 right-[-15%] h-[560px] w-[760px] rounded-full bg-[radial-gradient(closest-side,rgb(var(--glow)/0.16),transparent)]" />
          <div className="absolute top-1/3 -left-60 h-[420px] w-[520px] rounded-full bg-[radial-gradient(closest-side,rgb(139_92_246/0.08),transparent)]" />
          <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-b from-transparent to-bg" />
        </div>
      )}

      <Container className="relative flex flex-1 items-center">
        <div className="grid w-full grid-cols-1 items-center gap-12 py-8 lg:grid-cols-12 lg:gap-8">
          <motion.div className="min-w-0 lg:col-span-7" style={{ y: contentY, opacity: contentOpacity }}>
            {availability?.status && (
              <motion.div {...fade(0)}>
                <span className="inline-flex h-8 items-center gap-2.5 rounded-full border border-line bg-card/70 pr-3.5 pl-3 text-[13px] font-medium text-fg-muted shadow-card backdrop-blur">
                  <span className="relative flex h-2 w-2">
                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-60" />
                    <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
                  </span>
                  {stripLeadingSymbol(availability.text)}
                </span>
              </motion.div>
            )}

            <h1
              key={locale}
              className="mt-7 text-[2.6rem] leading-[1.04] font-semibold tracking-[-0.04em] text-fg sm:text-6xl lg:text-[4.5rem]"
            >
              {/* Name first for search engines and screen readers; the visible headline is the role. */}
              <span className="sr-only">Dominic Alvarez, </span>
              <span onClick={triggerConfetti} className="block cursor-default select-none" title="👀">
                <MaskText text={greeting} onView={false} delay={0.12} stagger={0.06} />
              </span>
              {title.map((line, i) => (
                <span key={i} className="block">
                  {' '}
                  <MaskText
                    text={line}
                    onView={false}
                    delay={0.32 + i * 0.12}
                    stagger={0.06}
                    wordClassName="text-fg-muted"
                    markLastWord={i === title.length - 1 ? 1.15 : undefined}
                  />
                </span>
              ))}
            </h1>

            <motion.p {...rise(0.45)} key={`d-${locale}`} className="mt-6 max-w-xl text-lg leading-8 text-fg-muted">
              {renderInline(description)}
            </motion.p>

            <motion.div {...fade(0.55)} className="mt-10 flex flex-col gap-3 sm:flex-row">
              {buttons.map((button, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => go(button.href)}
                  className={`${buttonClass(button.type === 'primary' ? 'primary' : 'secondary', 'lg')} group`}
                >
                  {button.text}
                  {button.icon && (
                    <i
                      className={`${button.icon} text-xs transition-transform duration-300 ease-[cubic-bezier(0.23,1,0.32,1)] group-hover:translate-x-1`}
                      aria-hidden
                    />
                  )}
                </button>
              ))}
            </motion.div>

            <motion.div
              {...fade(0.65)}
              className="mt-10 flex flex-wrap items-center gap-x-5 gap-y-3 text-sm text-fg-muted"
            >
              {location && (
                <span className="inline-flex items-center gap-2">
                  <i className="fas fa-location-dot text-fg-subtle" aria-hidden />
                  {location.city ? `${location.city}, ${location.country}` : location.country}
                </span>
              )}
              <span className="hidden h-4 w-px bg-line-strong sm:block" aria-hidden />
              <span className="-ml-2 flex items-center">
                {social.map((s) => (
                  <a
                    key={s.name}
                    href={s.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={s.name}
                    className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-fg-muted transition-[color,background-color,transform] duration-200 hover:bg-card-muted hover:text-fg active:scale-[0.94]"
                  >
                    <i className={`${s.icon} text-base`} aria-hidden />
                  </a>
                ))}
              </span>
            </motion.div>
          </motion.div>

          <motion.div className="relative lg:col-span-5" style={{ y: visualY }} {...fade(0.5)}>
            <HeroOrbit />
          </motion.div>
        </div>
      </Container>

      {/* Tech marquee */}
      <motion.div {...fade(0.8)} className="relative mt-8 border-y border-line bg-bg/60 backdrop-blur md:mt-0">
        <p className="sr-only">{t('hero.stackLabel')}</p>
        <div className="group relative flex overflow-hidden py-5 [mask-image:linear-gradient(90deg,transparent,black_12%,black_88%,transparent)]">
          <div className="flex shrink-0 animate-marquee items-center gap-10 pr-10 [--marquee-duration:45s] group-hover:[animation-play-state:paused]" aria-hidden>
            {[...STACK, ...STACK].map((s, i) => (
              <span key={i} className="flex items-center gap-2.5 font-mono text-[13px] whitespace-nowrap text-fg-subtle transition-colors hover:text-fg">
                <BrandFor label={s} size={16} />
                {s}
              </span>
            ))}
          </div>
        </div>
      </motion.div>

      {scrollIndicator && (
        <button
          type="button"
          onClick={() => go('#about')}
          className="absolute bottom-24 left-1/2 hidden -translate-x-1/2 flex-col [@media(min-height:960px)]:md:flex items-center gap-2 font-mono text-[10px] tracking-[0.2em] text-fg-subtle uppercase transition-colors hover:text-fg"
        >
          {t('hero.scroll')}
          <span className="relative h-8 w-px overflow-hidden bg-line">
            <motion.span
              className="absolute inset-x-0 top-0 h-3 bg-fg"
              animate={reduce ? undefined : { y: ['-100%', '260%'] }}
              transition={{ duration: 1.6, ease: [0.65, 0, 0.35, 1], repeat: Infinity }}
            />
          </span>
        </button>
      )}

      {/* Easter egg: Konami code overlay */}
      <AnimatePresence>
        {konamiActive && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[200] flex items-center justify-center bg-black/80 backdrop-blur-sm"
            onClick={() => setKonamiActive(false)}
          >
            <motion.div
              initial={{ y: -24, opacity: 0, scale: 0.96 }}
              animate={{ y: 0, opacity: 1, scale: 1 }}
              exit={{ y: 24, opacity: 0, scale: 0.96 }}
              transition={{ type: 'spring', stiffness: 260, damping: 22 }}
              onClick={(e) => e.stopPropagation()}
              className="relative mx-4 w-full max-w-md rounded-2xl border border-white/10 bg-ink p-8 shadow-2xl"
            >
              <pre className="mb-6 text-center font-mono text-[11px] leading-tight text-accent-400 select-none">{`
 ██████╗  ██████╗  ███╗   ███╗
 ██╔══██╗██╔═══██╗ ████╗ ████║
 ██║  ██║██║   ██║ ██╔████╔██║
 ██║  ██║██║   ██║ ██║╚██╔╝██║
 ██████╔╝╚██████╔╝ ██║ ╚═╝ ██║
 ╚═════╝  ╚═════╝  ╚═╝     ╚═╝`}</pre>
              <p className="mb-1 text-center font-semibold text-white">You found it. 🎮</p>
              <p className="mb-4 text-center text-sm text-zinc-400">↑↑↓↓←→←→BA — classic.</p>
              <div className="mb-6 space-y-1 rounded-xl bg-white/5 p-4 font-mono text-[11px]">
                <p className="text-accent-300">$ whoami</p>
                <p className="pl-2 text-zinc-300">dominic-alvarez — full-stack engineer, founder, builder.</p>
                <p className="text-accent-300">$ cat stack.txt</p>
                <p className="pl-2 text-zinc-300">NestJS · React 19 · PostgreSQL · Redis · Langfuse · Coolify</p>
                <p className="text-accent-300">$ echo $STATUS</p>
                <p className="pl-2 text-emerald-400">● open to work · building Syncita</p>
              </div>
              <button
                type="button"
                onClick={() => setKonamiActive(false)}
                className="w-full rounded-lg border border-white/15 py-2 font-mono text-sm text-zinc-300 transition-colors hover:bg-white/5"
              >
                [ESC] exit
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Easter egg: triple-click confetti */}
      <AnimatePresence>
        {confetti.map((p) => (
          <motion.div
            key={p.id}
            className="pointer-events-none fixed z-[199] text-lg select-none"
            style={{ left: p.x, top: p.y }}
            initial={{ x: 0, y: 0, opacity: 1, scale: 1 }}
            animate={{
              x: Math.cos((p.angle * Math.PI) / 180) * 120,
              y: Math.sin((p.angle * Math.PI) / 180) * 120,
              opacity: 0,
              scale: 0.4,
            }}
            exit={{ opacity: 0 }}
            transition={{ duration: 1.4, ease: 'easeOut' }}
          >
            {p.emoji}
          </motion.div>
        ))}
      </AnimatePresence>
    </section>
  );
};

export default Hero;
