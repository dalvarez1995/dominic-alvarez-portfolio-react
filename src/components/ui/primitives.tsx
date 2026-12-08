import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';


/** Page-width container: 1152px max, 24px gutters (32px from lg). */
export const Container: React.FC<React.PropsWithChildren<{ className?: string }>> = ({
  children,
  className = '',
}) => <div className={`mx-auto w-full max-w-6xl px-6 lg:px-8 ${className}`}>{children}</div>;

/** Consistent section shell: 96px vertical rhythm on mobile, 128px on desktop. */
export const Section: React.FC<
  React.PropsWithChildren<{ id: string; className?: string; tone?: 'white' | 'muted' | 'ink' }>
> = ({ id, className = '', tone = 'white', children }) => {
  const toneClass =
    tone === 'muted'
      ? 'bg-zinc-50 border-y border-zinc-200/70'
      : tone === 'ink'
        ? 'bg-ink text-white'
        : 'bg-white';
  return (
    <section id={id} className={`relative py-24 md:py-32 ${toneClass} ${className}`}>
      <Container>{children}</Container>
    </section>
  );
};

/** Small mono label used above headings. */
export const Eyebrow: React.FC<React.PropsWithChildren<{ invert?: boolean; className?: string }>> = ({
  children,
  invert,
  className = '',
}) => (
  <p
    className={`font-mono text-xs font-medium uppercase tracking-[0.14em] ${
      invert ? 'text-accent-300' : 'text-accent-700'
    } ${className}`}
  >
    {children}
  </p>
);

export const SectionHeader: React.FC<{
  index: string;
  eyebrow: string;
  title: string;
  description?: string;
  invert?: boolean;
  action?: React.ReactNode;
}> = ({ index, eyebrow, title, description, invert, action }) => (
  <Reveal className="mb-12 flex flex-col gap-6 md:mb-16 md:flex-row md:items-end md:justify-between">
    <div className="max-w-2xl">
      <Eyebrow invert={invert}>
        <span className={invert ? 'text-white/40' : 'text-zinc-400'}>{index}</span>
        <span className="mx-2" aria-hidden>
          /
        </span>
        {eyebrow}
      </Eyebrow>
      <h2
        className={`mt-4 text-3xl font-semibold tracking-tight md:text-4xl ${
          invert ? 'text-white' : 'text-zinc-950'
        }`}
      >
        {title}
      </h2>
      {description && (
        <p className={`mt-4 text-base leading-7 md:text-lg md:leading-8 ${invert ? 'text-zinc-400' : 'text-zinc-600'}`}>
          {description}
        </p>
      )}
    </div>
    {action}
  </Reveal>
);

/** Fades content up 12px once, when it enters the viewport. */
export const Reveal: React.FC<
  React.PropsWithChildren<{ className?: string; delay?: number; as?: 'div' | 'li' | 'article' }>
> = ({ children, className, delay = 0, as = 'div' }) => {
  const reduce = useReducedMotion();
  const Comp = motion[as];
  return (
    <Comp
      className={className}
      initial={reduce ? false : { opacity: 0, y: 12 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '0px 0px -64px 0px' }}
      transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1], delay }}
    >
      {children}
    </Comp>
  );
};

/** Tech / skill tag. */
export const Tag: React.FC<React.PropsWithChildren<{ invert?: boolean; className?: string }>> = ({
  children,
  invert,
  className = '',
}) => (
  <span
    className={`inline-flex h-7 items-center rounded-md border px-2.5 text-xs font-medium ${
      invert ? 'border-white/10 bg-white/5 text-zinc-300' : 'border-zinc-200 bg-white text-zinc-700'
    } ${className}`}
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
    <path fill="#fff" fillRule="evenodd" d="M7.5 17H17a15 15 0 0 1 0 30H7.5Zm7 7v16H17a8 8 0 0 0 0-16Z" />
    <path fill="#fff" d="M41 17h8l7.5 30H50L45 27l-5 20h-6.5Z" />
    <path fill="#22D3EE" d="M42.5 36.5h5l1.3 5.5h-7.6Z" />
  </svg>
);
