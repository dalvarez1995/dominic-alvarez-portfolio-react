import { useEffect, useState } from 'react';
import { usePortfolioConfig } from '../hooks/usePortfolioConfig';
import { Container, Monogram } from './ui/primitives';

export default function Footer() {
  const { config } = usePortfolioConfig();
  const { personal, contact } = config;
  const currentYear = new Date().getFullYear();
  const [showTop, setShowTop] = useState(false);

  useEffect(() => {
    const onScroll = () => setShowTop(window.scrollY > 800);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <footer className="border-t border-white/10 bg-ink text-zinc-400">
      <Container>
        <div className="flex flex-col gap-6 py-10 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <Monogram size={28} />
            <div className="text-sm">
              <p className="font-medium text-white">{personal.name}</p>
              <p className="text-xs text-zinc-500">&copy; {currentYear} DomalTech. All rights reserved.</p>
            </div>
          </div>

          <div className="flex items-center gap-1">
            {contact.social.map((s) => (
              <a
                key={s.name}
                href={s.url}
                target={s.url.startsWith('mailto:') ? undefined : '_blank'}
                rel="noopener noreferrer"
                aria-label={s.name}
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg transition-colors hover:bg-white/5 hover:text-white"
              >
                <i className={`${s.icon} text-base`} aria-hidden />
              </a>
            ))}
          </div>
        </div>
      </Container>

      <button
        type="button"
        onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
        className={`fixed right-6 bottom-6 z-40 inline-flex h-11 w-11 items-center justify-center rounded-full border border-zinc-200 bg-white text-zinc-700 shadow-lg shadow-black/5 transition-all duration-300 hover:text-zinc-950 ${
          showTop ? 'translate-y-0 opacity-100' : 'pointer-events-none translate-y-2 opacity-0'
        }`}
        title="Back to top"
        aria-label="Back to top"
      >
        <i className="fas fa-arrow-up text-sm" aria-hidden />
      </button>
    </footer>
  );
}
