import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Activity,
  Ambulance,
  ArrowUpRight,
  BarChart3,
  Bell,
  Bot,
  ChevronDown,
  Hospital,
  LayoutDashboard,
  MapPin,
  Menu,
  RotateCcw,
  Route,
  Search,
  Settings,
  ShieldAlert,
  ShieldCheck,
  Siren,
  Sparkles,
  X,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { useAveriq } from '../context/AveriqContext';
import { NavSection } from '../types/averiq';
import { BrandLockup } from './Brand';

type IconType = LucideIcon;

interface NavItem {
  id: NavSection;
  label: string;
  icon: IconType;
}

const NAV_GROUPS: Array<{ label: string; items: NavItem[] }> = [
  {
    label: 'Operations',
    items: [
      { id: 'overview', label: 'Overview', icon: LayoutDashboard },
      { id: 'emergency-management', label: 'Emergency Monitoring', icon: Siren },
      { id: 'ambulance-fleet', label: 'Ambulance Fleet', icon: Ambulance },
      { id: 'gps-trust', label: 'Live GPS Tracking', icon: MapPin },
      { id: 'agent-monitoring', label: 'AI Agents', icon: Bot },
      { id: 'hospital-network', label: 'Hospital Network', icon: Hospital },
      { id: 'multi-emergency', label: 'Route Optimisation', icon: Route },
      { id: 'analytics', label: 'Analytics', icon: BarChart3 },
      { id: 'dispatch-history', label: 'Activity Logs', icon: Activity },
    ],
  },
  {
    label: 'Oversight',
    items: [{ id: 'system-alerts', label: 'System Alerts', icon: ShieldAlert }],
  },
  {
    label: 'Product guide',
    items: [
      { id: 'how-it-works', label: 'How AVERIQ Works', icon: ShieldCheck },
      { id: 'impact', label: 'Innovation & Impact', icon: Sparkles },
    ],
  },
];

const ALL_NAV_ITEMS = NAV_GROUPS.flatMap((group) => group.items);

const SECTION_META: Record<string, { title: string; subtitle: string }> = {
  overview: { title: 'Operations Overview', subtitle: 'Sector Chennai · live operational picture' },
  'emergency-management': {
    title: 'Emergency Monitoring',
    subtitle: 'Register, assess, allocate and approve',
  },
  'multi-emergency': {
    title: 'Route Optimisation',
    subtitle: 'Concurrent demand, corridors and contention resolution',
  },
  'ambulance-fleet': { title: 'Ambulance Fleet', subtitle: 'Unit readiness, equipment and telemetry' },
  'hospital-network': {
    title: 'Hospital Network',
    subtitle: 'Bed and ICU capacity across the network',
  },
  'gps-trust': { title: 'Live GPS Tracking', subtitle: 'Signal reliability and anomaly quarantine' },
  'agent-monitoring': { title: 'AI Agents', subtitle: 'Decision pipeline and inter-agent handoffs' },
  'dispatch-history': {
    title: 'Activity Logs',
    subtitle: 'Immutable audit trail and decision journal',
  },
  'system-alerts': { title: 'System Alerts', subtitle: 'Watchdogs, anomalies and contention alerts' },
  analytics: { title: 'Analytics', subtitle: 'Fleet, response and capacity intelligence' },
  'how-it-works': { title: 'How AVERIQ Works', subtitle: 'Product guide' },
  impact: { title: 'Innovation & Impact', subtitle: 'Product guide' },
};

const BADGE_TONES: Record<string, string> = {
  accent: 'bg-accent/15 text-accent',
  ok: 'bg-ok/15 text-ok',
  warn: 'bg-warn/15 text-warn',
  danger: 'bg-danger/15 text-danger',
};

interface SearchResult {
  key: string;
  kind: string;
  label: string;
  sub: string;
  icon: IconType;
  run: () => void;
}

