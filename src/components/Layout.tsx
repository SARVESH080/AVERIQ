import React, { useEffect, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  Ambulance,
  BookOpen,
  Building2,
  Cpu,
  GitBranch,
  History,
  LayoutDashboard,
  Menu,
  RotateCcw,
  Satellite,
  ShieldCheck,
  Siren,
  Sparkles,
  X,
} from 'lucide-react';
import { useAveriq } from '../context/AveriqContext';
import { NavSection } from '../types/averiq';
import { BrandLockup } from './Brand';

type IconType = React.ComponentType<{ className?: string }>;

interface NavItem {
  id: NavSection;
  label: string;
  icon: IconType;
}

const NAV_GROUPS: Array<{ label: string; items: NavItem[] }> = [
  {
    label: 'Live operations',
    items: [
      { id: 'overview', label: 'Command Dashboard', icon: LayoutDashboard },
      { id: 'emergency-management', label: 'Emergency Management', icon: Siren },
      { id: 'multi-emergency', label: 'Multi-Emergency', icon: GitBranch },
      { id: 'ambulance-fleet', label: 'Ambulance Fleet', icon: Ambulance },
      { id: 'hospital-network', label: 'Hospital Network', icon: Building2 },
    ],
  },
  {
    label: 'Trust & intelligence',
    items: [
      { id: 'gps-trust', label: 'GPS Trust Monitor', icon: Satellite },
      { id: 'agent-monitoring', label: 'AI Agent Monitoring', icon: Cpu },
    ],
  },
  {
    label: 'Audit & oversight',
    items: [
      { id: 'dispatch-history', label: 'Dispatch History', icon: History },
      { id: 'system-alerts', label: 'System Alerts', icon: AlertTriangle },
    ],
  },
  {
    label: 'Product guide',
    items: [
      { id: 'how-it-works', label: 'How AVERIQ Works', icon: BookOpen },
      { id: 'impact', label: 'Innovation & Impact', icon: Sparkles },
    ],
  },
];

const ALL_NAV_ITEMS = NAV_GROUPS.flatMap((group) => group.items);

const SECTION_SUBTITLES: Record<string, string> = {
  overview: 'Sector Chennai · live operational picture',
  'emergency-management': 'Register, assess, allocate and approve',
  'multi-emergency': 'Concurrent demand and contention resolution',
  'ambulance-fleet': 'Unit readiness, equipment and telemetry',
  'hospital-network': 'Bed and ICU capacity across the network',
  'gps-trust': 'Signal reliability and anomaly quarantine',
  'agent-monitoring': 'Decision pipeline and inter-agent handoffs',
  'dispatch-history': 'Immutable audit trail and decision journal',
  'system-alerts': 'Watchdogs, anomalies and contention alerts',
  'how-it-works': 'Product guide',
  impact: 'Product guide',
};

const BADGE_TONES: Record<string, string> = {
  accent: 'border-accent/35 bg-accent/10 text-accent',
  ok: 'border-ok/35 bg-ok/10 text-ok',
  warn: 'border-warn/35 bg-warn/10 text-warn',
  danger: 'border-danger/35 bg-danger/10 text-danger',
};

