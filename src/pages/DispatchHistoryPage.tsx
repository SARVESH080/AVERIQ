import React, { useMemo, useState } from 'react';
import { History, Search, UserCheck } from 'lucide-react';
import { DecisionJournal } from '../components/DecisionJournal';
import { PageIntro, Panel, PanelHeader, Pill } from '../components/ui';
import { useAveriq } from '../context/AveriqContext';
import { LogCategory } from '../types/averiq';

const CATEGORIES: Array<'All' | LogCategory> = [
  'All',
  'Emergency Registration',
  'Agent Assessment',
  'Ambulance Recommendation',
  'GPS Anomaly Alert',
  'Hospital Recommendation',
  'Dispatcher Approval',
  'Reassignment',
];

export const DispatchHistoryPage: React.FC = () => {
  const { logs, dispatcherDecisions } = useAveriq();
  const [selectedCategory, setSelectedCategory] = useState<'All' | LogCategory>('All');
  const [query, setQuery] = useState('');

  const filteredLogs = useMemo(() => {
    return logs.filter((log) => {
      const catOk = selectedCategory === 'All' || log.category === selectedCategory;
      const q = query.trim().toLowerCase();
      const qOk =
        !q ||
        log.title.toLowerCase().includes(q) ||
        log.details.toLowerCase().includes(q) ||
        (log.emergencyId?.toLowerCase().includes(q) ?? false);
      return catOk && qOk;
    });
  }, [logs, query, selectedCategory]);

  const badgeTone: Record<string, string> = {
    critical: 'border-red-500/35 bg-red-500/15 text-red-300',
    warning: 'border-amber-500/35 bg-amber-500/15 text-amber-300',
    success: 'border-emerald-500/35 bg-emerald-500/15 text-emerald-300',
    info: 'border-cyan-500/35 bg-cyan-500/15 text-cyan-300',
  };

  return (
    <div className="space-y-5">
      <PageIntro
        eyebrow="Audit trail"
        title="Activity Logs & Decision History"
        description="Immutable audit trail spanning registrations, AI evaluations, GPS alerts, approvals and reassignments."
        icon={History}
        actions={
          <div className="relative w-full sm:w-64">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-faint"
              strokeWidth={1.8}
            />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search ID, ambulance, log..."
              aria-label="Search activity logs"
              className="h-9 w-full rounded-[10px] border border-line bg-surface pl-9 pr-3 text-[13px] text-ink placeholder:text-faint focus:border-accent/50 focus:outline-none"
            />
          </div>
        }
      />

      {/* Category Filter Pills */}
      <div className="flex flex-wrap gap-1.5">
        {CATEGORIES.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setSelectedCategory(cat)}
            aria-pressed={selectedCategory === cat}
            className={`h-8 rounded-[10px] border px-3 text-xs font-medium transition-colors ${
              selectedCategory === cat
                ? 'border-accent/40 bg-accent/10 text-accent'
                : 'border-line bg-elevated text-muted hover:text-ink'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Dispatcher decision journal */}
      <Panel>
        <PanelHeader
          title="Dispatcher decision journal"
          description="Every approve, override, reject and reassignment action, with the AI recommendation it was compared against."
          icon={UserCheck}
          action={<Pill tone="neutral">{dispatcherDecisions.length} decisions</Pill>}
        />
        <div className="p-5">
          <DecisionJournal showHeader={false} />
        </div>
      </Panel>

      {/* Chronological Activity Table */}
      <Panel className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] text-left text-xs">
            <thead>
              <tr className="border-b border-line bg-rail text-[10.5px] uppercase tracking-[0.08em] text-faint">
                <th className="px-5 py-3 font-medium">Timestamp</th>
                <th className="px-4 py-3 font-medium">Category</th>
                <th className="px-4 py-3 font-medium">Emergency ID</th>
                <th className="px-4 py-3 font-medium">Actor</th>
                <th className="px-5 py-3 font-medium">Event &amp; audit details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {filteredLogs.map((log) => (
                <tr key={log.id} className="transition-colors hover:bg-elevated/40">
                  <td className="whitespace-nowrap px-5 py-3.5 font-mono-tech text-muted">
                    {log.timestamp}
                  </td>
                  <td className="whitespace-nowrap px-4 py-3.5">
                    <span
                      className={`inline-block rounded-md border px-2 py-0.5 text-[11px] font-medium ${
                        badgeTone[log.severity]
                      }`}
                    >
                      {log.category}
                    </span>
                  </td>
                  <td className="whitespace-nowrap px-4 py-3.5 font-mono-tech text-accent">
                    {log.emergencyId ?? 'FLEET-SYS'}
                  </td>
                  <td className="whitespace-nowrap px-4 py-3.5 text-muted">{log.actor}</td>
                  <td className="px-5 py-3.5">
                    <div className="font-medium text-ink">{log.title}</div>
                    <div className="mt-0.5 leading-relaxed text-muted">{log.details}</div>
                  </td>
                </tr>
              ))}
              {filteredLogs.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-4 py-10 text-center text-muted">
                    No activity log entries match the current filter.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </Panel>
    </div>
  );
};
