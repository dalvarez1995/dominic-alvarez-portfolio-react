import React, { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import type { HeroButton } from '../types/ui.types';
import { usePortfolioConfig } from '../hooks/usePortfolioConfig';
import { getYearsOfExperience } from '../utils/experienceYears';
import { Container } from './ui/primitives';
import { buttonClass, renderInline } from './ui/helpers';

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
  const reduce = useReducedMotion();
  const [konamiActive, setKonamiActive] = useState(false);
  const [confetti, setConfetti] = useState<{ id: number; x: number; y: number; angle: number; emoji: string }[]>([]);
  const clickCountRef = useRef(0);
  const clickTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const konamiSeqRef = useRef<string[]>([]);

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
    console.log('%c👋 Hey, devtools explorer!', 'font-size:16px; color:#0891b2; font-weight:bold;');
    console.log('%cBuilt by Dominic Alvarez — dominic-alvarez.dev', 'color:#71717a; font-size:13px;');
    console.log('%cStack: React 19 · TypeScript · Tailwind v4 · Framer Motion · Vite 7', 'color:#71717a; font-size:11px;');
    console.log('%c💡 Tip: try the Konami code on the hero...', 'color:#7c3aed; font-size:11px; font-style:italic;');

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setKonamiActive(false);
        return;
      }
      konamiSeqRef.current = [...konamiSeqRef.current, e.key].slice(-KONAMI.length);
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
  const years = getYearsOfExperience();

  const fade = (delay: number) =>
    reduce
      ? {}
      : {
          initial: { opacity: 0, y: 12 },
          animate: { opacity: 1, y: 0 },
          transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1] as const, delay },
        };

  return (
    <section
      id="home"
      className={`relative flex items-center overflow-hidden pt-28 pb-16 md:min-h-[min(100svh,880px)] md:pt-32 md:pb-24 ${className}`}
    >
      {backgroundEffects && (
        <div aria-hidden className="pointer-events-none absolute inset-0">
          <div className="bg-dots absolute inset-0 [mask-image:radial-gradient(ellipse_70%_60%_at_70%_30%,black,transparent)]" />
          <div className="absolute -top-40 right-[-10%] h-[520px] w-[720px] rounded-full bg-accent-100/60 blur-3xl" />
        </div>
      )}

      <Container className="relative">
        <div className="grid grid-cols-1 items-center gap-16 lg:grid-cols-12">
          <div className="min-w-0 lg:col-span-7">
            {availability?.status && (
              <motion.div {...fade(0)}>
                <span className="inline-flex h-8 items-center gap-2 rounded-full border border-zinc-200 bg-white/80 pr-3.5 pl-3 text-[13px] font-medium text-zinc-700 shadow-xs backdrop-blur">
                  <span className="relative flex h-2 w-2">
                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-60" />
                    <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
                  </span>
                  {stripLeadingSymbol(availability.text)}
                </span>
              </motion.div>
            )}

            <motion.h1
              {...fade(0.05)}
              className="mt-8 text-[2.75rem] leading-[1.05] font-semibold tracking-[-0.035em] text-zinc-950 sm:text-6xl lg:text-[4.25rem]"
            >
              <span onClick={triggerConfetti} className="block cursor-default select-none" title="👀">
                {greeting}
              </span>
              {title.map((line, i) => (
                <span key={i} className="block text-zinc-400">
                  {line}
                </span>
              ))}
            </motion.h1>

            <motion.p {...fade(0.12)} className="mt-6 max-w-xl text-lg leading-8 text-zinc-600">
              {renderInline(description)}
            </motion.p>

            <motion.div {...fade(0.18)} className="mt-10 flex flex-col gap-3 sm:flex-row">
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
                      className={`${button.icon} text-xs transition-transform duration-200 group-hover:translate-x-0.5`}
                      aria-hidden
                    />
                  )}
                </button>
              ))}
            </motion.div>

            <motion.div
              {...fade(0.24)}
              className="mt-12 flex flex-wrap items-center gap-x-6 gap-y-3 text-sm text-zinc-500"
            >
              {location && (
                <span className="inline-flex items-center gap-2">
                  <i className="fas fa-location-dot text-zinc-400" aria-hidden />
                  {location.city ? `${location.city}, ${location.country}` : location.country}
                </span>
              )}
              <span className="hidden h-4 w-px bg-zinc-200 sm:block" aria-hidden />
              <span className="flex items-center gap-1">
                {social.map((s) => (
                  <a
                    key={s.name}
                    href={s.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={s.name}
                    className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-zinc-500 transition-colors hover:bg-zinc-100 hover:text-zinc-950"
                  >
                    <i className={`${s.icon} text-base`} aria-hidden />
                  </a>
                ))}
              </span>
            </motion.div>
          </div>

          {/* Profile snippet */}
          <motion.div {...fade(0.2)} className="hidden lg:col-span-5 lg:block">
            <div className="overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-[0_1px_2px_rgba(0,0,0,0.04),0_12px_32px_-12px_rgba(0,0,0,0.12)]">
              <div className="flex h-10 items-center gap-1.5 border-b border-zinc-100 px-4">
                <span className="h-2.5 w-2.5 rounded-full bg-zinc-200" />
                <span className="h-2.5 w-2.5 rounded-full bg-zinc-200" />
                <span className="h-2.5 w-2.5 rounded-full bg-zinc-200" />
                <span className="ml-3 font-mono text-xs text-zinc-400">profile.ts</span>
              </div>
              <pre className="overflow-x-auto p-6 font-mono text-[13px] leading-6 text-zinc-700">
                <code>
                  <span className="text-violet-600">const</span> <span className="text-zinc-950">engineer</span> = {'{'}
                  {'\n'}  name: <span className="text-emerald-700">"{config.personal.name}"</span>,
                  {'\n'}  role: <span className="text-emerald-700">"{greeting}"</span>,
                  {'\n'}  experience: <span className="text-amber-700">{years}</span>, <span className="text-zinc-400">// years</span>
                  {'\n'}  based: <span className="text-emerald-700">"{location?.city ?? location?.country ?? 'Remote'}"</span>,
                  {'\n'}  stack: [
                  {'\n'}    <span className="text-emerald-700">"NestJS"</span>, <span className="text-emerald-700">"React"</span>, <span className="text-emerald-700">".NET"</span>,
                  {'\n'}    <span className="text-emerald-700">"PostgreSQL"</span>, <span className="text-emerald-700">"TypeScript"</span>,
                  {'\n'}  ],
                  {'\n'}  building: <span className="text-emerald-700">"Syncita"</span>,
                  {'\n'}{'}'} <span className="text-violet-600">satisfies</span> <span className="text-accent-700">Engineer</span>;
                </code>
              </pre>
            </div>
          </motion.div>
        </div>
      </Container>

      {scrollIndicator && (
        <button
          type="button"
          onClick={() => go('#about')}
          className="absolute bottom-6 left-1/2 hidden -translate-x-1/2 items-center gap-2 font-mono text-[11px] tracking-[0.14em] text-zinc-400 uppercase transition-colors hover:text-zinc-700 md:inline-flex"
        >
          Scroll
          <i className="fas fa-arrow-down text-[10px]" aria-hidden />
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
