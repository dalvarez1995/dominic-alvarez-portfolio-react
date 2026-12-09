import React, { useId } from 'react';
import { brandFor, FA, SI, type BrandKey } from './brands';

export const BrandIcon: React.FC<{ brand: BrandKey; className?: string; size?: number }> = ({
  brand,
  className = '',
  size = 14,
}) => {
  if (brand === 'aws' || brand === 'azure' || brand === 'microsoft') {
    return (
      <i
        className={`${FA[brand]} inline-flex shrink-0 items-center justify-center ${className}`}
        style={{ width: size, height: size, fontSize: size }}
        aria-hidden
      />
    );
  }
  const icon = SI[brand];
  if (brand === 'dotnet') return <DotnetMark size={size} className={className} path={icon.path} />;
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} className={`shrink-0 ${className}`} fill="currentColor" aria-hidden>
      <path d={icon.path} />
    </svg>
  );
};

/**
 * .NET's brand mark is a rounded square carrying the ".NET" wordmark; simple-icons only
 * ships the bare wordmark, which is illegible at chip size. Knock it out of a tile instead.
 */
const DotnetMark: React.FC<{ size: number; className: string; path: string }> = ({ size, className, path }) => {
  const id = `dotnet-${useId().replace(/:/g, '')}`;
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} className={`shrink-0 ${className}`} aria-hidden>
      <mask id={id}>
        <rect width="24" height="24" fill="#fff" />
        <path d={path} fill="#000" transform="translate(3 3) scale(0.75)" />
      </mask>
      <rect width="24" height="24" rx="5" fill="currentColor" mask={`url(#${id})`} />
    </svg>
  );
};

/** Renders the brand mark for a label when one exists, otherwise nothing. */
export const BrandFor: React.FC<{ label: string; className?: string; size?: number }> = ({ label, ...rest }) => {
  const b = brandFor(label);
  return b ? <BrandIcon brand={b} {...rest} /> : null;
};