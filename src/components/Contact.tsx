import { useState } from 'react';
import { usePortfolioConfig } from '../hooks/usePortfolioConfig';
import { Reveal, Section, SectionHeader } from './ui/primitives';
import { buttonClass } from './ui/helpers';

export default function Contact() {
  const { config } = usePortfolioConfig();
  const { contact } = config;
  const [copied, setCopied] = useState(false);

  const linkedin = contact.social.find((s) => s.name === 'LinkedIn');
  const channels = contact.social.filter((s) => s.name !== 'Email');

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(contact.email);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      window.location.href = `mailto:${contact.email}`;
    }
  };

  return (
    <Section id="contact" tone="ink" className="overflow-hidden">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 [background-image:radial-gradient(rgb(255_255_255/0.06)_1px,transparent_1px)] [background-size:24px_24px] [mask-image:radial-gradient(ellipse_60%_60%_at_20%_0%,black,transparent)]"
      />

      <div className="relative">
        <SectionHeader
          index="04"
          eyebrow="Get In Touch"
          title="Let's Create Something Extraordinary"
          description="Whether you need a full-stack web application, technical leadership, or digital transformation consulting, I'm here to help turn your vision into reality."
          invert
        />

        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-16">
          <Reveal className="min-w-0 lg:col-span-7">
            <p className="text-sm text-zinc-400">
              Ready to bring your ideas to life? Let's discuss your next project and create something amazing together.
            </p>
            <a
              href={`mailto:${contact.email}`}
              className="mt-4 block text-2xl font-semibold tracking-tight break-all text-white underline decoration-white/20 decoration-2 underline-offset-8 transition-colors hover:decoration-accent-400 sm:text-3xl md:text-4xl"
            >
              {contact.email}
            </a>

            <div className="mt-10 flex flex-col gap-3 sm:flex-row">
              <a href={`mailto:${contact.email}`} className={buttonClass('invert', 'lg')}>
                <i className="far fa-envelope text-sm" aria-hidden />
                Send Email
              </a>
              <button
                type="button"
                onClick={copyEmail}
                className="inline-flex h-12 items-center justify-center gap-2 rounded-lg border border-white/15 px-6 text-[15px] font-medium text-white transition-colors hover:border-white/30 hover:bg-white/5"
                aria-live="polite"
              >
                <i className={`fas ${copied ? 'fa-check' : 'fa-copy'} text-sm`} aria-hidden />
                {copied ? 'Copied' : 'Copy address'}
              </button>
              {linkedin && (
                <a
                  href={linkedin.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-12 items-center justify-center gap-2 rounded-lg border border-white/15 px-6 text-[15px] font-medium text-white transition-colors hover:border-white/30 hover:bg-white/5"
                >
                  <i className="fab fa-linkedin-in text-sm" aria-hidden />
                  Connect on LinkedIn
                </a>
              )}
            </div>
          </Reveal>

          <Reveal delay={0.08} className="lg:col-span-5">
            <ul className="divide-y divide-white/10 border-y border-white/10">
              {channels.map((s) => (
                <li key={s.name}>
                  <a
                    href={s.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group flex h-16 items-center gap-4 text-zinc-300 transition-colors hover:text-white"
                  >
                    <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-white/5 ring-1 ring-white/10">
                      <i className={`${s.icon} text-sm`} aria-hidden />
                    </span>
                    <span className="flex-1 font-medium">{s.name}</span>
                    <i
                      className="fas fa-arrow-right text-xs text-zinc-500 transition-transform group-hover:translate-x-1 group-hover:text-white"
                      aria-hidden
                    />
                  </a>
                </li>
              ))}
            </ul>
          </Reveal>
        </div>
      </div>
    </Section>
  );
}
