import React, { useMemo, useState } from 'react';
import { ArrowRight, MapPin, Siren } from 'lucide-react';
import { PriorityBadge } from '../Badges';
import { Button, EmptyState, Meter, Panel, PanelHeader, Pill, Tone } from '../ui';
import { SearchInput } from '../system';
import { useAveriq } from '../../context/AveriqContext';
import { PriorityLevel } from '../../types/averiq';

const ACTIVE_STATUSES = ['Awaiting Approval', 'Active Dispatch', 'Reassignment Pending'];
const PRIORITY_FILTERS: Array<'All' | PriorityLevel> = ['All', 'Critical', 'High', 'Medium', 'Low'];

function statusTone(status: string): Tone {
  if (status === 'Active Dispatch') return 'ok';
  if (status === 'Awaiting Approval' || status === 'Reassignment Pending') return 'warn';
  if (status === 'Rejected') return 'danger';
  return 'neutral';
}

function severityTone(score: number): Tone {
  if (score >= 8) return 'danger';
  if (score >= 6) return 'warn';
  if (score >= 4) return 'accent';
  return 'ok';
}

interface EmergencyTableProps {
  focusedCaseId: string | null;
  onFocusCase: (caseId: string) => void;
}

export const EmergencyTable: React.FC<EmergencyTableProps> = ({ focusedCaseId, onFocusCase }) => {
  const { cases, ambulances, setActiveSection, setSelectedCaseId } = useAveriq();
  const [query, setQuery] = useState('');
  const [priority, setPriority] = useState<'All' | PriorityLevel>('All');

  const activeCases = useMemo(
    () => cases.filter((c) => ACTIVE_STATUSES.includes(c.lifecycleStatus)),
    [cases]
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return activeCases.filter((c) => {
      if (priority !== 'All' && c.priority !== priority) return false;
      if (!q) return true;
      const unitId = c.assignedAmbulanceId || c.allocation.recommendedAmbulanceId;
      const unit = ambulances.find((a) => a.id === unitId);
      return `${c.id} ${c.emergencyType} ${c.location} ${c.zone} ${c.priority} ${c.lifecycleStatus} ${unitId} ${unit?.callsign ?? ''}`
        .toLowerCase()
        .includes(q);
    });
  }, [activeCases, query, priority, ambulances]);

  const openCase = (caseId: string) => {
    setSelectedCaseId(caseId);
    setActiveSection('emergency-management');
  };

  return (
    <Panel>
      <PanelHeader
        title="Emergency Monitoring"
        description="Every open incident with severity, priority, assigned unit, predicted ETA and response status."
        icon={Siren}
        action={
          <Button
            variant="ghost"
            size="sm"
            icon={ArrowRight}
            onClick={() => setActiveSection('emergency-management')}
          >
            Open queue
          </Button>
        }
      />

      <div className="flex flex-col gap-3 border-b border-line px-5 py-3.5 lg:flex-row lg:items-center lg:justify-between">
        <SearchInput
          value={query}
          onChange={setQuery}
          placeholder="Search ID, incident, location or unit"
          ariaLabel="Search open emergencies"
          className="w-full lg:max-w-xs"
        />
        <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Filter by priority">
          {PRIORITY_FILTERS.map((p) => {
            const active = priority === p;
            return (
              <button
                key={p}
                type="button"
                onClick={() => setPriority(p)}
                aria-pressed={active}
                className={`h-8 rounded-[8px] border px-2.5 text-xs font-medium transition-colors ${
                  active
                    ? 'border-accent-line bg-accent-soft text-accent-ink'
                    : 'border-line bg-surface text-muted hover:bg-hover hover:text-ink'
                }`}
              >
                {p === 'All' ? 'All priorities' : p}
              </button>
            );
          })}
          <span className="ml-1 font-mono text-[11px] text-faint">
            {filtered.length} of {activeCases.length}
          </span>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="p-5">
          <EmptyState
            icon={Siren}
            title={activeCases.length === 0 ? 'No open emergencies' : 'No incidents match these filters'}
            description={
              activeCases.length === 0
                ? 'Register an emergency to start the three-agent assessment, allocation and hospital matching pipeline.'
                : 'Clear the search or priority filter to see every open incident.'
            }
            action={
              activeCases.length === 0 ? (
                <Button variant="primary" size="sm" onClick={() => setActiveSection('emergency-management')}>
                  Register emergency
                </Button>
              ) : (
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => {
                    setQuery('');
                    setPriority('All');
                  }}
                >
                  Clear filters
                </Button>
              )
            }
          />
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] text-left text-[12px]">
            <thead>
              <tr className="border-b border-line bg-rail text-[10.5px] uppercase tracking-[0.06em] text-faint">
                <th scope="col" className="px-3 py-2.5 font-medium">Emergency ID</th>
                <th scope="col" className="px-2 py-2.5 font-medium">Severity</th>
                <th scope="col" className="px-2 py-2.5 font-medium">Location</th>
                <th scope="col" className="px-2 py-2.5 font-medium">Priority</th>
                <th scope="col" className="px-2 py-2.5 font-medium">Assigned ambulance</th>
                <th scope="col" className="px-2 py-2.5 font-medium">ETA</th>
                <th scope="col" className="px-2 py-2.5 font-medium">Status</th>
                <th scope="col" className="px-2 py-2.5 text-right font-medium" aria-label="Locate on map" />
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {filtered.map((c) => {
                const unitId = c.assignedAmbulanceId || c.allocation.recommendedAmbulanceId;
                const unit = ambulances.find((a) => a.id === unitId);
                const candidate = c.allocation.candidates.find((cand) => cand.ambulanceId === unitId);
                const eta = candidate?.etaMinutes ?? c.allocation.estimatedArrivalMinutes;
                const isFocused = focusedCaseId === c.id;
                return (
                  <tr
                    key={c.id}
                    onClick={() => openCase(c.id)}
                    className={`cursor-pointer align-top transition-colors ${
                      isFocused ? 'bg-accent-soft/50' : 'hover:bg-hover'
                    }`}
                  >
                    <td className="px-3 py-3">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          openCase(c.id);
                        }}
                        className="whitespace-nowrap rounded font-mono text-[12px] font-semibold text-accent-ink underline-offset-2 hover:underline"
                        aria-label={`Open ${c.id} in Emergency Monitoring`}
                      >
                        {c.id}
                      </button>
                      <div className="mt-0.5 text-[11px] text-muted">
                        {c.emergencyType} · {c.patientCount} pt{c.patientCount > 1 ? 's' : ''}
                      </div>
                    </td>
                    <td
                      className="px-2 py-3"
                      title={`${c.assessment.severityScore}/10 · ${c.assessment.severityLabel}`}
                    >
                      <div className="flex items-baseline gap-0.5 whitespace-nowrap">
                        <span className="font-mono text-[12px] font-semibold text-ink">
                          {c.assessment.severityScore.toFixed(1)}
                        </span>
                        <span className="text-[10.5px] text-faint">/10</span>
                      </div>
                      <Meter
                        value={c.assessment.severityScore * 10}
                        tone={severityTone(c.assessment.severityScore)}
                        className="mt-1.5 w-12"
                      />
                    </td>
                    <td className="max-w-[142px] px-2 py-3">
                      <div className="truncate font-medium text-ink" title={c.location}>
                        {c.location}
                      </div>
                      <div className="truncate text-[11px] text-muted">{c.zone}</div>
                    </td>
                    <td className="whitespace-nowrap px-2 py-3">
                      <PriorityBadge priority={c.priority} />
                    </td>
                    <td className="px-2 py-3">
                      <div className="whitespace-nowrap font-mono text-[12px] font-semibold text-ink">
                        {unitId}
                      </div>
                      <div className="whitespace-nowrap text-[11px] text-muted">
                        {unit?.unitTier ?? '—'} · {c.assignedAmbulanceId ? 'assigned' : 'recommended'}
                      </div>
                      {c.isMultiEmergencyConflict && (
                        <Pill tone="warn" className="mt-1.5">
                          Contention resolved
                        </Pill>
                      )}
                    </td>
                    <td className="whitespace-nowrap px-2 py-3">
                      <span className="font-mono text-[12px] font-semibold text-ink">{eta} min</span>
                      {c.lifecycleStatus === 'Reassignment Pending' && (
                        <div className="text-[11px] text-warn-ink">
                          {c.reassignmentProposal?.newEtaMinutes ?? eta}m proposed
                        </div>
                      )}
                    </td>
                    <td className="px-2 py-3">
                      <Pill tone={statusTone(c.lifecycleStatus)} dot>
                        {c.lifecycleStatus}
                      </Pill>
                    </td>
                    <td className="px-2 py-3">
                      <div className="flex items-center justify-end">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onFocusCase(c.id);
                          }}
                          aria-label={`Locate ${c.id} on the live map`}
                          aria-pressed={isFocused}
                          title="Locate on map"
                          className={`flex h-7 w-7 items-center justify-center rounded-[8px] border transition-colors ${
                            isFocused
                              ? 'border-accent-line bg-accent-soft text-accent-ink'
                              : 'border-line bg-surface text-muted hover:border-accent-line hover:bg-hover hover:text-accent-ink'
                          }`}
                        >
                          <MapPin className="h-3.5 w-3.5" strokeWidth={1.8} />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </Panel>
  );
};