export const Layout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const {
    activeSection,
    setActiveSection,
    cases,
    alerts,
    ambulances,
    dispatcherDecisions,
    demoBannerMessage,
    clearBanner,
    resetDemoState,
  } = useAveriq();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [clock, setClock] = useState(() =>
    new Date().toLocaleTimeString('en-GB', { timeZone: 'Asia/Kolkata', hour12: false })
  );

  useEffect(() => {
    const t = setInterval(() => {
      setClock(new Date().toLocaleTimeString('en-GB', { timeZone: 'Asia/Kolkata', hour12: false }));
    }, 1000);
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [activeSection]);

  const openCases = cases.filter(
    (c) =>
      c.lifecycleStatus === 'Awaiting Approval' || c.lifecycleStatus === 'Reassignment Pending'
  ).length;
  const liveCases = cases.filter(
    (c) =>
      c.lifecycleStatus === 'Awaiting Approval' ||
      c.lifecycleStatus === 'Active Dispatch' ||
      c.lifecycleStatus === 'Reassignment Pending'
  ).length;
  const unresolvedAlertsCount = alerts.filter((a) => !a.acknowledged).length;
  const verifiedAvailableCount = ambulances.filter(
    (a) => a.status === 'Available' && a.gpsScore >= 70
  ).length;
  const gpsFlaggedCount = ambulances.filter((a) => a.gpsScore < 70).length;

  const currentNav = ALL_NAV_ITEMS.find((n) => n.id === activeSection);

  const getBadge = (id: NavSection): { label: string | number; tone: keyof typeof BADGE_TONES } | null => {
    if (id === 'emergency-management' && openCases > 0) {
      return { label: `${openCases} to review`, tone: 'warn' };
    }
    if (id === 'multi-emergency') {
      if (liveCases > 1) return { label: `${liveCases} live`, tone: 'accent' };
      return null;
    }
    if (id === 'ambulance-fleet') {
      return { label: `${verifiedAvailableCount} ready`, tone: 'ok' };
    }
    if (id === 'gps-trust' && gpsFlaggedCount > 0) {
      return { label: `${gpsFlaggedCount} flagged`, tone: 'danger' };
    }
    if (id === 'dispatch-history' && dispatcherDecisions.length > 0) {
      return { label: dispatcherDecisions.length, tone: 'accent' };
    }
    if (id === 'system-alerts' && unresolvedAlertsCount > 0) {
      return { label: unresolvedAlertsCount, tone: 'danger' };
    }
    return null;
  };

  const navigate = (section: NavSection) => {
    setActiveSection(section);
    setMobileMenuOpen(false);
  };

  const renderSidebarContent = () => (
    <div className="flex h-full flex-col justify-between">
      <div>
        <div className="flex items-center justify-between border-b border-line px-5 py-4">
          <button
            type="button"
            onClick={() => navigate('home')}
            className="rounded-lg"
            aria-label="Back to AVERIQ landing page"
          >
            <BrandLockup subtitle="Command IQ · 108 EMS" />
          </button>
          <button
            type="button"
            onClick={() => setMobileMenuOpen(false)}
            className="rounded-lg p-1 text-muted hover:bg-elevated hover:text-ink lg:hidden"
            aria-label="Close navigation menu"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="px-3 py-4" aria-label="Dashboard navigation">
          {NAV_GROUPS.map((group) => (
            <div key={group.label} className="mb-5 last:mb-0">
              <div className="px-2.5 pb-2 text-[10px] font-semibold uppercase tracking-[0.16em] text-faint">
                {group.label}
              </div>
              <div className="space-y-1">
                {group.items.map((item) => {
                  const Icon = item.icon;
                  const active = activeSection === item.id;
                  const badge = getBadge(item.id);
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => navigate(item.id)}
                      aria-current={active ? 'page' : undefined}
                      className={`group flex w-full items-center justify-between gap-2 rounded-lg border px-3 py-2 text-left text-sm font-medium transition ${
                        active
                          ? 'border-accent/40 bg-accent/10 text-accent'
                          : 'border-transparent text-muted hover:border-line hover:bg-elevated hover:text-ink'
                      }`}
                    >
                      <span className="flex min-w-0 items-center gap-2.5">
                        <Icon
                          className={`h-4 w-4 shrink-0 ${
                            active ? 'text-accent' : 'text-faint group-hover:text-muted'
                          }`}
                        />
                        <span className="truncate">{item.label}</span>
                      </span>
                      {badge && (
                        <span
                          className={`shrink-0 whitespace-nowrap rounded border px-1.5 py-0.5 font-mono-tech text-[10px] font-semibold ${BADGE_TONES[badge.tone]}`}
                        >
                          {badge.label}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>
      </div>

      <div className="space-y-3 border-t border-line p-4">
        <div className="rounded-lg border border-line bg-rail p-3">
          <div className="flex items-center justify-between text-xs">
            <span className="flex items-center gap-1.5 font-medium text-ok">
              <ShieldCheck className="h-3.5 w-3.5 text-ok" />
              3 AI agents online
            </span>
            <span className="font-mono-tech text-[11px] text-faint">Rules v2.4</span>
          </div>
          <p className="mt-1.5 text-[11px] leading-relaxed text-muted">
            Advanced Verification &amp; Emergency Response IQ · human-supervised dispatch prototype.
          </p>
        </div>

        <button
          type="button"
          onClick={resetDemoState}
          className="flex w-full items-center justify-center gap-2 rounded-lg border border-line bg-elevated px-3 py-2 text-xs font-medium text-muted transition hover:border-accent/40 hover:text-accent"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          Reset demo scenario
        </button>

        <button
          type="button"
          onClick={() => navigate('home')}
          className="flex w-full items-center justify-center gap-2 rounded-lg px-3 py-1.5 text-[11px] font-medium text-faint transition hover:text-accent"
        >
          Back to landing page
        </button>

        <div className="text-center text-[11px] text-faint">K! Hacks 4.0 · Team FOREX</div>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-canvas text-ink">
      <a
        href="#dashboard-content"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-accent focus:px-3 focus:py-2 focus:text-xs focus:font-semibold focus:text-canvas"
      >
        Skip to content
      </a>

      {/* Desktop Sidebar */}
      <aside className="hidden w-[276px] shrink-0 border-r border-line bg-surface lg:block">
        <div className="sticky top-0 h-screen overflow-y-auto">{renderSidebarContent()}</div>
      </aside>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-black/70 backdrop-blur-xs"
            onClick={() => setMobileMenuOpen(false)}
            aria-hidden="true"
          />
          <aside className="relative z-10 h-full w-72 border-r border-line bg-surface">
            {renderSidebarContent()}
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex flex-wrap items-center justify-between gap-3 border-b border-line bg-surface/95 px-4 py-3 backdrop-blur-md sm:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="rounded-lg border border-line bg-elevated p-2 text-muted hover:text-ink lg:hidden"
              aria-label="Open navigation menu"
            >
              <Menu className="h-4 w-4" />
            </button>
            <div>
              <h1 className="font-display text-base font-bold tracking-tight text-ink sm:text-lg">
                {currentNav?.label ?? 'Command Dashboard'}
              </h1>
              <p className="text-[11px] text-faint">
                {SECTION_SUBTITLES[activeSection] ?? 'Control room console #01'}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <div className="inline-flex items-center gap-2 rounded-md border border-accent/35 bg-accent/10 px-3 py-1 text-[11px] font-semibold tracking-wider text-accent">
              <span className="h-2 w-2 rounded-full bg-ok" />
              SIMULATION MODE – DEMONSTRATION DATA
            </div>

            <div className="hidden items-center gap-1.5 rounded-md border border-line bg-canvas px-2.5 py-1 font-mono-tech text-xs text-muted sm:inline-flex">
              <Activity className="h-3.5 w-3.5 text-ok" />
              <span>IST {clock}</span>
            </div>
          </div>
        </header>

        {demoBannerMessage && (
          <div className="animate-enter flex items-center justify-between gap-3 border-b border-accent/30 bg-accent/10 px-4 py-2 text-xs text-accent sm:px-6">
            <span className="font-medium">{demoBannerMessage}</span>
            <button
              type="button"
              onClick={clearBanner}
              className="shrink-0 rounded px-2 py-0.5 text-accent/80 hover:bg-accent/20 hover:text-accent"
            >
              Dismiss
            </button>
          </div>
        )}

        <main id="dashboard-content" className="mx-auto w-full max-w-[1440px] flex-1 p-4 sm:p-6">
          {children}
        </main>
      </div>
    </div>
  );
};