export const Layout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const {
    activeSection,
    setActiveSection,
    cases,
    alerts,
    ambulances,
    hospitals,
    setSelectedCaseId,
    dispatcherDecisions,
    acknowledgeAlert,
    demoBannerMessage,
    clearBanner,
    resetDemoState,
  } = useAveriq();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [openMenu, setOpenMenu] = useState<'settings' | 'profile' | null>(null);
  const [notifOpen, setNotifOpen] = useState(false);
  const [headerProfileOpen, setHeaderProfileOpen] = useState(false);
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [searchOpen, setSearchOpen] = useState(false);
  const [clock, setClock] = useState(() =>
    new Date().toLocaleTimeString('en-GB', { timeZone: 'Asia/Kolkata', hour12: false })
  );

  const desktopSearchRef = useRef<HTMLInputElement>(null);
  const mobileSearchRef = useRef<HTMLInputElement>(null);
  const sidebarBottomRef = useRef<HTMLDivElement>(null);
  const notifRef = useRef<HTMLDivElement>(null);
  const headerProfileRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const t = setInterval(() => {
      setClock(new Date().toLocaleTimeString('en-GB', { timeZone: 'Asia/Kolkata', hour12: false }));
    }, 1000);
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
    setMobileMenuOpen(false);
    setNotifOpen(false);
    setHeaderProfileOpen(false);
    setOpenMenu(null);
  }, [activeSection]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setMobileSearchOpen(true);
        setSearchOpen(true);
        requestAnimationFrame(() => {
          if (window.innerWidth >= 640) desktopSearchRef.current?.focus();
          else mobileSearchRef.current?.focus();
        });
      }
      if (e.key === 'Escape') {
        setSearchOpen(false);
        setNotifOpen(false);
        setHeaderProfileOpen(false);
        setOpenMenu(null);
        setMobileSearchOpen(false);
        setMobileMenuOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  useEffect(() => {
    const onPointerDown = (e: MouseEvent) => {
      const target = e.target as Node;
      if (openMenu && sidebarBottomRef.current && !sidebarBottomRef.current.contains(target)) {
        setOpenMenu(null);
      }
      if (notifOpen && notifRef.current && !notifRef.current.contains(target)) {
        setNotifOpen(false);
      }
      if (
        headerProfileOpen &&
        headerProfileRef.current &&
        !headerProfileRef.current.contains(target)
      ) {
        setHeaderProfileOpen(false);
      }
    };
    document.addEventListener('mousedown', onPointerDown);
    return () => document.removeEventListener('mousedown', onPointerDown);
  }, [openMenu, notifOpen, headerProfileOpen]);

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
  const unreadAlerts = alerts.filter((a) => !a.acknowledged);
  const verifiedAvailableCount = ambulances.filter(
    (a) => a.status === 'Available' && a.gpsScore >= 70
  ).length;
  const gpsFlaggedCount = ambulances.filter((a) => a.gpsScore < 70).length;

  const meta = SECTION_META[activeSection] ?? { title: 'Operations Overview', subtitle: '' };

  const getBadge = (id: NavSection): { label: string | number; tone: keyof typeof BADGE_TONES } | null => {
    if (id === 'emergency-management' && openCases > 0) {
      return { label: openCases, tone: 'warn' };
    }
    if (id === 'multi-emergency' && liveCases > 1) {
      return { label: liveCases, tone: 'accent' };
    }
    if (id === 'gps-trust' && gpsFlaggedCount > 0) {
      return { label: gpsFlaggedCount, tone: 'danger' };
    }
    if (id === 'dispatch-history' && dispatcherDecisions.length > 0) {
      return { label: dispatcherDecisions.length, tone: 'accent' };
    }
    if (id === 'system-alerts' && unreadAlerts.length > 0) {
      return { label: unreadAlerts.length, tone: 'danger' };
    }
    return null;
  };

  const navigate = (section: NavSection) => {
    setActiveSection(section);
    setMobileMenuOpen(false);
    setSearchOpen(false);
    setQuery('');
    setNotifOpen(false);
    setHeaderProfileOpen(false);
  };

  const results = useMemo<SearchResult[]>(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    const out: SearchResult[] = [];

    ALL_NAV_ITEMS.forEach((item) => {
      if (item.label.toLowerCase().includes(q)) {
        out.push({
          key: `page-${item.id}`,
          kind: 'Page',
          label: item.label,
          sub: SECTION_META[item.id]?.subtitle ?? 'Open page',
          icon: item.icon,
          run: () => navigate(item.id),
        });
      }
    });
    cases.forEach((c) => {
      if (
        `${c.id} ${c.location} ${c.emergencyType} ${c.zone} ${c.lifecycleStatus}`
          .toLowerCase()
          .includes(q)
      ) {
        out.push({
          key: c.id,
          kind: 'Emergency',
          label: `${c.id} · ${c.emergencyType}`,
          sub: `${c.lifecycleStatus} · ${c.zone}`,
          icon: Siren,
          run: () => {
            setSelectedCaseId(c.id);
            navigate('emergency-management');
          },
        });
      }
    });
    ambulances.forEach((a) => {
      if (`${a.id} ${a.locationName} ${a.callsign} ${a.unitTier} ${a.zone}`.toLowerCase().includes(q)) {
        out.push({
          key: a.id,
          kind: 'Unit',
          label: `${a.callsign} · ${a.unitTier}`,
          sub: `${a.status} · ${a.locationName}`,
          icon: Ambulance,
          run: () => navigate('ambulance-fleet'),
        });
      }
    });
    hospitals.forEach((h) => {
      if (`${h.name} ${h.shortName} ${h.district} ${h.capabilityTier}`.toLowerCase().includes(q)) {
        out.push({
          key: h.id,
          kind: 'Hospital',
          label: h.name,
          sub: `${h.availableBeds} beds · ${h.availableIcuBeds} ICU free`,
          icon: Hospital,
          run: () => navigate('hospital-network'),
        });
      }
    });
    return out.slice(0, 8);
  }, [query, cases, ambulances, hospitals]);

  const handleSearchKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && results.length > 0) {
      e.preventDefault();
      results[0].run();
    }
    if (e.key === 'Escape') {
      setSearchOpen(false);
      setMobileSearchOpen(false);
      e.currentTarget.blur();
    }
  };

  const renderSearchPanel = () => {
    if (!searchOpen) return null;
    if (query.trim().length === 0) {
      return (
        <div className="animate-enter absolute left-0 right-0 top-full z-50 mt-2 rounded-[12px] border border-line bg-elevated p-3 text-xs text-muted shadow-2xl shadow-black/40">
          Search pages, emergencies, ambulances and hospitals.
          <span className="mt-1.5 block text-[11px] text-faint">
            Try “cardiac”, “AMB-108”, “ICU” or “GPS”.
          </span>
        </div>
      );
    }
    return (
      <div className="animate-enter absolute left-0 right-0 top-full z-50 mt-2 max-h-80 overflow-y-auto rounded-[12px] border border-line bg-elevated p-1.5 shadow-2xl shadow-black/40">
        {results.length === 0 ? (
          <p className="px-3 py-4 text-xs text-muted">No matches for “{query}”.</p>
        ) : (
          results.map((r) => {
            const Icon = r.icon;
            return (
              <button
                key={r.key}
                type="button"
                onMouseDown={(e) => e.preventDefault()}
                onClick={r.run}
                className="flex w-full items-center gap-3 rounded-lg px-2.5 py-2 text-left transition-colors hover:bg-hover"
              >
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-line bg-surface text-accent">
                  <Icon className="h-4 w-4" strokeWidth={1.8} />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[13px] font-medium text-ink">{r.label}</span>
                  <span className="block truncate text-[11px] text-faint">{r.sub}</span>
                </span>
                <span className="shrink-0 rounded border border-line px-1.5 py-0.5 text-[10px] font-medium text-muted">
                  {r.kind}
                </span>
              </button>
            );
          })
        )}
      </div>
    );
  };

  const renderSidebarContent = () => (
    <div className="flex h-full flex-col">
      <div className="flex h-16 shrink-0 items-center justify-between border-b border-line px-5">
        <button
          type="button"
          onClick={() => navigate('home')}
          className="rounded-lg"
          aria-label="AVERIQ home"
        >
          <BrandLockup />
        </button>
        <button
          type="button"
          onClick={() => setMobileMenuOpen(false)}
          className="rounded-lg p-1.5 text-muted transition-colors hover:bg-elevated hover:text-ink lg:hidden"
          aria-label="Close navigation menu"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <nav
        className="flex-1 space-y-5 overflow-y-auto px-3 py-4"
        aria-label="Dashboard navigation"
      >
        {NAV_GROUPS.map((group) => (
          <div key={group.label}>
            <div className="px-3 pb-2 text-[10.5px] font-semibold uppercase tracking-[0.14em] text-faint">
              {group.label}
            </div>
            <div className="space-y-0.5">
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
                    className={`group relative flex w-full items-center justify-between gap-2 rounded-[10px] px-3 py-2 text-left text-[13px] font-medium transition-colors duration-150 ${
                      active
                        ? 'bg-accent/10 text-accent'
                        : 'text-muted hover:bg-elevated/70 hover:text-ink'
                    }`}
                  >
                    {active && (
                      <span
                        className="absolute inset-y-2 left-0 w-[2.5px] rounded-full bg-accent"
                        aria-hidden="true"
                      />
                    )}
                    <span className="flex min-w-0 items-center gap-3">
                      <Icon
                        className={`h-[18px] w-[18px] shrink-0 ${
                          active ? 'text-accent' : 'text-faint group-hover:text-muted'
                        }`}
                        strokeWidth={1.8}
                      />
                      <span className="truncate">{item.label}</span>
                    </span>
                    {badge && (
                      <span
                        className={`shrink-0 rounded-full px-1.5 py-0.5 font-mono-tech text-[10px] font-semibold leading-none ${
                          BADGE_TONES[badge.tone]
                        }`}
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

      <div ref={sidebarBottomRef} className="relative shrink-0 space-y-2 border-t border-line p-3">
        {/* System status */}
        <div className="rounded-[12px] border border-line bg-surface/70 p-3">
          <div className="flex items-center justify-between gap-2">
            <span className="flex items-center gap-2 text-xs font-medium text-ink">
              <span className="relative flex h-2 w-2" aria-hidden="true">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-ok opacity-50" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-ok" />
              </span>
              All systems operational
            </span>
          </div>
          <div className="mt-2.5 flex items-center justify-between text-[11px] text-muted">
            <span className="flex items-center gap-1.5">
              <Bot className="h-3.5 w-3.5 text-accent" strokeWidth={1.8} />3 AI agents online
            </span>
            <span className="font-mono-tech text-[10.5px] text-faint">Rules v2.4</span>
          </div>
          <div className="mt-2 flex items-center justify-between text-[11px] text-muted">
            <span>{verifiedAvailableCount} verified units ready</span>
            <span className="font-mono-tech text-[10.5px] text-faint">
              {ambulances.length} total
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setOpenMenu(openMenu === 'settings' ? null : 'settings')}
          aria-expanded={openMenu === 'settings'}
          className="flex w-full items-center gap-3 rounded-[10px] px-3 py-2 text-[13px] font-medium text-muted transition-colors hover:bg-elevated/70 hover:text-ink"
        >
          <Settings className="h-[18px] w-[18px] text-faint" strokeWidth={1.8} />
          Settings
        </button>

        <button
          type="button"
          onClick={() => setOpenMenu(openMenu === 'profile' ? null : 'profile')}
          aria-expanded={openMenu === 'profile'}
          className="flex w-full items-center gap-2.5 rounded-[10px] border border-line bg-elevated/50 px-3 py-2 text-left transition-colors hover:bg-elevated"
        >
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-accent/25 bg-accent/10 text-[11px] font-semibold text-accent">
            DP
          </span>
          <span className="min-w-0 flex-1">
            <span className="block truncate text-xs font-medium text-ink">Dispatcher 01</span>
            <span className="block truncate text-[11px] text-faint">Chennai Control Room</span>
          </span>
          <ChevronDown
            className={`h-4 w-4 shrink-0 text-faint transition-transform ${
              openMenu === 'profile' ? 'rotate-180' : ''
            }`}
          />
        </button>

        {openMenu === 'settings' && (
          <div className="animate-enter absolute bottom-full left-3 right-3 z-40 mb-2 rounded-[12px] border border-line bg-elevated p-1.5 shadow-2xl shadow-black/50">
            <p className="px-3 py-1.5 text-[10.5px] font-semibold uppercase tracking-[0.14em] text-faint">
              Simulation controls
            </p>
            <button
              type="button"
              onClick={() => {
                resetDemoState();
                setOpenMenu(null);
              }}
              className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-[13px] text-muted transition-colors hover:bg-hover hover:text-ink"
            >
              <RotateCcw className="h-4 w-4 text-faint" strokeWidth={1.8} />
              Reset demo scenario
            </button>
            <button
              type="button"
              onClick={() => navigate('home')}
              className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-[13px] text-muted transition-colors hover:bg-hover hover:text-ink"
            >
              <ArrowUpRight className="h-4 w-4 text-faint" strokeWidth={1.8} />
              Back to landing page
            </button>
            <div className="mt-1 border-t border-line px-3 pb-1 pt-2 text-[11px] leading-relaxed text-faint">
              Prototype · simulation data · K! Hacks 4.0 · Team FOREX
            </div>
          </div>
        )}

        {openMenu === 'profile' && (
          <div className="animate-enter absolute bottom-full left-3 right-3 z-40 mb-2 rounded-[12px] border border-line bg-elevated p-3 shadow-2xl shadow-black/50">
            <div className="flex items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-full border border-accent/25 bg-accent/10 text-xs font-semibold text-accent">
                DP
              </span>
              <div className="min-w-0">
                <p className="truncate text-[13px] font-semibold text-ink">Dispatcher 01</p>
                <p className="truncate text-[11px] text-faint">Senior dispatcher · Shift B</p>
              </div>
            </div>
            <dl className="mt-3 space-y-1.5 border-t border-line pt-2.5 text-[11.5px]">
              <div className="flex justify-between gap-2">
                <dt className="text-faint">Console</dt>
                <dd className="font-mono-tech text-muted">Control Room #01</dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt className="text-faint">Sector</dt>
                <dd className="text-muted">Chennai · 108 EMS</dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt className="text-faint">Authority</dt>
                <dd className="text-muted">Approve · override · reject</dd>
              </div>
            </dl>
          </div>
        )}
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-canvas text-ink">
      <a
        href="#dashboard-content"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-accent focus:px-3 focus:py-2 focus:text-xs focus:font-semibold focus:text-canvas"
      >
        Skip to content
      </a>

      {/* Fixed desktop sidebar */}
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-[264px] border-r border-line bg-rail lg:block">
        {renderSidebarContent()}
      </aside>

      {/* Mobile drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden" role="dialog" aria-modal="true" aria-label="Navigation">
          <div
            className="fixed inset-0 bg-black/70 backdrop-blur-sm"
            onClick={() => setMobileMenuOpen(false)}
            aria-hidden="true"
          />
          <aside className="relative z-10 h-full w-[280px] border-r border-line bg-rail">
            {renderSidebarContent()}
          </aside>
        </div>
      )}

      <div className="flex min-h-screen flex-col lg:pl-[264px]">
        <header className="sticky top-0 z-30 border-b border-line bg-canvas/85 backdrop-blur-md">
          <div className="flex h-16 items-center justify-between gap-3 px-4 sm:px-6">
            <div className="flex min-w-0 items-center gap-3">
              <button
                type="button"
                onClick={() => setMobileMenuOpen(true)}
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] border border-line bg-surface text-muted transition-colors hover:text-ink lg:hidden"
                aria-label="Open navigation menu"
              >
                <Menu className="h-[18px] w-[18px]" />
              </button>
              <div className="min-w-0">
                <h1 className="truncate text-[15px] font-semibold tracking-tight text-ink">
                  {meta.title}
                </h1>
                <p className="hidden truncate text-[11.5px] text-faint sm:block">{meta.subtitle}</p>
              </div>
            </div>

            <div className="flex items-center gap-2 sm:gap-2.5">
              {/* Desktop search */}
              <div
                className="relative hidden w-52 sm:block lg:w-64 xl:w-72"
                onBlur={(e) => {
                  if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
                    setSearchOpen(false);
                  }
                }}
              >
                <Search
                  className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-faint"
                  strokeWidth={1.8}
                />
                <input
                  ref={desktopSearchRef}
                  type="search"
                  value={query}
                  onChange={(e) => {
                    setQuery(e.target.value);
                    setSearchOpen(true);
                  }}
                  onFocus={() => setSearchOpen(true)}
                  onKeyDown={handleSearchKeyDown}
                  placeholder="Search"
                  aria-label="Search pages, emergencies, ambulances and hospitals"
                  className="h-9 w-full rounded-[10px] border border-line bg-surface pl-9 pr-12 text-[13px] text-ink placeholder:text-faint transition-colors focus:border-accent/50 focus:bg-elevated focus:outline-none"
                />
                <kbd className="pointer-events-none absolute right-2.5 top-1/2 hidden -translate-y-1/2 rounded border border-line bg-elevated px-1.5 py-0.5 font-mono-tech text-[10px] text-faint lg:block">
                  ⌘K
                </kbd>
                {renderSearchPanel()}
              </div>

              {/* Mobile search trigger */}
              <button
                type="button"
                onClick={() => {
                  setMobileSearchOpen((v) => !v);
                  setSearchOpen(true);
                  requestAnimationFrame(() => mobileSearchRef.current?.focus());
                }}
                className="flex h-9 w-9 items-center justify-center rounded-[10px] border border-line bg-surface text-muted transition-colors hover:text-ink sm:hidden"
                aria-label="Search"
              >
                <Search className="h-[18px] w-[18px]" strokeWidth={1.8} />
              </button>

              {/* Live system status */}
              <div className="hidden items-center gap-2 rounded-[10px] border border-line bg-surface px-3 h-9 xl:inline-flex">
                <span className="relative flex h-2 w-2" aria-hidden="true">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-ok opacity-50" />
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-ok" />
                </span>
                <span className="text-xs font-medium text-ink">Live</span>
                <span className="h-3.5 w-px bg-line" aria-hidden="true" />
                <span className="font-mono-tech text-[11px] text-muted">IST {clock}</span>
              </div>

              {/* Notifications */}
              <div ref={notifRef} className="relative">
                <button
                  type="button"
                  onClick={() => {
                    setNotifOpen((v) => !v);
                    setHeaderProfileOpen(false);
                  }}
                  aria-expanded={notifOpen}
                  aria-label={`Notifications, ${unreadAlerts.length} unread`}
                  className="relative flex h-9 w-9 items-center justify-center rounded-[10px] border border-line bg-surface text-muted transition-colors hover:border-line-strong hover:text-ink"
                >
                  <Bell className="h-[18px] w-[18px]" strokeWidth={1.8} />
                  {unreadAlerts.length > 0 && (
                    <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-danger px-1 font-mono-tech text-[10px] font-bold leading-none text-white">
                      {unreadAlerts.length}
                    </span>
                  )}
                </button>
                {notifOpen && (
                  <div className="animate-enter absolute right-0 top-full z-50 mt-2 w-80 overflow-hidden rounded-[12px] border border-line bg-elevated shadow-2xl shadow-black/50">
                    <div className="flex items-center justify-between border-b border-line px-4 py-3">
                      <span className="text-[13px] font-semibold text-ink">Notifications</span>
                      {unreadAlerts.length > 0 ? (
                        <button
                          type="button"
                          onClick={() => unreadAlerts.forEach((a) => acknowledgeAlert(a.id))}
                          className="text-[11px] font-medium text-accent hover:text-accent/80"
                        >
                          Acknowledge all
                        </button>
                      ) : (
                        <span className="text-[11px] text-faint">All caught up</span>
                      )}
                    </div>
                    <div className="max-h-80 overflow-y-auto">
                      {alerts.slice(0, 6).map((a) => (
                        <button
                          key={a.id}
                          type="button"
                          onClick={() => navigate('system-alerts')}
                          className="flex w-full items-start gap-3 border-b border-line px-4 py-3 text-left transition-colors last:border-b-0 hover:bg-hover"
                        >
                          <span
                            className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${
                              a.acknowledged
                                ? 'bg-faint'
                                : a.severity === 'critical'
                                ? 'bg-danger'
                                : a.severity === 'warning'
                                ? 'bg-warn'
                                : 'bg-accent'
                            }`}
                            aria-hidden="true"
                          />
                          <span className="min-w-0 flex-1">
                            <span
                              className={`block truncate text-xs font-medium ${
                                a.acknowledged ? 'text-muted' : 'text-ink'
                              }`}
                            >
                              {a.title}
                            </span>
                            <span className="mt-0.5 block truncate text-[11px] text-faint">
                              {a.unitOrEntityId} · {a.timestamp}
                            </span>
                          </span>
                          {!a.acknowledged && (
                            <span className="sr-only">Unread</span>
                          )}
                        </button>
                      ))}
                    </div>
                    <button
                      type="button"
                      onClick={() => navigate('system-alerts')}
                      className="flex w-full items-center justify-center gap-1.5 border-t border-line bg-surface/60 px-4 py-2.5 text-xs font-medium text-muted transition-colors hover:text-accent"
                    >
                      View all alerts
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                )}
              </div>

              {/* Dispatcher profile */}
              <div ref={headerProfileRef} className="relative hidden sm:block">
                <button
                  type="button"
                  onClick={() => {
                    setHeaderProfileOpen((v) => !v);
                    setNotifOpen(false);
                  }}
                  aria-expanded={headerProfileOpen}
                  className="flex h-9 items-center gap-2 rounded-[10px] border border-line bg-surface pl-1.5 pr-2 text-left transition-colors hover:border-line-strong"
                >
                  <span className="flex h-6 w-6 items-center justify-center rounded-full bg-accent/15 text-[10px] font-semibold text-accent">
                    DP
                  </span>
                  <span className="hidden leading-tight lg:block">
                    <span className="block text-[11.5px] font-medium text-ink">Dispatcher 01</span>
                    <span className="block text-[10px] text-faint">Control Room #01</span>
                  </span>
                  <ChevronDown className="h-3.5 w-3.5 text-faint" />
                </button>
                {headerProfileOpen && (
                  <div className="animate-enter absolute right-0 top-full z-50 mt-2 w-60 rounded-[12px] border border-line bg-elevated p-3 shadow-2xl shadow-black/50">
                    <div className="flex items-center gap-2.5">
                      <span className="flex h-9 w-9 items-center justify-center rounded-full border border-accent/25 bg-accent/10 text-xs font-semibold text-accent">
                        DP
                      </span>
                      <div className="min-w-0">
                        <p className="truncate text-[13px] font-semibold text-ink">Dispatcher 01</p>
                        <p className="truncate text-[11px] text-faint">Senior dispatcher · Shift B</p>
                      </div>
                    </div>
                    <div className="mt-3 space-y-2 border-t border-line pt-3 text-[11.5px]">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-faint">Console</span>
                        <span className="font-mono-tech text-muted">#01</span>
                      </div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-faint">Sector</span>
                        <span className="text-muted">Chennai · 108 EMS</span>
                      </div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-faint">Mode</span>
                        <span className="text-muted">Human-supervised AI</span>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => navigate('home')}
                      className="mt-3 flex w-full items-center justify-center gap-1.5 rounded-lg border border-line bg-surface px-3 py-2 text-xs font-medium text-muted transition-colors hover:text-accent"
                    >
                      Back to landing page
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>

          {mobileSearchOpen && (
            <div
              className="border-t border-line px-4 py-2.5 sm:hidden"
              onBlur={(e) => {
                if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
                  setSearchOpen(false);
                }
              }}
            >
              <div className="relative">
                <Search
                  className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-faint"
                  strokeWidth={1.8}
                />
                <input
                  ref={mobileSearchRef}
                  type="search"
                  value={query}
                  onChange={(e) => {
                    setQuery(e.target.value);
                    setSearchOpen(true);
                  }}
                  onKeyDown={handleSearchKeyDown}
                  placeholder="Search pages, emergencies, units, hospitals"
                  aria-label="Search pages, emergencies, ambulances and hospitals"
                  className="h-9 w-full rounded-[10px] border border-line bg-surface pl-9 pr-3 text-[13px] text-ink placeholder:text-faint focus:border-accent/50 focus:outline-none"
                />
                {renderSearchPanel()}
              </div>
            </div>
          )}
        </header>

        {demoBannerMessage && (
          <div className="animate-enter flex items-center justify-between gap-3 border-b border-accent/25 bg-accent/10 px-4 py-2 text-xs text-accent sm:px-6">
            <span className="font-medium">{demoBannerMessage}</span>
            <button
              type="button"
              onClick={clearBanner}
              className="shrink-0 rounded px-2 py-0.5 text-accent/80 transition-colors hover:bg-accent/20 hover:text-accent"
            >
              Dismiss
            </button>
          </div>
        )}

        <main
          id="dashboard-content"
          className="mx-auto w-full max-w-[1500px] flex-1 px-4 py-5 sm:px-6 sm:py-6"
        >
          {children}
        </main>
      </div>
    </div>
  );
};
