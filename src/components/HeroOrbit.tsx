import React, { useEffect, useRef, useState } from 'react';
import { motion, useInView } from 'framer-motion';
import { useReducedMotion } from '../hooks/useReducedMotion';
import { Monogram } from './ui/primitives';
import { BrandIcon } from './ui/BrandIcon';
import { brandFor, type BrandKey } from './ui/brands';

/**
 * Hero visual: an armillary sphere. Three hairline rings tilted in perspective,
 * the stack riding them as bare brand glyphs with real depth: items scale, dim
 * and soften as they swing behind the monogram and come forward in front of it.
 * Pointer tilts the whole system on a spring; touch gets a slow idle sway.
 * One render, then a single rAF loop writes transforms straight to the DOM.
 */

type Ring = { r: number; tilt: number; phi: number; period: number; items: string[] };

// r: radius in viewBox units (box = 400); tilt: degrees from face-on; phi: in-plane rotation.
const RINGS: Ring[] = [
  { r: 118, tilt: 68, phi: -14, period: 46, items: ['React', 'TypeScript', 'Node.js'] },
  { r: 162, tilt: 74, phi: 22, period: -62, items: ['.NET', 'NestJS', 'PostgreSQL'] },
  { r: 186, tilt: 62, phi: -38, period: 78, items: ['AWS', 'Docker'] },
];

const BOX = 400;
const C = BOX / 2;
const ENTRANCE = 1.6; // seconds for rings to open and items to fan out

type Item = { label: string; brand: BrandKey; ring: number; offset: number };
const ITEMS: Item[] = RINGS.flatMap((ring, ri) =>
  ring.items.map((label, j) => ({
    label,
    brand: brandFor(label) ?? 'react',
    ring: ri,
    offset: j / ring.items.length + ri * 0.17,
  })),
);

const easeOut = (x: number) => 1 - Math.pow(1 - Math.min(1, Math.max(0, x)), 4);
const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
const rad = (d: number) => (d * Math.PI) / 180;

