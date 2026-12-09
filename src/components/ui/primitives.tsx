import React, { createContext, useContext, useEffect, useRef } from 'react';
import { animate, motion, useInView, type Variants } from 'framer-motion';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import { BrandFor } from './BrandIcon';

const EASE_OUT = [0.23, 1, 0.32, 1] as const;

/** Page-width container: 1152px max, 20/24px gutters (32px from lg). */
export const Container: React.FC<React.PropsWithChildren<{ className?: string }>> = ({
  children,
  className = '',
}) => <div className={`mx-auto w-full max-w-6xl px-5 sm:px-6 lg:px-8 ${className}`}>{children}</div>;

/** Consistent section shell: 96px vertical rhythm on mobile, 128px on desktop. */
export const Section: React.FC<
  React.PropsWithChildren<{ id: string; className?: string; tone?: 'base' | 'subtle' }>
> = ({ id, className = '', tone = 'base', children }) => (
  <section
    id={id}
    aria-labelledby={`${id}-title`}
    className={`relative py-24 md:py-32 ${tone === 'subtle' ? 'border-y border-line bg-bg-subtle' : 'bg-bg'} ${className}`}
  >
    <SectionIdContext.Provider value={id}>
      <Container className="relative">{children}</Container>
    </SectionIdContext.Provider>
  </section>
);

/** Lets SectionHeader give its h2 the id the enclosing section is labelled by. */
const SectionIdContext = createContext<string | null>(null);

const maskWord: Variants = {
  hidden: { y: '108%' },
  show: { y: '0%', transition: { duration: 0.9, ease: EASE_OUT } },
};

/**
 * Editorial reveal: every word rises out of its own mask, like type set line by line.
 * Words stay fully opaque (no blur/fade), so the text is legible on any frame.
 */
export const MaskText: React.FC<{
  text: string;
  className?: string;
  delay?: number;
  stagger?: number;
  as?: 'span' | 'h2' | 'h1' | 'p';
  id?: string;
  onView?: boolean;
  wordClassName?: string;
  /** Sweeps an accent marker stroke under the final word; the value is its delay in seconds. */
  markLastWord?: number;
}> = ({ text, className = '', delay = 0, stagger = 0.035, as = 'span', id, onView = true, wordClassName = '', markLastWord }) => {
  const reduce = useReducedMotion();
  const Comp = motion[as];
  const words = text.split(' ');
  const trigger = onView
    ? { whileInView: 'show', viewport: { once: true, margin: '0px 0px -12% 0px' } }
    : { animate: 'show' };
  return (
    <Comp
      id={id}
      className={className}
      initial={reduce ? false : 'hidden'}
      {...trigger}
      transition={{ staggerChildren: stagger, delayChildren: delay }}
    >
      {words.map((w, i) => (
        <React.Fragment key={`${w}-${i}`}>
          <span className="relative isolate -mb-[0.12em] inline-block overflow-hidden pb-[0.12em] align-top">
            {markLastWord !== undefined && i === words.length - 1 && (
              <motion.span
                className="absolute inset-x-0 bottom-[0.16em] -z-[1] h-[0.3em] rounded-[0.06em] bg-accent/25 dark:bg-accent/20"
                initial={reduce ? false : { clipPath: 'inset(0 100% 0 0)' }}
                animate={{ clipPath: 'inset(0 0% 0 0)' }}
                transition={{ duration: 0.8, ease: [0.77, 0, 0.175, 1], delay: markLastWord }}
              />
            )}
            <motion.span variants={maskWord} className={`inline-block ${wordClassName}`}>
              {w}
            </motion.span>
          </span>
          {i < words.length - 1 && ' '}
        </React.Fragment>
      ))}
    </Comp>
  );
};

