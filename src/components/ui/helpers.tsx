import React from 'react';
import type { Variants } from 'framer-motion';

export type ButtonVariant = 'primary' | 'secondary' | 'ghost';

const buttonStyles: Record<ButtonVariant, string> = {
  primary:
    'bg-inverse text-inverse-fg shadow-[inset_0_1px_0_rgb(255_255_255/0.12),0_1px_2px_rgb(0_0_0/0.2)] hover:opacity-90',
  secondary: 'border border-line-strong bg-card text-fg hover:bg-card-muted',
  ghost: 'text-fg-muted hover:bg-card-muted hover:text-fg',
};

/** Buttons scale to 0.97 on press with a strong ease-out, never from 0. */
export const buttonClass = (variant: ButtonVariant = 'primary', size: 'md' | 'lg' = 'md') =>
  `inline-flex select-none items-center justify-center gap-2 rounded-lg font-medium transition-[transform,background-color,opacity,border-color] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] active:scale-[0.97] ${
    size === 'lg' ? 'h-12 px-6 text-[15px]' : 'h-10 px-4 text-sm'
  } ${buttonStyles[variant]}`;

/** Parent/child pair for staggered lists. */
export const staggerParent: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.05 } },
};
export const staggerChild: Variants = {
  hidden: { opacity: 0, y: 12 },
  show: { opacity: 1, y: 0, transition: { duration: 0.5, ease: [0.23, 1, 0.32, 1] } },
};

/**
 * Renders a config string that may contain `[label](url)` links and `**bold**`
 * as React nodes (no innerHTML).
 */
export function renderInline(text: string, linkClass = 'prose-link'): React.ReactNode[] {
  const nodes: React.ReactNode[] = [];
  const re = /\[([^\]]+)\]\(([^)]+)\)|\*\*(.+?)\*\*/g;
  let last = 0;
  let m: RegExpExecArray | null;
  let key = 0;
  while ((m = re.exec(text))) {
    if (m.index > last) nodes.push(text.slice(last, m.index));
    if (m[1]) {
      nodes.push(
        <a key={key++} href={m[2]} target="_blank" rel="noopener noreferrer" className={linkClass}>
          {m[1]}
        </a>
      );
    } else {
      nodes.push(
        <strong key={key++} className="font-semibold text-fg">
          {m[3]}
        </strong>
      );
    }
    last = re.lastIndex;
  }
  if (last < text.length) nodes.push(text.slice(last));
  return nodes;
}
