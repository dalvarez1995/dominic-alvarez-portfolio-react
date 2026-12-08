import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { Monogram } from './ui/primitives';

type Chip = { label: string; icon?: string; angle: number };

const INNER: Chip[] = [
  { label: 'React', icon: 'fab fa-react', angle: -30 },
  { label: 'Node.js', icon: 'fab fa-node-js', angle: 90 },
  { label: 'TS', angle: 210 },
];
const OUTER: Chip[] = [
  { label: '.NET', angle: 10 },
  { label: 'AWS', icon: 'fab fa-aws', angle: 80 },
  { label: 'Postgres', angle: 150 },
  { label: 'Docker', icon: 'fab fa-docker', angle: 215 },
  { label: 'NestJS', angle: 280 },
];

const EASE = [0.23, 1, 0.32, 1] as const;

const ChipNode: React.FC<{ chip: Chip; radius: number; reverseClass: string; delay: number }> = ({
  chip,
  radius,
  reverseClass,
  delay,
}) => {
  const rad = (chip.angle * Math.PI) / 180;
  const x = 50 + radius * Math.cos(rad);
  const y = 50 + radius * Math.sin(rad);
  return (
    <div className="absolute" style={{ left: `${x}%`, top: `${y}%` }}>
      <div className={`-translate-x-1/2 -translate-y-1/2 ${reverseClass}`}>
        <motion.div
          initial={{ opacity: 0, scale: 0.8, filter: 'blur(4px)' }}
          animate={{ opacity: 1, scale: 1, filter: 'blur(0px)' }}
          transition={{ duration: 0.6, ease: EASE, delay }}
          className="flex h-9 items-center gap-2 rounded-full border border-line bg-card/90 px-3 font-mono text-[11px] font-medium whitespace-nowrap text-fg shadow-card backdrop-blur"
        >
          {chip.icon ? <i className={`${chip.icon} text-[13px] text-fg-muted`} aria-hidden /> : null}
          {chip.label}
        </motion.div>
      </div>
    </div>
  );
};

/**
 * Decorative hero visual: concentric orbits drawn on load, tech chips riding
 * two counter-rotating rings, and comets travelling along the paths (SMIL).
 */
const HeroOrbit: React.FC = () => {
  const reduce = useReducedMotion();
  const draw = (delay: number) =>
    reduce
      ? {}
      : {
          initial: { pathLength: 0, opacity: 0 },
          animate: { pathLength: 1, opacity: 1 },
          transition: { duration: 1.6, ease: EASE, delay },
        };

  return (
    <div className="relative mx-auto aspect-square w-full max-w-[460px] select-none" aria-hidden>
      {/* Glow */}
      <div className="absolute inset-[18%] rounded-full bg-[radial-gradient(circle,rgb(var(--glow)/0.22),transparent_65%)] blur-2xl" />

      <svg viewBox="0 0 400 400" className="absolute inset-0 h-full w-full overflow-visible text-fg">
        <defs>
          <linearGradient id="orbit-stroke" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="currentColor" stopOpacity="0.22" />
            <stop offset="50%" stopColor="currentColor" stopOpacity="0.06" />
            <stop offset="100%" stopColor="currentColor" stopOpacity="0.22" />
          </linearGradient>
          <radialGradient id="comet" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="var(--accent)" stopOpacity="1" />
            <stop offset="100%" stopColor="var(--accent)" stopOpacity="0" />
          </radialGradient>
          <path id="orbit-outer" d="M200,20 a180,180 0 1,1 -0.01,0" />
          <path id="orbit-inner" d="M200,90 a110,110 0 1,0 0.01,0" />
        </defs>

        <motion.circle cx="200" cy="200" r="180" fill="none" stroke="url(#orbit-stroke)" strokeWidth="1" {...draw(0.1)} />
        <motion.circle
          cx="200"
          cy="200"
          r="110"
          fill="none"
          stroke="url(#orbit-stroke)"
          strokeWidth="1"
          strokeDasharray="2 6"
          initial={reduce ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 1.2, delay: 0.3 }}
        />
        <motion.circle cx="200" cy="200" r="58" fill="none" stroke="currentColor" strokeOpacity="0.08" {...draw(0.5)} />

        {/* Tick marks on the outer ring */}
        <g stroke="currentColor" strokeOpacity="0.18" strokeLinecap="round">
          {Array.from({ length: 48 }).map((_, i) => {
            const a = (i / 48) * Math.PI * 2;
            const r1 = 186;
            const r2 = i % 4 === 0 ? 194 : 190;
            return (
              <line
                key={i}
                x1={200 + r1 * Math.cos(a)}
                y1={200 + r1 * Math.sin(a)}
                x2={200 + r2 * Math.cos(a)}
                y2={200 + r2 * Math.sin(a)}
              />
            );
          })}
        </g>

        {/* Comets */}
        {!reduce && (
          <>
            <circle r="5" fill="url(#comet)">
              <animateMotion dur="14s" repeatCount="indefinite" rotate="auto">
                <mpath href="#orbit-outer" />
              </animateMotion>
            </circle>
            <circle r="2" fill="var(--accent)">
              <animateMotion dur="14s" repeatCount="indefinite" rotate="auto">
                <mpath href="#orbit-outer" />
              </animateMotion>
            </circle>
            <circle r="1.75" fill="var(--accent)" opacity="0.8">
              <animateMotion dur="9s" repeatCount="indefinite" begin="-3s">
                <mpath href="#orbit-inner" />
              </animateMotion>
            </circle>
          </>
        )}

        {/* Pulse ring behind the monogram */}
        {!reduce && (
          <circle cx="200" cy="200" r="40" fill="none" stroke="var(--accent)" strokeOpacity="0.5">
            <animate attributeName="r" values="40;70" dur="3s" repeatCount="indefinite" calcMode="spline" keySplines="0.23 1 0.32 1" />
            <animate attributeName="stroke-opacity" values="0.45;0" dur="3s" repeatCount="indefinite" calcMode="spline" keySplines="0.23 1 0.32 1" />
          </circle>
        )}
      </svg>

      {/* Monogram */}
      <motion.div
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2"
        initial={reduce ? false : { opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.8, ease: EASE, delay: 0.2 }}
      >
        <div className="rounded-[22px] p-1 shadow-float ring-1 ring-line">
          <Monogram size={76} />
        </div>
      </motion.div>

      {/* Inner ring chips (radius 110/400 = 27.5%) */}
      <div className="absolute inset-0 animate-orbit [--orbit-duration:70s]">
        {INNER.map((c, i) => (
          <ChipNode key={c.label} chip={c} radius={27.5} reverseClass="animate-orbit-reverse [--orbit-duration:70s]" delay={0.6 + i * 0.08} />
        ))}
      </div>
      {/* Outer ring chips (radius 180/400 = 45%), counter-rotating */}
      <div className="absolute inset-0 animate-orbit-reverse [--orbit-duration:110s]">
        {OUTER.map((c, i) => (
          <ChipNode key={c.label} chip={c} radius={45} reverseClass="animate-orbit [--orbit-duration:110s]" delay={0.8 + i * 0.08} />
        ))}
      </div>
    </div>
  );
};

export default HeroOrbit;