/** A hairline that draws itself from the left when it scrolls in: the page's structural rule. */
export const Rule: React.FC<{ className?: string }> = ({ className = '' }) => {
  const reduce = useReducedMotion();
  return (
    <div aria-hidden className={`relative h-px w-full ${className}`}>
      <motion.div
        className="absolute inset-0 origin-left bg-line-strong"
        initial={reduce ? false : { scaleX: 0 }}
        whileInView={{ scaleX: 1 }}
        viewport={{ once: true, margin: '0px 0px -10% 0px' }}
        transition={{ duration: 1.2, ease: EASE_OUT }}
      />
      <motion.span
        className="absolute top-1/2 left-0 h-[5px] w-[5px] -translate-y-1/2 bg-accent"
        initial={reduce ? false : { opacity: 0, scale: 0.6 }}
        whileInView={{ opacity: 1, scale: 1 }}
        viewport={{ once: true, margin: '0px 0px -10% 0px' }}
        transition={{ duration: 0.4, ease: EASE_OUT, delay: 0.1 }}
      />
    </div>
  );
};

const wordVariants: Variants = {
  hidden: { opacity: 0, y: '0.5em', filter: 'blur(6px)' },
  show: { opacity: 1, y: 0, filter: 'blur(0px)', transition: { duration: 0.7, ease: EASE_OUT } },
};

/** Splits a heading into words that rise in, staggered. */
export const SplitText: React.FC<{
  text: string;
  className?: string;
  delay?: number;
  as?: 'span' | 'h2' | 'h1' | 'p';
  onView?: boolean;
  wordClassName?: string;
}> = ({ text, className = '', delay = 0, as = 'span', onView = true, wordClassName = '' }) => {
  const reduce = useReducedMotion();
  const Comp = motion[as];
  const words = text.split(' ');
  const trigger = onView
    ? { whileInView: 'show', viewport: { once: true, margin: '0px 0px -10% 0px' } }
    : { animate: 'show' };
  return (
    <Comp
      className={className}
      initial={reduce ? false : 'hidden'}
      {...trigger}
      transition={{ staggerChildren: 0.04, delayChildren: delay }}
    >
      {words.map((w, i) => (
        <motion.span key={`${w}-${i}`} variants={wordVariants} className={`inline-block will-change-transform ${wordClassName}`}>
          {w}
          {i < words.length - 1 && ' '}
        </motion.span>
      ))}
    </Comp>
  );
};

/** Fades content up 16px once, when it enters the viewport. */
export const Reveal: React.FC<
  React.PropsWithChildren<{ className?: string; delay?: number; as?: 'div' | 'li' | 'article' | 'span' }>
> = ({ children, className, delay = 0, as = 'div' }) => {
  const reduce = useReducedMotion();
  const Comp = motion[as];
  return (
    <Comp
      className={className}
      initial={reduce ? false : { opacity: 0, y: 14 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '0px 0px -64px 0px' }}
      transition={{ duration: 0.6, ease: EASE_OUT, delay }}
    >
      {children}
    </Comp>
  );
};

/**
 * Section opener: a drawn rule, then an editorial-scale heading set word by word,
 * with the supporting line pinned to the right column on wide screens.
 */
export const SectionHeader: React.FC<{
  title: string;
  description?: string;
  action?: React.ReactNode;
  size?: 'lg' | 'xl';
}> = ({ title, description, action, size = 'lg' }) => {
  const sectionId = useContext(SectionIdContext);
  return (
  <header className="mb-14 md:mb-20">
    <Rule />
    <div className="mt-8 grid grid-cols-1 gap-6 md:mt-10 lg:grid-cols-12 lg:items-end lg:gap-10">
      <MaskText
        key={title}
        as="h2"
        id={sectionId ? `${sectionId}-title` : undefined}
        text={title}
        className={`font-semibold text-fg lg:col-span-8 ${
          size === 'xl'
            ? 'text-[clamp(2.6rem,7vw,5.75rem)] leading-[0.98] tracking-[-0.04em]'
            : 'text-[clamp(2.1rem,4.4vw,3.75rem)] leading-[1.04] tracking-[-0.035em]'
        }`}
      />
      {(description || action) && (
        <div className="lg:col-span-4 lg:pb-2">
          {description && (
            <Reveal delay={0.25}>
              <p key={description} className="max-w-md text-base leading-7 text-fg-muted md:text-[17px] md:leading-7">
                {description}
              </p>
            </Reveal>
          )}
          {action}
        </div>
      )}
    </div>
  </header>
  );
};

