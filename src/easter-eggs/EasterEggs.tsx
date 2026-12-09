import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useReducedMotion } from '../hooks/useReducedMotion';
import { usePreferences } from '../context/preferences';

/**
 * Small, removable easter eggs. Everything here is opt-in by discovery:
 * nothing runs until someone types, clicks or opens the console.
 *
 *  - DevTools greeting with an ASCII "da." and a `da.help()` console API
 *  - Type "sudo" anywhere (outside form fields)
 *  - Type "syncita" anywhere
 *  - Click the header "da." logo five times quickly: the dot becomes a cursor
 *
 * Others live next to their component: Konami code + triple-click confetti (Hero),
 * fling-to-spin (HeroOrbit), 13:37 in the footer clock, and the HTML comment in index.html.
 */

type Toast = { id: number; text: string; href?: string; mono?: boolean };

const COPY = {
  sudo: {
    en: 'visitor is not in the sudoers file. This incident will be reported.',
    es: 'visitor no está en el archivo sudoers. Este incidente será reportado.',
  },
  syncita: {
    en: 'You said the magic word. Syncita is live →',
    es: 'Dijiste la palabra mágica. Syncita está en vivo →',
  },
  cursor: {
    en: 'The dot in "da." was always a cursor.',
    es: 'El punto de "da." siempre fue un cursor.',
  },
};

const WORDS = ['sudo', 'syncita'] as const;
const isTyping = (el: EventTarget | null) =>
  el instanceof HTMLElement && (el.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName));

declare global {
  interface Window {
    da?: Record<string, () => string>;
  }
}

function greetConsole() {
  const accent = 'color:#22d3ee';
  const art = [
    '      ██            ',
    '      ██            ',
    '  ██████  ██████    ',
    '██    ██ ██    ██   ',
    '██    ██ ██    ██   ',
    '  ██████  ███████ ██',
  ].join('\n');
  console.log(`%c${art}`, `${accent};font-family:monospace;line-height:1.1`);
  console.log('%cHey, you opened the console. Respect.', 'font-size:14px;font-weight:600');
  console.log('%cType %cda.help()%c to see what else is in here.', 'color:#a1a1aa', `${accent};font-family:monospace`, 'color:#a1a1aa');

  window.da = {
    help: () =>
      [
        'da.stack()   what this site is built with',
        'da.hire()    the shortest path to a conversation',
        'da.secrets() hints for the hidden stuff',
      ].join('\n'),
    stack: () => 'React 19 · TypeScript · Vite 7 · Tailwind v4 · framer-motion · hand-rolled SVG',
    hire: () => {
      document.querySelector('#contact')?.scrollIntoView({ behavior: 'smooth' });
      return 'Scrolling you to the contact section. Say hi 👋';
    },
    secrets: () =>
      [
        '1. ↑ ↑ ↓ ↓ ← → ← → B A',
        '2. type a four-letter word admins love',
        '3. type the name of the product I am building',
        '4. the "da." logo does not like being clicked five times',
        '5. the orbit can be flung',
        '6. check the footer clock at 13:37 (Guayaquil)',
      ].join('\n'),
  };
}

export const EasterEggs: React.FC = () => {
  const { locale } = usePreferences();
  const reduce = useReducedMotion();
  const [toast, setToast] = useState<Toast | null>(null);
  const buffer = useRef('');
  const clicks = useRef<number[]>([]);
  const hideTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const localeRef = useRef(locale);
  localeRef.current = locale;

  useEffect(() => {
    greetConsole();
    return () => {
      delete window.da;
    };
  }, []);

  useEffect(() => {
    const show = (t: Omit<Toast, 'id'>) => {
      setToast({ ...t, id: Date.now() });
      clearTimeout(hideTimer.current);
      hideTimer.current = setTimeout(() => setToast(null), 4500);
    };

    const onKey = (e: KeyboardEvent) => {
      if (isTyping(e.target) || e.metaKey || e.ctrlKey || e.altKey || e.key.length !== 1) return;
      buffer.current = (buffer.current + e.key.toLowerCase()).slice(-12);
      const hit = WORDS.find((w) => buffer.current.endsWith(w));
      if (!hit) return;
      buffer.current = '';
      const l = localeRef.current;
      if (hit === 'sudo') show({ text: COPY.sudo[l], mono: true });
      else show({ text: COPY.syncita[l], href: 'https://syncita.app' });
    };

    const onClick = (e: MouseEvent) => {
      if (!(e.target instanceof Element) || !e.target.closest('[data-egg="logo"]')) return;
      const now = performance.now();
      clicks.current = [...clicks.current.filter((t) => now - t < 1600), now];
      if (clicks.current.length < 5) return;
      clicks.current = [];
      const root = document.documentElement;
      root.classList.add('egg-cursor');
      setTimeout(() => root.classList.remove('egg-cursor'), 8000);
      show({ text: COPY.cursor[localeRef.current] });
    };

    window.addEventListener('keydown', onKey);
    document.addEventListener('click', onClick, true);
    return () => {
      window.removeEventListener('keydown', onKey);
      document.removeEventListener('click', onClick, true);
      clearTimeout(hideTimer.current);
    };
  }, []);

  return (
    <div aria-live="polite" className="pointer-events-none fixed inset-x-0 bottom-6 z-[210] flex justify-center px-4">
      <AnimatePresence>
        {toast && (
          <motion.div
            key={toast.id}
            data-egg-toast
            initial={reduce ? { opacity: 0 } : { opacity: 0, y: 12, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={reduce ? { opacity: 0 } : { opacity: 0, y: 8, scale: 0.98 }}
            transition={{ duration: 0.25, ease: [0.23, 1, 0.32, 1] }}
            className={`pointer-events-auto max-w-md rounded-xl border border-line bg-card/95 px-4 py-2.5 text-sm text-fg shadow-float backdrop-blur ${toast.mono ? 'font-mono text-[12px]' : ''}`}
          >
            {toast.href ? (
              <a href={toast.href} target="_blank" rel="noopener noreferrer" className="hover:text-accent">
                {toast.text}
              </a>
            ) : (
              toast.text
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default EasterEggs;
