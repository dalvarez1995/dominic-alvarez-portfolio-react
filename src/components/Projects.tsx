import React, { useState, useEffect, useCallback } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence, type Variants } from 'framer-motion';
import type { Project } from '../types/project.types';
import { Reveal, Section, SectionHeader, Tag } from './ui/primitives';
import { buttonClass } from './ui/helpers';

// ─── Lightbox ────────────────────────────────────────────────────────────────

interface LightboxProps {
  images: string[];
  labels?: string[];
  startIndex: number;
  title: string;
  onClose: () => void;
}

const Lightbox: React.FC<LightboxProps> = ({ images, labels, startIndex, title, onClose }) => {
  const [current, setCurrent] = useState(startIndex);

  const prev = useCallback(() => setCurrent(c => (c - 1 + images.length) % images.length), [images.length]);
  const next = useCallback(() => setCurrent(c => (c + 1) % images.length), [images.length]);

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowLeft') prev();
      if (e.key === 'ArrowRight') next();
    };
    window.addEventListener('keydown', handleKey);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', handleKey);
      document.body.style.overflow = '';
    };
  }, [onClose, prev, next]);

  return createPortal(
    <div
      className="fixed inset-0 z-[100] bg-black/92 flex items-center justify-center"
      onClick={onClose}
    >
      {/* Prominent close button — fixed top-right, always visible */}
      <button
        onClick={onClose}
        className="fixed top-4 right-4 z-[101] flex items-center gap-2 px-4 py-2 bg-white/10 hover:bg-white/20 border border-white/20 hover:border-white/40 text-white rounded-full backdrop-blur-sm transition-all duration-200 text-sm font-medium"
        aria-label="Close"
      >
        <i className="fas fa-xmark"></i>
        <span>Close</span>
      </button>

      {/* Counter — fixed top-left */}
      {images.length > 1 && (
        <div className="fixed top-4 left-4 z-[101] px-3 py-2 bg-black/50 border border-white/10 text-white/70 rounded-full backdrop-blur-sm text-sm">
          {current + 1} / {images.length}
        </div>
      )}

      {/* Main content — stops backdrop click */}
      <div
        className="relative flex flex-col items-center w-full h-full px-4 pt-16 pb-6"
        onClick={e => e.stopPropagation()}
      >
        {/* Image */}
        <div className="relative flex-1 flex items-center justify-center w-full">
          <img
            src={images[current]}
            alt={labels?.[current] ?? `${title} screenshot ${current + 1}`}
            className="max-w-full max-h-full object-contain rounded-xl shadow-2xl"
            style={{ maxHeight: 'calc(100vh - 140px)' }}
          />

          {/* Prev / Next arrows */}
          {images.length > 1 && (
            <>
              <button
                onClick={prev}
                className="absolute left-0 top-1/2 -translate-y-1/2 w-11 h-11 bg-white/15 hover:bg-white/30 rounded-full flex items-center justify-center text-white transition-all duration-200 backdrop-blur-sm"
                aria-label="Previous"
              >
                <i className="fas fa-chevron-left"></i>
              </button>
              <button
                onClick={next}
                className="absolute right-0 top-1/2 -translate-y-1/2 w-11 h-11 bg-white/15 hover:bg-white/30 rounded-full flex items-center justify-center text-white transition-all duration-200 backdrop-blur-sm"
                aria-label="Next"
              >
                <i className="fas fa-chevron-right"></i>
              </button>
            </>
          )}
        </div>

        {/* Caption + dots */}
        <div className="flex flex-col items-center gap-3 mt-3 shrink-0">
          {labels?.[current] && (
            <p className="text-center text-gray-300 text-sm leading-relaxed max-w-xl">
              {labels[current]}
            </p>
          )}
          {images.length > 1 && (
            <div className="flex gap-2">
              {images.map((_, i) => (
                <button
                  key={i}
                  onClick={() => setCurrent(i)}
                  aria-label={`Screenshot ${i + 1}`}
                  className={`h-1.5 rounded-full transition-all duration-300 ${
                    i === current ? 'w-6 bg-white' : 'w-1.5 bg-white/30 hover:bg-white/60'
                  }`}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>,
    document.body
  );
};

// ─── Projects section ─────────────────────────────────────────────────────────

interface ProjectsProps {
  title: string;
  description: string;
  projects: Project[];
  cta: {
    title: string;
    description: string;
    buttonText: string;
  };
  className?: string;
}

const Projects: React.FC<ProjectsProps> = ({ title, description, projects, cta, className = '' }) => {
  const flagship = projects.find((p) => p.flagship);
  const regularProjects = projects.filter((p) => !p.flagship);

  return (
    <Section id="projects" tone="muted" className={className}>
      <SectionHeader index="02" eyebrow="Work" title={title} description={description} />

      {flagship && <FlagshipCard project={flagship} />}

      <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-2">
        {regularProjects.map((project, i) => (
          <Reveal key={project.id} delay={i * 0.06} className="h-full min-w-0">
            <ProjectCard project={project} />
          </Reveal>
        ))}
      </div>

      {/* CTA */}
      <Reveal className="mt-16">
        <div className="flex flex-col items-start justify-between gap-6 rounded-2xl border border-zinc-200 bg-white p-8 sm:flex-row sm:items-center md:p-10">
          <div className="max-w-xl">
            <h3 className="text-xl font-semibold tracking-tight text-zinc-950">{cta.title}</h3>
            <p className="mt-2 text-zinc-600">{cta.description}</p>
          </div>
          <a href="#contact" className={`${buttonClass('primary', 'lg')} shrink-0`}>
            {cta.buttonText}
            <i className="fas fa-arrow-right text-xs" aria-hidden />
          </a>
        </div>
      </Reveal>
    </Section>
  );
};

// ─── Flagship (Syncita) mockup ────────────────────────────────────────────────

// Tabs-based animated mockup for the Syncita flagship card
const SYNCITA_TABS = ['Dashboard', 'Agenda', 'IA', 'Pagos'] as const;

const tabVariants: Variants = {
  enter: { opacity: 0, y: 6 },
  center: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -6 },
};

const SyncitaTabsMockup: React.FC = () => {
  const [active, setActive] = useState<number>(0);
  const [isPaused, setIsPaused] = useState(false);

  // Sparkline path — sweeping upward trend
  const sparkPoints = [40, 35, 38, 30, 33, 25, 28, 18, 22, 14, 10, 6];
  const sparkW = 240;
  const sparkH = 56;
  const sparkPath = sparkPoints
    .map((y, i) => {
      const x = (i / (sparkPoints.length - 1)) * sparkW;
      return `${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y}`;
    })
    .join(' ');
  const sparkArea = `${sparkPath} L ${sparkW} ${sparkH} L 0 ${sparkH} Z`;

  // Calendar data for Agenda tab
  const bookedCells = new Set([1, 3, 5, 8, 9, 12, 14, 17, 19, 22, 24, 25]);

  useEffect(() => {
    if (isPaused) return;
    const timer = setInterval(() => {
      setActive(prev => (prev + 1) % SYNCITA_TABS.length);
    }, 4500);
    return () => clearInterval(timer);
  }, [isPaused]);

  return (
    <div
      className="relative"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
    >
      <div className="relative overflow-hidden rounded-xl bg-ink ring-1 ring-black/5 shadow-[0_24px_48px_-24px_rgba(11,18,32,0.45)]">
        {/* Subtle grid background */}
        <div
          className="absolute inset-0 opacity-[0.04] pointer-events-none"
          style={{
            backgroundImage:
              'linear-gradient(rgba(255,255,255,0.5) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.5) 1px, transparent 1px)',
            backgroundSize: '24px 24px',
          }}
        />

        {/* Window header */}
        <div className="relative flex items-center justify-between px-4 py-2.5 border-b border-white/5 bg-slate-950/60 backdrop-blur-sm">
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-red-400/70"></span>
            <span className="w-2.5 h-2.5 rounded-full bg-yellow-400/70"></span>
            <span className="w-2.5 h-2.5 rounded-full bg-green-400/70"></span>
          </div>
          <div className="flex items-center gap-2 text-[11px] text-emerald-300/80">
            <span className="relative flex h-1.5 w-1.5">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-emerald-400"></span>
            </span>
            <span className="font-mono uppercase tracking-wider">Live</span>
          </div>
          <a
            href="https://syncita.app"
            target="_blank"
            rel="noopener noreferrer"
            className="text-[11px] text-white/40 hover:text-cyan-300 transition-colors font-mono"
          >
            syncita.app
          </a>
        </div>

        {/* Tab bar */}
        <div className="relative flex px-1 border-b border-white/5 bg-slate-950/30">
          {SYNCITA_TABS.map((tab, i) => (
            <button
              key={tab}
              onClick={() => setActive(i)}
              className={`relative px-3.5 py-2 text-[10px] font-semibold tracking-wide transition-colors duration-200 ${
                active === i ? 'text-cyan-300' : 'text-white/35 hover:text-white/60'
              }`}
            >
              {tab}
              {active === i && (
                <motion.div
                  layoutId="syncita-tab-bar"
                  className="absolute bottom-0 left-0 right-0 h-[2px] bg-gradient-to-r from-cyan-400 to-cyan-300 rounded-t-full"
                  transition={{ type: 'spring', stiffness: 400, damping: 30 }}
                />
              )}
            </button>
          ))}
          {/* Progress indicator dots */}
          <div className="ml-auto flex items-center gap-1 px-3">
            {SYNCITA_TABS.map((_, i) => (
              <button
                key={i}
                onClick={() => setActive(i)}
                className={`w-1 h-1 rounded-full transition-all duration-300 ${
                  active === i ? 'bg-cyan-400 w-3' : 'bg-white/20'
                }`}
              />
            ))}
          </div>
        </div>

        {/* Tab content */}
        <div className="relative p-4" style={{ minHeight: 232 }}>
          <AnimatePresence mode="wait">

            {/* ── Dashboard ── */}
            {active === 0 && (
              <motion.div key="dashboard" variants={tabVariants} initial="enter" animate="center" exit="exit" transition={{ duration: 0.22 }} className="space-y-3">
                {/* Revenue panel */}
                <div className="relative bg-gradient-to-br from-cyan-500/10 via-cyan-500/5 to-transparent border border-cyan-400/20 rounded-xl p-4 overflow-hidden">
                  <div className="relative z-10">
                    <div className="flex items-center justify-between mb-1">
                      <div className="text-[10px] text-cyan-300/70 uppercase tracking-wider font-semibold">Ingresos · Hoy</div>
                      <div className="flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-400/30">
                        <i className="fas fa-arrow-trend-up text-emerald-400 text-[9px]"></i>
                        <span className="text-emerald-300 text-[10px] font-bold">+28.4%</span>
                      </div>
                    </div>
                    <div className="flex items-baseline gap-1.5 mb-1">
                      <span className="font-display font-black text-3xl text-white tracking-tight syncita-shimmer">$12,847</span>
                      <span className="text-white/40 text-xs font-mono">.50</span>
                    </div>
                    <div className="text-[10px] text-white/40">vs $9,998 ayer</div>
                  </div>
                  <svg className="absolute inset-x-0 bottom-0 w-full h-14 pointer-events-none" viewBox={`0 0 ${sparkW} ${sparkH}`} preserveAspectRatio="none">
                    <defs>
                      <linearGradient id="st-sparkArea" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#22d3ee" stopOpacity="0.45" />
                        <stop offset="100%" stopColor="#22d3ee" stopOpacity="0" />
                      </linearGradient>
                      <linearGradient id="st-sparkLine" x1="0" y1="0" x2="1" y2="0">
                        <stop offset="0%" stopColor="#0891b2" />
                        <stop offset="100%" stopColor="#67e8f9" />
                      </linearGradient>
                    </defs>
                    <path d={sparkArea} fill="url(#st-sparkArea)" />
                    <path className="syncita-spark-line" d={sparkPath} fill="none" stroke="url(#st-sparkLine)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                    <circle className="syncita-spark-dot" cx={sparkW} cy={sparkPoints[sparkPoints.length - 1]} r="3.5" fill="#67e8f9">
                      <animate attributeName="r" values="3.5;5;3.5" dur="1.6s" repeatCount="indefinite" />
                    </circle>
                  </svg>
                </div>
                {/* Stats strip */}
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { icon: 'fa-calendar-check', label: 'Citas hoy', value: '847', color: 'cyan' },
                    { icon: 'fa-comment-dots', label: 'WhatsApp', value: '1.2k', color: 'green' },
                    { icon: 'fa-bolt', label: 'IA replies', value: '124', color: 'purple' },
                  ].map((s, i) => (
                    <div key={i} className="flex items-center gap-2 bg-white/[0.03] border border-white/10 rounded-lg px-2.5 py-2">
                      <div className={`w-7 h-7 rounded-md flex items-center justify-center flex-shrink-0 ${s.color === 'cyan' ? 'bg-cyan-500/15 text-cyan-300' : s.color === 'green' ? 'bg-emerald-500/15 text-emerald-300' : 'bg-purple-500/15 text-purple-300'}`}>
                        <i className={`fas ${s.icon} text-[11px]`}></i>
                      </div>
                      <div className="min-w-0 leading-tight">
                        <div className="text-white font-bold text-sm font-display">{s.value}</div>
                        <div className="text-[9px] text-white/40 uppercase tracking-wider">{s.label}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </motion.div>
            )}

            {/* ── Agenda ── */}
            {active === 1 && (
              <motion.div key="agenda" variants={tabVariants} initial="enter" animate="center" exit="exit" transition={{ duration: 0.22 }} className="space-y-3">
                <div className="grid grid-cols-5 gap-3">
                  {/* Calendar */}
                  <div className="col-span-2 bg-white/[0.03] border border-white/10 rounded-xl p-3">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-white/80 text-[10px] font-semibold">Mayo 2025</span>
                      <span className="text-[9px] text-cyan-400 font-mono bg-cyan-400/10 px-1.5 py-0.5 rounded">hoy 12</span>
                    </div>
                    <div className="grid grid-cols-7 gap-0.5 text-center mb-1">
                      {['L', 'M', 'X', 'J', 'V', 'S', 'D'].map((d, i) => (
                        <span key={i} className="text-[7px] text-white/30 font-mono">{d}</span>
                      ))}
                    </div>
                    <div className="grid grid-cols-7 gap-0.5">
                      {Array.from({ length: 28 }).map((_, i) => {
                        const isBooked = bookedCells.has(i);
                        const isToday = i === 9;
                        return (
                          <div
                            key={i}
                            className={`relative aspect-square rounded-[3px] flex items-center justify-center text-[7px] font-mono ${
                              isToday ? 'bg-cyan-400/30 border border-cyan-300 text-white font-bold'
                              : isBooked ? 'bg-emerald-500/20 border border-emerald-500/30 text-emerald-200'
                              : 'bg-white/[0.04] border border-white/5 text-white/30'
                            }`}
                          >
                            {i + 1}
                            {isBooked && (
                              <span className="absolute -bottom-0.5 left-1/2 -translate-x-1/2 w-0.5 h-0.5 rounded-full bg-emerald-400 syncita-cell-pulse" style={{ animationDelay: `${i * 200}ms` }} />
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                  {/* Appointment list */}
                  <div className="col-span-3 flex flex-col gap-2">
                    <div className="text-[10px] text-white/50 uppercase tracking-wider font-semibold mb-0.5">Próximas citas</div>
                    {[
                      { time: '10:00 AM', name: 'Ana García', doctor: 'Dr. López', type: 'Consulta', color: 'cyan' },
                      { time: '02:30 PM', name: 'Carlos R.', doctor: 'Dra. Mora', type: 'Control', color: 'purple' },
                      { time: '04:00 PM', name: 'María S.', doctor: 'Dr. Vega', type: 'Terapia', color: 'emerald' },
                    ].map((apt, i) => (
                      <div key={i} className="flex items-center gap-2.5 bg-white/[0.04] border border-white/8 rounded-lg px-3 py-2">
                        <div className={`text-[10px] font-mono font-bold shrink-0 ${apt.color === 'cyan' ? 'text-cyan-300' : apt.color === 'purple' ? 'text-purple-300' : 'text-emerald-300'}`}>
                          {apt.time}
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="text-white/90 text-[10px] font-semibold truncate">{apt.name}</div>
                          <div className="text-white/40 text-[9px] truncate">{apt.doctor}</div>
                        </div>
                        <span className={`text-[8px] px-1.5 py-0.5 rounded font-semibold shrink-0 ${apt.color === 'cyan' ? 'bg-cyan-500/15 text-cyan-300' : apt.color === 'purple' ? 'bg-purple-500/15 text-purple-300' : 'bg-emerald-500/15 text-emerald-300'}`}>
                          {apt.type}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </motion.div>
            )}

            {/* ── IA ── */}
            {active === 2 && (
              <motion.div key="ia" variants={tabVariants} initial="enter" animate="center" exit="exit" transition={{ duration: 0.22 }}>
                <div className="bg-white/[0.03] border border-white/10 rounded-xl p-3 flex flex-col gap-2.5">
                  <div className="flex items-center justify-between pb-2 border-b border-white/5">
                    <div className="flex items-center gap-2">
                      <div className="w-6 h-6 rounded-lg bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center">
                        <i className="fas fa-robot text-white text-[10px]"></i>
                      </div>
                      <div>
                        <div className="text-white/90 text-[10px] font-semibold leading-none">Agente IA · Syncita</div>
                        <div className="text-[8px] text-white/40">Langfuse · GPT-4o routing</div>
                      </div>
                    </div>
                    <div className="flex items-center gap-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
                      <span className="text-[9px] text-emerald-400 font-mono">online</span>
                    </div>
                  </div>
                  {/* Exchange 1 */}
                  <div className="flex justify-end">
                    <div className="max-w-[80%] bg-cyan-500/15 border border-cyan-400/20 rounded-xl rounded-tr-sm px-3 py-2">
                      <p className="text-white/90 text-[10px] leading-snug">Quiero agendar para mañana a las 3pm con el Dr. López</p>
                    </div>
                  </div>
                  <div className="flex justify-start gap-1.5">
                    <div className="w-5 h-5 rounded-md bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center shrink-0 mt-0.5">
                      <i className="fas fa-robot text-white text-[8px]"></i>
                    </div>
                    <div className="bg-white/[0.06] border border-white/10 rounded-xl rounded-tl-sm px-3 py-2 max-w-[80%]">
                      <div className="syncita-typing-cycle">
                        <p className="syncita-typing-msg text-white/85 text-[10px] leading-snug">✓ Listo, María. Cita confirmada mañana 3:00 PM con Dr. López. Te enviaré recordatorio vía WhatsApp.</p>
                        <div className="syncita-typing-dots flex items-center gap-1 py-1">
                          <span className="w-1.5 h-1.5 rounded-full bg-white/50 syncita-dot syncita-dot-1"></span>
                          <span className="w-1.5 h-1.5 rounded-full bg-white/50 syncita-dot syncita-dot-2"></span>
                          <span className="w-1.5 h-1.5 rounded-full bg-white/50 syncita-dot syncita-dot-3"></span>
                        </div>
                      </div>
                    </div>
                  </div>
                  {/* Exchange 2 */}
                  <div className="flex justify-end">
                    <div className="max-w-[80%] bg-cyan-500/15 border border-cyan-400/20 rounded-xl rounded-tr-sm px-3 py-2">
                      <p className="text-white/90 text-[10px] leading-snug">¿Cuántos pacientes tengo esta semana?</p>
                    </div>
                  </div>
                  <div className="flex justify-start gap-1.5">
                    <div className="w-5 h-5 rounded-md bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center shrink-0 mt-0.5">
                      <i className="fas fa-robot text-white text-[8px]"></i>
                    </div>
                    <div className="bg-white/[0.06] border border-white/10 rounded-xl rounded-tl-sm px-3 py-2 max-w-[80%]">
                      <p className="text-white/85 text-[10px] leading-snug">Tienes <span className="text-cyan-300 font-semibold">23 citas</span> esta semana — 8 hoy, 6 mañana y 9 el resto.</p>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}

            {/* ── Pagos ── */}
            {active === 3 && (
              <motion.div key="pagos" variants={tabVariants} initial="enter" animate="center" exit="exit" transition={{ duration: 0.22 }} className="space-y-3">
                {/* Summary header */}
                <div className="flex items-center justify-between bg-gradient-to-r from-emerald-500/10 to-cyan-500/10 border border-emerald-400/20 rounded-xl px-4 py-3">
                  <div>
                    <div className="text-[9px] text-white/50 uppercase tracking-wider mb-0.5">Total · Mayo</div>
                    <div className="text-xl font-black text-white font-display tracking-tight syncita-shimmer">$38,290</div>
                  </div>
                  <div className="text-right">
                    <div className="flex items-center gap-1 justify-end mb-0.5">
                      <i className="fas fa-arrow-trend-up text-emerald-400 text-[10px]"></i>
                      <span className="text-emerald-300 text-[11px] font-bold">+14.2%</span>
                    </div>
                    <div className="text-[9px] text-white/40">vs Abril</div>
                  </div>
                </div>
                {/* Transaction list */}
                <div className="space-y-2">
                  {[
                    { desc: 'Consulta · Dra. Mora', amount: '+$45.00', time: 'hace 12 min', status: 'confirmado', color: 'emerald' },
                    { desc: 'Suscripción Pro · Clínica Central', amount: '+$120.00', time: 'hace 1 h', status: 'confirmado', color: 'emerald' },
                    { desc: 'Reembolso · Carlos R.', amount: '-$30.00', time: 'ayer', status: 'procesado', color: 'amber' },
                    { desc: 'Consulta · Dr. Vega', amount: '+$60.00', time: 'ayer', status: 'confirmado', color: 'emerald' },
                  ].map((tx, i) => (
                    <div key={i} className="flex items-center gap-3 bg-white/[0.03] border border-white/8 rounded-lg px-3 py-2">
                      <div className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 ${tx.color === 'emerald' ? 'bg-emerald-500/15 text-emerald-300' : 'bg-amber-500/15 text-amber-300'}`}>
                        <i className={`fas ${tx.color === 'emerald' ? 'fa-arrow-down' : 'fa-arrow-up'} text-[10px]`}></i>
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="text-white/90 text-[10px] font-semibold truncate">{tx.desc}</div>
                        <div className="text-white/35 text-[9px]">{tx.time} · Payphone</div>
                      </div>
                      <div className="text-right shrink-0">
                        <div className={`text-[11px] font-bold font-mono ${tx.color === 'emerald' ? 'text-emerald-300' : 'text-amber-300'}`}>{tx.amount}</div>
                        <div className={`text-[8px] ${tx.color === 'emerald' ? 'text-emerald-400/70' : 'text-amber-400/70'}`}>{tx.status}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Local styles */}
      <style>{`
        @keyframes syncita-spark-draw {
          0%   { stroke-dasharray: 600; stroke-dashoffset: 600; }
          60%  { stroke-dashoffset: 0; }
          100% { stroke-dashoffset: 0; }
        }
        .syncita-spark-line {
          stroke-dasharray: 600;
          animation: syncita-spark-draw 4s ease-out infinite;
          filter: drop-shadow(0 0 4px rgba(34,211,238,0.6));
        }
        .syncita-spark-dot { filter: drop-shadow(0 0 6px rgba(103,232,249,0.9)); }

        @keyframes syncita-shimmer-move {
          0%   { background-position: -200% 0; }
          100% { background-position: 200% 0; }
        }
        .syncita-shimmer {
          background: linear-gradient(90deg, #ffffff 0%, #67e8f9 45%, #ffffff 55%, #ffffff 100%);
          background-size: 200% 100%;
          -webkit-background-clip: text;
                  background-clip: text;
          -webkit-text-fill-color: transparent;
          animation: syncita-shimmer-move 5s linear infinite;
        }

        @keyframes syncita-bounce {
          0%, 60%, 100% { transform: translateY(0); opacity: 0.5; }
          30%            { transform: translateY(-3px); opacity: 1; }
        }
        .syncita-dot { animation: syncita-bounce 1.2s ease-in-out infinite; }
        .syncita-dot-1 { animation-delay: 0s; }
        .syncita-dot-2 { animation-delay: 0.15s; }
        .syncita-dot-3 { animation-delay: 0.3s; }

        @keyframes syncita-typing-show-dots {
          0%, 20%   { opacity: 1; height: auto; }
          25%, 90%  { opacity: 0; height: 0; }
          95%, 100% { opacity: 1; height: auto; }
        }
        @keyframes syncita-typing-show-msg {
          0%, 20%   { opacity: 0; transform: translateY(4px); }
          30%, 90%  { opacity: 1; transform: translateY(0); }
          100%      { opacity: 0; transform: translateY(4px); }
        }
        .syncita-typing-cycle .syncita-typing-dots {
          animation: syncita-typing-show-dots 6s ease-in-out infinite;
          overflow: hidden;
        }
        .syncita-typing-cycle .syncita-typing-msg {
          animation: syncita-typing-show-msg 6s ease-in-out infinite;
        }

        @keyframes syncita-cell-pulse {
          0%, 100% { transform: translateX(-50%) scale(1); opacity: 0.7; }
          50%      { transform: translateX(-50%) scale(2); opacity: 1; box-shadow: 0 0 6px rgba(52,211,153,0.8); }
        }
        .syncita-cell-pulse { animation: syncita-cell-pulse 2.5s ease-in-out infinite; }

        @media (prefers-reduced-motion: reduce) {
          .syncita-spark-line, .syncita-shimmer, .syncita-dot,
          .syncita-typing-cycle .syncita-typing-dots,
          .syncita-typing-cycle .syncita-typing-msg,
          .syncita-cell-pulse { animation: none !important; }
          .syncita-typing-cycle .syncita-typing-msg { opacity: 1; transform: none; }
          .syncita-typing-cycle .syncita-typing-dots { display: none; }
        }
      `}</style>
    </div>
  );
};

// ─── Shared bits ──────────────────────────────────────────────────────────────

const FeatureList: React.FC<{ features: Project['features'] }> = ({ features }) => (
  <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-zinc-200 bg-zinc-200">
    {features.map((f) => (
      <div key={f.title} className="bg-white p-4">
        <dt className="flex items-center gap-2 text-sm font-medium text-zinc-900">
          <i className={`${f.icon} w-4 text-center text-xs text-accent-600`} aria-hidden />
          {f.title}
        </dt>
        <dd className="mt-1 pl-6 text-xs text-zinc-500">{f.description}</dd>
      </div>
    ))}
  </dl>
);

const linkLabel = (type: string) => (type === 'github' ? 'Source code' : type === 'demo' ? 'Visit live site' : 'Case study');
const linkIcon = (type: string) =>
  type === 'github' ? 'fab fa-github' : type === 'demo' ? 'fas fa-arrow-up-right-from-square' : 'fas fa-book-open';

// ─── Flagship Card ────────────────────────────────────────────────────────────

const FlagshipCard: React.FC<{ project: Project }> = ({ project }) => {
  const live = project.links?.find((l) => l.type === 'demo');
  return (
    <Reveal>
      <article className="overflow-hidden rounded-2xl border border-zinc-200 bg-white">
        <div className="grid grid-cols-1 lg:grid-cols-2">
          {/* Content */}
          <div className="min-w-0 p-6 sm:p-8 lg:p-12">
            <div className="flex flex-wrap items-center gap-3">
              <span className="inline-flex h-6 items-center rounded-full bg-zinc-950 px-2.5 text-[11px] font-semibold tracking-wide text-white uppercase">
                Founder
              </span>
              <span className="text-sm text-zinc-500">{project.category}</span>
            </div>

            <div className="mt-6 flex items-center gap-3">
              {project.logo ? (
                <span className="inline-flex h-12 items-center rounded-lg bg-ink px-4">
                  <img src={project.logo} alt={project.title} className="h-7 w-auto object-contain" />
                </span>
              ) : (
                <h3 className="text-3xl font-semibold tracking-tight text-zinc-950">{project.title}</h3>
              )}
            </div>

            <p className="mt-6 leading-7 text-zinc-600">{project.description}</p>

            {project.responsibilities && (
              <div className="mt-8">
                <h4 className="text-sm font-semibold text-zinc-950">Key responsibilities</h4>
                <ul className="mt-4 space-y-3">
                  {project.responsibilities.map((r) => (
                    <li key={r} className="flex gap-3 text-sm leading-6 text-zinc-600">
                      <i className="fas fa-check mt-1.5 text-[10px] text-accent-600" aria-hidden />
                      <span>{r}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <div className="mt-8 flex flex-wrap gap-2">
              {project.technologies.map((t) => (
                <Tag key={t.name}>{t.name}</Tag>
              ))}
            </div>

            {project.links && project.links.length > 0 && (
              <div className="mt-8 flex flex-wrap gap-3">
                {project.links.map((link) => (
                  <a
                    key={link.url}
                    href={link.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={buttonClass(link.type === 'demo' ? 'primary' : 'secondary')}
                  >
                    {linkLabel(link.type)}
                    <i className={`${linkIcon(link.type)} text-xs`} aria-hidden />
                  </a>
                ))}
              </div>
            )}
          </div>

          {/* Visual */}
          <div className="min-w-0 border-t border-zinc-200 bg-zinc-50 p-6 sm:p-8 lg:border-t-0 lg:border-l lg:p-12">
            <div className="flex flex-col gap-6 lg:sticky lg:top-28">
            {live && (
              <a
                href={live.url}
                target="_blank"
                rel="noopener noreferrer"
                className="group flex items-center gap-3 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800 transition-colors hover:border-emerald-300"
              >
                <span className="relative flex h-2 w-2">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-60" />
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
                </span>
                <span className="flex-1">Live in production · {live.url.replace(/^https?:\/\//, '')}</span>
                <i
                  className="fas fa-arrow-up-right-from-square text-xs text-emerald-600 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                  aria-hidden
                />
              </a>
            )}
            <SyncitaTabsMockup />
            <FeatureList features={project.features} />
            </div>
          </div>
        </div>
      </article>
    </Reveal>
  );
};

// ─── Regular Project Card ─────────────────────────────────────────────────────

const ProjectCard: React.FC<{ project: Project }> = ({ project }) => {
  const [activeScreenshot, setActiveScreenshot] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);

  const screenshots = project.screenshots ?? (project.image ? [project.image] : []);
  const labels = project.screenshotLabels;

  return (
    <>
      <article className="flex h-full flex-col overflow-hidden rounded-2xl border border-zinc-200 bg-white">
        {/* Gallery */}
        {screenshots.length > 0 && (
          <div className="border-b border-zinc-200 bg-zinc-100 p-4 sm:p-6">
            <button
              type="button"
              onClick={() => setLightboxOpen(true)}
              className="group relative block aspect-[16/10] w-full cursor-zoom-in overflow-hidden rounded-lg bg-zinc-900 ring-1 ring-black/5"
              aria-label={`Open ${project.title} gallery`}
            >
              <img
                src={screenshots[activeScreenshot]}
                alt={labels?.[activeScreenshot] ?? `${project.title} screenshot ${activeScreenshot + 1}`}
                className="h-full w-full object-cover object-top transition-transform duration-500 group-hover:scale-[1.02]"
                loading="lazy"
              />
              <span className="absolute right-3 bottom-3 inline-flex h-8 items-center gap-2 rounded-md bg-black/70 px-3 text-xs font-medium text-white opacity-0 backdrop-blur transition-opacity group-hover:opacity-100">
                <i className="fas fa-expand text-[10px]" aria-hidden />
                View full screen
              </span>
            </button>

            {screenshots.length > 1 && (
              <div className="mt-4 flex items-center justify-between gap-4">
                <p className="min-w-0 truncate text-xs text-zinc-500">{labels?.[activeScreenshot]}</p>
                <div className="flex shrink-0 gap-2">
                  {screenshots.map((src, i) => (
                    <button
                      key={src}
                      type="button"
                      onClick={() => setActiveScreenshot(i)}
                      aria-label={labels?.[i] ?? `Screenshot ${i + 1}`}
                      aria-pressed={i === activeScreenshot}
                      className={`h-8 w-11 overflow-hidden rounded-md ring-1 transition-all ${
                        i === activeScreenshot ? 'ring-2 ring-zinc-950' : 'opacity-60 ring-zinc-300 hover:opacity-100'
                      }`}
                    >
                      <img src={src} alt="" className="h-full w-full object-cover object-top" loading="lazy" />
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        <div className="flex flex-1 flex-col p-6 sm:p-8">
          <p className="text-sm text-zinc-500">{project.category}</p>
          <h3 className="mt-1 text-xl font-semibold tracking-tight text-zinc-950">{project.title}</h3>
          <p className="mt-4 leading-7 text-zinc-600">{project.description}</p>

          <div className="mt-6">
            <FeatureList features={project.features} />
          </div>

          <div className="mt-6 flex flex-wrap gap-2">
            {project.technologies.map((t) => (
              <Tag key={t.name}>{t.name}</Tag>
            ))}
          </div>

          <div className="mt-auto pt-8">
            <div className="flex flex-wrap items-center justify-between gap-4 border-t border-zinc-200 pt-6">
              {project.company ? (
                <div className="flex items-center gap-3">
                  <span className="inline-flex h-9 items-center rounded-md bg-zinc-900 px-3">
                    <img src={project.company.logo} alt={project.company.name} className="h-5 w-auto object-contain" />
                  </span>
                  <span className="text-xs text-zinc-500">{project.company.description}</span>
                </div>
              ) : (
                <span className="inline-flex h-7 items-center rounded-full border border-zinc-200 px-3 text-xs font-medium text-zinc-600">
                  {project.type === 'personal' ? 'Personal project' : project.type === 'freelance' ? 'Freelance' : 'Enterprise'}
                </span>
              )}

              {project.links?.map((link) => (
                <a
                  key={link.url}
                  href={link.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 text-sm font-medium text-zinc-900 hover:text-accent-700"
                >
                  {linkLabel(link.type)}
                  <i className={`${linkIcon(link.type)} text-xs`} aria-hidden />
                </a>
              ))}
            </div>
          </div>
        </div>
      </article>

      {lightboxOpen && screenshots.length > 0 && (
        <Lightbox
          images={screenshots}
          labels={labels}
          startIndex={activeScreenshot}
          title={project.title}
          onClose={() => setLightboxOpen(false)}
        />
      )}
    </>
  );
};

export default Projects;