/** Card with a mouse-following spotlight and glowing border on hover. */
export const SpotlightCard: React.FC<React.PropsWithChildren<{ className?: string; innerClassName?: string }>> = ({
  children,
  className = '',
  innerClassName = '',
}) => {
  const ref = useRef<HTMLDivElement>(null);
  return (
    <div
      ref={ref}
      onPointerMove={(e) => {
        const el = ref.current;
        if (!el) return;
        const r = el.getBoundingClientRect();
        el.style.setProperty('--mx', `${e.clientX - r.left}px`);
        el.style.setProperty('--my', `${e.clientY - r.top}px`);
      }}
      className={`spotlight rounded-2xl border border-line bg-card shadow-card ${className}`}
    >
      <div className={`relative z-[2] h-full ${innerClassName}`}>{children}</div>
    </div>
  );
};

/** Counts up to a number (keeps any suffix like "+") when scrolled into view. */
export const AnimatedNumber: React.FC<{ value: string; className?: string }> = ({ value, className }) => {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: '0px 0px -40px 0px' });
  const reduce = useReducedMotion();
  const match = value.match(/^(\d+)(.*)$/);
  const target = match ? Number(match[1]) : null;
  const suffix = match ? match[2] : '';

  useEffect(() => {
    const el = ref.current;
    if (target === null || !el) return;
    if (!inView) return;
    if (reduce) {
      el.textContent = `${target}${suffix}`;
      return;
    }
    const controls = animate(0, target, {
      duration: 1.2,
      ease: EASE_OUT,
      onUpdate: (v) => {
        el.textContent = `${Math.round(v)}${suffix}`;
      },
    });
    return () => controls.stop();
  }, [inView, target, suffix, reduce]);

  return (
    <span ref={ref} className={`tabular-nums ${className ?? ''}`}>
      {value}
    </span>
  );
};

/** Tech / skill tag; shows the brand mark automatically when the label names a known technology. */
export const Tag: React.FC<React.PropsWithChildren<{ className?: string }>> = ({ children, className = '' }) => (
  <span
    className={`inline-flex h-7 items-center gap-1.5 rounded-md border border-line bg-card px-2.5 text-xs font-medium text-fg-muted transition-colors duration-200 hover:border-line-strong hover:text-fg ${className}`}
  >
    {typeof children === 'string' && <BrandFor label={children} size={12} className="opacity-80" />}
    {children}
  </span>
);

/** The "da." monogram (lowercase d + a sharing a stem, cyan cursor square); same geometry as the favicon. */
export const Monogram: React.FC<{ size?: number; className?: string; title?: string }> = ({
  size = 32,
  className = '',
  title,
}) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 64 64"
    className={className}
    role={title ? 'img' : undefined}
    aria-hidden={title ? undefined : true}
    aria-label={title}
  >
    <rect width="64" height="64" rx="14" fill="#0B1220" />
    <rect x="0.5" y="0.5" width="63" height="63" rx="13.5" fill="none" stroke="#fff" strokeOpacity="0.1" />
    <path
      fill="none"
      stroke="#fff"
      strokeWidth="5"
      strokeLinecap="round"
      d="M28 15.5V46M28 38a8 8 0 1 1-16 0a8 8 0 1 1 16 0M48 30.5V46M48 38a8 8 0 1 1-16 0a8 8 0 1 1 16 0"
    />
    <path className="monogram-dot" fill="#22D3EE" d="M52.5 41h5.5v5.5h-5.5Z" />
  </svg>
);
