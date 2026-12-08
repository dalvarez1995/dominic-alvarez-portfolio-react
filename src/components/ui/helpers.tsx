import React from 'react';

export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'invert';

const buttonStyles: Record<ButtonVariant, string> = {
  primary: 'bg-zinc-950 text-white hover:bg-zinc-800 shadow-sm',
  secondary: 'border border-zinc-300 bg-white text-zinc-900 hover:border-zinc-400 hover:bg-zinc-50',
  ghost: 'text-zinc-700 hover:bg-zinc-100 hover:text-zinc-950',
  invert: 'bg-white text-zinc-950 hover:bg-zinc-200',
};

export const buttonClass = (variant: ButtonVariant = 'primary', size: 'md' | 'lg' = 'md') =>
  `inline-flex items-center justify-center gap-2 rounded-lg font-medium transition-colors duration-200 ${
    size === 'lg' ? 'h-12 px-6 text-[15px]' : 'h-10 px-4 text-sm'
  } ${buttonStyles[variant]}`;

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
        <strong key={key++} className="font-semibold">
          {m[3]}
        </strong>
      );
    }
    last = re.lastIndex;
  }
  if (last < text.length) nodes.push(text.slice(last));
  return nodes;
}

