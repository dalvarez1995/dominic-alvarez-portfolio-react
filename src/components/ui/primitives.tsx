import React, { useEffect, useRef } from 'react';
import { animate, motion, useInView, useReducedMotion, type Variants } from 'framer-motion';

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
    className={`relative py-24 md:py-32 ${tone === 'subtle' ? 'border-y border-line bg-bg-subtle' : 'bg-bg'} ${className}`}
  >
    <Container className="relative">{children}</Container>
  </section>
);

/** Small mono label used above headings. */
export const Eyebrow: React.FC<React.PropsWithChildren<{ className?: string }>> = ({ children, className = '' }) => (
  <p className={`font-mono text-xs font-medium tracking-[0.14em] text-accent uppercase ${className}`}>{children}</p>
);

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
      aria-label={text}
    >
      {words.map((w, i) => (
        <motion.span key={`${w}-${i}`} variants={wordVariants} className={`inline-block will-change-transform ${wordClassName}`} aria-hidden>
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
      initial={reduce ? false : { opacity: 0, y: 16, filter: 'blur(4px)' }}
      whileInView={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
      viewport={{ once: true, margin: '0px 0px -64px 0px' }}
      transition={{ duration: 0.6, ease: EASE_OUT, delay }}
    >
      {children}
    </Comp>
  );
};

export const SectionHeader: React.FC<{
  index: string;
  eyebrow: string;
  title: string;
  description?: string;
  action?: React.ReactNode;
}> = ({ index, eyebrow, title, description, action }) => (
  <div className="mb-12 flex flex-col gap-6 md:mb-16 md:flex-row md:items-end md:justify-between">
    <div className="max-w-2xl">
      <Reveal>
        <Eyebrow>
          <span className="text-fg-subtle">{index}</span>
          <span className="mx-2 text-fg-subtle" aria-hidden>
            /
          </span>
          {eyebrow}
        </Eyebrow>
      </Reveal>
      <SplitText
        key={title}
        as="h2"
        text={title}
        delay={0.05}
        className="mt-4 text-[1.875rem] leading-[1.15] font-semibold tracking-[-0.025em] text-fg md:text-[2.5rem]"
      />
      {description && (
        <Reveal delay={0.15}>
          <p className="mt-4 text-base leading-7 text-fg-muted md:text-lg md:leading-8">{description}</p>
        </Reveal>
      )}
    </div>
    {action}
  </div>
);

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
      {target === null ? value : `0${suffix}`}
    </span>
  );
};

/** Tech / skill tag. */
export const Tag: React.FC<React.PropsWithChildren<{ className?: string }>> = ({ children, className = '' }) => (
  <span
    className={`inline-flex h-7 items-center rounded-md border border-line bg-card px-2.5 text-xs font-medium text-fg-muted transition-colors duration-200 hover:border-line-strong hover:text-fg ${className}`}
  >
    {children}
  </span>
);

/** The DA monogram, same geometry as the favicon. */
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
    <path fill="#fff" fillRule="evenodd" d="M7.5 17H17a15 15 0 0 1 0 30H7.5Zm7 7v16H17a8 8 0 0 0 0-16Z" />
    <path fill="#fff" d="M41 17h8l7.5 30H50L45 27l-5 20h-6.5Z" />
    <path fill="#22D3EE" d="M42.5 36.5h5l1.3 5.5h-7.6Z" />
  </svg>
);
