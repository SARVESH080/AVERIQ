import React, { useEffect, useState } from 'react';
import { ArrowRight, Menu, ShieldCheck, X } from 'lucide-react';
import { useAveriq } from '../context/AveriqContext';
import { NavSection } from '../types/averiq';
import { BrandLockup } from './Brand';

const SITE_LINKS: Array<{ id: NavSection; label: string }> = [
  { id: 'home', label: 'Overview' },
  { id: 'how-it-works', label: 'How it works' },
  { id: 'impact', label: 'Innovation & impact' },
];

export const MarketingShell: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { activeSection, setActiveSection } = useAveriq();
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [activeSection]);

  const go = (section: NavSection) => {
    setActiveSection(section);
    setMenuOpen(false);
  };

  return (
    <div className="flex min-h-screen flex-col bg-canvas text-ink">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-accent focus:px-3 focus:py-2 focus:text-xs focus:font-semibold focus:text-accent-foreground"
      >
        Skip to content
      </a>

      <header className="sticky top-0 z-40 border-b border-line bg-surface/85 backdrop-blur-md">
        <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between gap-4 px-5 sm:px-8">
          <button
            type="button"
            onClick={() => go('home')}
            className="shrink-0 rounded-lg"
            aria-label="AVERIQ home"
          >
            <BrandLockup />
          </button>

          <nav className="hidden items-center gap-1 md:flex" aria-label="Site navigation">
            {SITE_LINKS.map((link) => {
              const active = activeSection === link.id;
              return (
                <button
                  key={link.id}
                  type="button"
                  onClick={() => go(link.id)}
                  aria-current={active ? 'page' : undefined}
                  className={`rounded-[10px] px-3.5 py-2 text-[13px] font-medium transition-colors ${
                    active
                      ? 'bg-accent-soft text-accent-ink'
                      : 'text-muted hover:bg-hover hover:text-ink'
                  }`}
                >
                  {link.label}
                </button>
              );
            })}
          </nav>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => go('overview')}
              className="hidden h-10 items-center gap-2 rounded-[10px] bg-accent px-4 text-[13px] font-semibold text-accent-foreground shadow-xs transition-colors hover:bg-accent-strong sm:inline-flex"
            >
              Open live dashboard
              <ArrowRight className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => setMenuOpen((v) => !v)}
              className="rounded-lg border border-line bg-surface p-2 text-muted hover:bg-hover hover:text-ink md:hidden"
              aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={menuOpen}
            >
              {menuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
          </div>
        </div>

        {menuOpen && (
          <div className="border-t border-line bg-surface px-5 py-3 md:hidden">
            <nav className="flex flex-col gap-1" aria-label="Mobile site navigation">
              {SITE_LINKS.map((link) => (
                <button
                  key={link.id}
                  type="button"
                  onClick={() => go(link.id)}
                  className={`rounded-lg px-3 py-2.5 text-left text-sm font-medium ${
                    activeSection === link.id
                      ? 'bg-accent-soft text-accent-ink'
                      : 'text-muted hover:bg-hover hover:text-ink'
                  }`}
                >
                  {link.label}
                </button>
              ))}
              <button
                type="button"
                onClick={() => go('overview')}
                className="mt-2 inline-flex h-11 items-center justify-center gap-2 rounded-[10px] bg-accent px-4 text-sm font-semibold text-accent-foreground"
              >
                Open live dashboard
                <ArrowRight className="h-4 w-4" />
              </button>
            </nav>
          </div>
        )}
      </header>

      <main id="main-content" className="mx-auto w-full max-w-6xl flex-1 px-5 py-10 sm:px-8 sm:py-14">
        {children}
      </main>

      <footer className="border-t border-line bg-surface/50">
        <div className="mx-auto grid w-full max-w-6xl gap-8 px-5 py-10 sm:px-8 md:grid-cols-[1.4fr_1fr_1fr]">
          <div>
            <BrandLockup />
            <p className="mt-3 max-w-sm text-xs leading-relaxed text-muted">
              AVERIQ helps emergency control rooms trust their data, match the right unit and hospital
              to each incident, and keep a human dispatcher in command of every decision.
            </p>
          </div>
          <div>
            <div className="text-[11px] font-semibold uppercase tracking-[0.16em] text-faint">
              Product
            </div>
            <div className="mt-3 flex flex-col items-start gap-2 text-xs text-muted">
              <button type="button" onClick={() => go('home')} className="hover:text-accent">
                Overview
              </button>
              <button type="button" onClick={() => go('how-it-works')} className="hover:text-accent">
                How AVERIQ works
              </button>
              <button type="button" onClick={() => go('impact')} className="hover:text-accent">
                Innovation &amp; impact
              </button>
              <button type="button" onClick={() => go('overview')} className="hover:text-accent">
                Live command dashboard
              </button>
            </div>
          </div>
          <div>
            <div className="inline-flex items-center gap-1.5 rounded-md border border-warn/35 bg-warn/10 px-2.5 py-1 text-[11px] font-semibold text-warn">
              <ShieldCheck className="h-3.5 w-3.5" />
              Prototype · simulation data
            </div>
            <p className="mt-3 text-xs leading-relaxed text-muted">
              Built for K! Hacks 4.0 by Team FOREX. This is a decision-support demonstration using
              simulated incidents and fleet telemetry — not a medical device or a live emergency
              service.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
};