const HeroOrbit: React.FC<{ className?: string }> = ({ className = '' }) => {
  const reduce = useReducedMotion();
  const rootRef = useRef<HTMLDivElement>(null);
  const itemRefs = useRef<(HTMLDivElement | null)[]>([]);
  const labelRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const discRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const backRefs = useRef<(SVGGElement | null)[]>([]);
  const frontRefs = useRef<(SVGGElement | null)[]>([]);
  const glintRef = useRef<SVGCircleElement>(null);
  const shadowRef = useRef<HTMLDivElement>(null);
  const inView = useInView(rootRef, { margin: '0px 0px -5% 0px' });
  const [hovered, setHovered] = useState<number | null>(null);
  const [kick, setKick] = useState(0); // restarts the loop after a fling under reduced motion
  const hoveredRef = useRef<number | null>(null);
  hoveredRef.current = hovered;

  // Shared mutable state for the loop (no React renders per frame)
  const state = useRef({ spin: 0, spinV: 0, drag: null as null | { x: number; t: number }, t: 0, last: 0, start: 0, px: 0, py: 0, tx: 0, ty: 0, vx: 0, vy: 0, scale: 1, touch: false });

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const s = state.current;
    const ro = new ResizeObserver(([e]) => (s.scale = e.contentRect.width / BOX));
    ro.observe(root);
    s.touch = window.matchMedia('(hover: none)').matches;
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    const s = state.current;
    let raf = 0;

    const frame = (now: number) => {
      if (!s.start) s.start = now;
      const dt = s.last ? Math.min(0.05, (now - s.last) / 1000) : 0;
      s.last = now;
      if (!reduce) s.t += dt;
      // Easter egg: fling the orbit. Drag adds angular velocity that decays with friction.
      if (!s.drag) {
        s.spin += s.spinV * dt;
        s.spinV *= Math.exp(-dt * 1.4);
      }
      const intro = reduce ? 1 : easeOut((now - s.start) / 1000 / ENTRANCE);

      // Pointer tilt on a critically-damped-ish spring; idle sway on touch.
      if (s.touch && !reduce) {
        s.tx = Math.sin(s.t * 0.35) * 0.35;
        s.ty = Math.cos(s.t * 0.27) * 0.25;
      }
      const k = 38, d = 11;
      s.vx += ((s.tx - s.px) * k - s.vx * d) * dt;
      s.vy += ((s.ty - s.py) * k - s.vy * d) * dt;
      s.px += s.vx * dt;
      s.py += s.vy * dt;

      RINGS.forEach((ring, ri) => {
        const tilt = rad(ring.tilt + s.py * 7);
        const phi = ring.phi + s.px * 6;
        const r = ring.r * (0.55 + 0.45 * easeOut(intro * 1.15 - ri * 0.1));
        const ry = r * Math.cos(tilt);
        const tf = `translate(${C} ${C}) rotate(${phi})`;
        const ringOpacity = String(clamp01(intro * 1.4 - ri * 0.15));
        for (const g of [backRefs.current[ri], frontRefs.current[ri]]) {
          if (!g) continue;
          g.setAttribute('transform', tf);
          g.setAttribute('opacity', ringOpacity);
          const [el] = g.children as unknown as SVGPathElement[];
          const sweep = g === frontRefs.current[ri] ? 0 : 1;
          el.setAttribute('d', `M ${-r} 0 A ${r} ${ry} 0 0 ${sweep} ${r} 0`);
        }
      });

      ITEMS.forEach((it, i) => {
        const el = itemRefs.current[i];
        if (!el) return;
        const ring = RINGS[it.ring];
        const tilt = rad(ring.tilt + s.py * 7);
        const phi = rad(ring.phi + s.px * 6);
        const fan = easeOut((intro - 0.25 - i * 0.04) * 1.6); // staggered fan-out
        const theta = 2 * Math.PI * (s.t / ring.period + it.offset) - (1 - fan) * 1.2 + s.spin * (ring.period > 0 ? 1 : -1);
        const r = ring.r * (0.55 + 0.45 * fan);
        const x0 = r * Math.cos(theta);
        const y0 = r * Math.sin(theta) * Math.cos(tilt);
        const z = Math.sin(theta) * Math.sin(tilt); // -1 back … 1 front
        const x = x0 * Math.cos(phi) - y0 * Math.sin(phi);
        const y = x0 * Math.sin(phi) + y0 * Math.cos(phi);
        const depth = (z + 1) / 2;
        const sc = (0.72 + 0.34 * depth) * s.scale;
        el.style.transform = `translate3d(${(C + x) * s.scale}px, ${(C + y) * s.scale}px, 0) translate(-50%, -50%) scale(${sc / s.scale})`;
        el.style.opacity = String(fan * (0.28 + 0.72 * depth));
        el.style.filter = depth < 0.35 ? `blur(${((0.35 - depth) * 4).toFixed(2)}px)` : 'none';
        el.style.zIndex = z > 0 ? '30' : '10';
        // Over the monogram tile a bare glyph loses contrast: give it a solid chip while it crosses.
        const disc = discRefs.current[i];
        if (disc) disc.style.opacity = z > 0 && Math.abs(x) < 64 && Math.abs(y) < 64 ? '1' : '0';
        const label = labelRefs.current[i];
        if (label) {
          const show = hoveredRef.current === i ? 1 : clamp01((z - 0.7) / 0.2);
          label.style.opacity = String(show * fan);
          // Keep the label pointing away from the monogram so it never sits on top of it.
          const left = x < 0;
          label.style.left = left ? 'auto' : '100%';
          label.style.right = left ? '100%' : 'auto';
        }
      });

      // Accent glint: the cyan light catches the front of the middle ring.
      const glint = glintRef.current;
      if (glint) {
        const ring = RINGS[1];
        const tilt = rad(ring.tilt + s.py * 7);
        const phi = rad(ring.phi + s.px * 6);
        const theta = Math.PI / 2 + Math.sin(s.t * 0.25) * 0.9;
        const r = ring.r * (0.55 + 0.45 * intro);
        const x0 = r * Math.cos(theta);
        const y0 = r * Math.sin(theta) * Math.cos(tilt);
        glint.setAttribute('cx', String(C + x0 * Math.cos(phi) - y0 * Math.sin(phi)));
        glint.setAttribute('cy', String(C + x0 * Math.sin(phi) + y0 * Math.cos(phi)));
        glint.setAttribute('opacity', String(clamp01(intro * 2 - 1)));
      }

      if (shadowRef.current) {
        shadowRef.current.style.transform = `translate(-50%, 0) translate(${s.px * -6}px, 0) scale(${1 + s.py * 0.04}, 1)`;
      }

      const spinning = Math.abs(s.spinV) > 0.01 || !!s.drag;
      if ((!reduce || spinning) && inView) raf = requestAnimationFrame(frame);
    };

    s.last = 0;
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, [reduce, inView, kick]);

  const onPointerMove = (e: React.PointerEvent) => {
    if (reduce || e.pointerType !== 'mouse') return;
    const r = e.currentTarget.getBoundingClientRect();
    const s = state.current;
    s.tx = Math.max(-1, Math.min(1, ((e.clientX - r.left) / r.width - 0.5) * 2));
    s.ty = Math.max(-1, Math.min(1, ((e.clientY - r.top) / r.height - 0.5) * 2));
  };
  const onPointerLeave = () => {
    state.current.tx = 0;
    state.current.ty = 0;
  };

  // Fling: horizontal drag spins the system; release keeps the momentum.
  const onPointerDown = (e: React.PointerEvent) => {
    if (e.button !== 0) return;
    state.current.drag = { x: e.clientX, t: performance.now() };
    state.current.spinV = 0;
  };
  const onDragMove = (e: React.PointerEvent) => {
    const s = state.current;
    if (!s.drag) return;
    const now = performance.now();
    const dx = e.clientX - s.drag.x;
    const dt = Math.max(1, now - s.drag.t) / 1000;
    const rot = dx / 120;
    s.spin += rot;
    s.spinV = 0.6 * s.spinV + 0.4 * (rot / dt);
    s.drag = { x: e.clientX, t: now };
  };
  const onPointerUp = () => {
    const s = state.current;
    if (!s.drag) return;
    s.drag = null;
    s.spinV = Math.max(-8, Math.min(8, s.spinV));
    setKick((k) => k + 1);
  };

  const ringGradient = (id: string, front: boolean) => (
    <linearGradient id={id} gradientUnits="userSpaceOnUse" x1="-190" y1="0" x2="190" y2="0">
      <stop offset="0" stopColor="currentColor" stopOpacity="0" />
      <stop offset="0.5" stopColor="currentColor" stopOpacity={front ? 0.5 : 0.16} />
      <stop offset="1" stopColor="currentColor" stopOpacity="0" />
    </linearGradient>
  );

  return (
    <div
      ref={rootRef}
      className={`relative mx-auto aspect-square w-full max-w-[340px] cursor-grab touch-pan-y select-none active:cursor-grabbing sm:max-w-[460px] ${className}`}
      onPointerMove={(e) => {
        onPointerMove(e);
        onDragMove(e);
      }}
      onPointerLeave={() => {
        onPointerLeave();
        onPointerUp();
      }}
      onPointerDown={onPointerDown}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerUp}
    >
      {/* Ambient light */}
      <div aria-hidden className="absolute inset-[20%] rounded-full bg-[radial-gradient(circle,rgb(var(--glow)/0.18),transparent_68%)] blur-2xl" />

      {/* Back halves of the rings (behind the monogram) */}
      <svg aria-hidden viewBox={`0 0 ${BOX} ${BOX}`} className="absolute inset-0 z-[5] h-full w-full overflow-visible text-fg">
        <defs>{ringGradient('ring-back', false)}</defs>
        {RINGS.map((_, i) => (
          <g key={i} ref={(el) => void (backRefs.current[i] = el)} opacity="0">
            <path fill="none" stroke="url(#ring-back)" strokeWidth="0.75" vectorEffect="non-scaling-stroke" />
          </g>
        ))}
      </svg>

      {/* Monogram: a physical object floating above the ring plane */}
      <div className="absolute top-1/2 left-1/2 z-20 -translate-x-1/2 -translate-y-1/2">
        <div
          ref={shadowRef}
          aria-hidden
          className="absolute top-[calc(100%+18px)] left-1/2 h-3 w-20 rounded-[50%] bg-black/40 blur-md dark:bg-black/70"
        />
        <motion.div
          initial={reduce ? false : { opacity: 0, scale: 0.92, y: 8 }}
          animate={reduce ? undefined : { opacity: 1, scale: 1, y: [0, -5, 0] }}
          transition={{
            opacity: { duration: 0.8, ease: [0.23, 1, 0.32, 1] },
            scale: { duration: 0.8, ease: [0.23, 1, 0.32, 1] },
            y: { duration: 6, ease: 'easeInOut', repeat: Infinity, delay: 0.8 },
          }}
          className="relative overflow-hidden rounded-[22px] shadow-float ring-1 ring-white/10"
        >
          <Monogram size={78} />
          {/* Specular sheen */}
          <span
            aria-hidden
            className="pointer-events-none absolute inset-0 rounded-[22px] bg-[linear-gradient(155deg,rgb(255_255_255/0.22)_0%,rgb(255_255_255/0.04)_38%,transparent_55%)]"
          />
          <span aria-hidden className="pointer-events-none absolute inset-x-3 top-px h-px bg-white/40" />
        </motion.div>
      </div>

      {/* Front halves of the rings + the accent glint */}
      <svg aria-hidden viewBox={`0 0 ${BOX} ${BOX}`} className="pointer-events-none absolute inset-0 z-[25] h-full w-full overflow-visible text-fg">
        <defs>
          {ringGradient('ring-front', true)}
          <radialGradient id="glint">
            <stop offset="0" stopColor="var(--accent)" stopOpacity="0.9" />
            <stop offset="0.35" stopColor="var(--accent)" stopOpacity="0.25" />
            <stop offset="1" stopColor="var(--accent)" stopOpacity="0" />
          </radialGradient>
        </defs>
        {RINGS.map((_, i) => (
          <g key={i} ref={(el) => void (frontRefs.current[i] = el)} opacity="0">
            <path fill="none" stroke="url(#ring-front)" strokeWidth="1" vectorEffect="non-scaling-stroke" />
          </g>
        ))}
        <circle ref={glintRef} r="16" fill="url(#glint)" opacity="0" />
      </svg>

      {/* Stack glyphs */}
      <ul className="absolute inset-0 z-30" aria-label="Tech stack">
        {ITEMS.map((it, i) => (
          <li key={it.label} className="contents">
            <div
              ref={(el) => void (itemRefs.current[i] = el)}
              className="absolute top-0 left-0 opacity-0 will-change-transform"
              onPointerEnter={() => setHovered(i)}
              onPointerLeave={() => setHovered(null)}
            >
              <button
                type="button"
                tabIndex={-1}
                aria-label={it.label}
                onFocus={() => setHovered(i)}
                onBlur={() => setHovered(null)}
                className="relative flex h-9 w-9 items-center justify-center rounded-full text-fg transition-transform duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] hover:scale-110"
              >
                <span aria-hidden className="absolute inset-1 rounded-full bg-bg/70 blur-[6px]" />
                <span
                  ref={(el) => void (discRefs.current[i] = el)}
                  aria-hidden
                  className="absolute inset-0.5 rounded-full bg-card opacity-0 ring-1 ring-line transition-opacity duration-200"
                />
                <BrandIcon brand={it.brand} size={20} className="relative" />
              </button>
              <span
                ref={(el) => void (labelRefs.current[i] = el)}
                className="pointer-events-none absolute top-1/2 left-full mx-1 -translate-y-1/2 rounded-md bg-bg/90 px-1.5 py-0.5 font-mono text-[10.5px] whitespace-nowrap text-fg opacity-0 ring-1 ring-line backdrop-blur-sm"
              >
                {it.label}
              </span>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
};

export default HeroOrbit;
