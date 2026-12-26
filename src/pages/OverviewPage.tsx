import React, { useMemo } from 'react';
import {
  Activity,
  AlertTriangle,
  Ambulance,
  ArrowRight,
  BarChart3,
  Bot,
  BrainCircuit,
  Clock,
  GitBranch,
  HeartPulse,
  Hospital,
  Navigation,
  PlusCircle,
  Satellite,
  Siren,
  Timer,
  UserCheck,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { AmbulanceStatusBadge, GpsTrustMeter, PriorityBadge } from '../components/Badges';
import { BarList, ColumnChart, DonutChart } from '../components/Charts';
import { TacticalMap } from '../components/TacticalMap';
import { Button, Meter, Panel, PanelHeader, Pill, StatCard, Tone } from '../components/ui';
import { useAveriq } from '../context/AveriqContext';
import { AgentMonitorMetric } from '../types/averiq';

const ACTIVE_STATUSES = ['Awaiting Approval', 'Active Dispatch', 'Reassignment Pending'];

const AGENT_ICON: Record<AgentMonitorMetric['id'], LucideIcon> = {
  'agent-01': BrainCircuit,
  'agent-02': Navigation,
  'agent-03': Hospital,
};

const AGENT_STATUS_TONE: Record<AgentMonitorMetric['status'], Tone> = {
  Standby: 'neutral',
  Processing: 'accent',
  'Active Verification': 'ok',
  Reassigning: 'warn',
};

const STATUS_ORDER = { Delayed: 0, Busy: 1, Available: 2 } as const;

function statusTone(status: string): Tone {
  if (status === 'Active Dispatch') return 'ok';
  if (status === 'Awaiting Approval' || status === 'Reassignment Pending') return 'warn';
  if (status === 'Rejected') return 'danger';
  return 'neutral';
}

function decisionTone(action: string): Tone {
  if (action === 'Approved' || action === 'Reassignment Approved') return 'ok';
  if (action === 'Overridden' || action === 'Reassignment Overridden') return 'warn';
  if (action === 'Rejected') return 'danger';
  return 'accent';
}

export const OverviewPage: React.FC = () => {
  const {
    ambulances,
    hospitals,
    cases,
    dispatcherDecisions,
    priorityCounts,
    agentMetrics,
    setActiveSection,
    setSelectedCaseId,
    simulateSecondEmergency,
    simulateAmbulanceDelay,
  } = useAveriq();

  const activeCases = useMemo(
    () => cases.filter((c) => ACTIVE_STATUSES.includes(c.lifecycleStatus)),
    [cases]
  );

  const availableAll = ambulances.filter((a) => a.status === 'Available');
  const availableVerified = availableAll.filter((a) => a.gpsScore >= 70);
  const assignedCount = ambulances.filter((a) => a.status === 'Busy').length;
  const delayedCount = ambulances.filter((a) => a.status === 'Delayed').length;
  const quarantined = ambulances.filter((a) => a.gpsScore < 70);
  const hospitalsAvailable = hospitals.filter((h) => h.availableBeds > 0).length;
  const totalIcuFree = hospitals.reduce((sum, h) => sum + h.availableIcuBeds, 0);
  const pendingReview = cases.filter(
    (c) => c.lifecycleStatus === 'Awaiting Approval' || c.lifecycleStatus === 'Reassignment Pending'
  ).length;

  const avgTrust = Math.round(
    ambulances.reduce((sum, a) => sum + a.gpsScore, 0) / Math.max(1, ambulances.length)
  );
  const readyPct = Math.round((availableVerified.length / Math.max(1, ambulances.length)) * 100);

  const avgEta = useMemo(() => {
    const etas = activeCases.map((c) => {
      const unitId = c.assignedAmbulanceId || c.allocation.recommendedAmbulanceId;
      const candidate = c.allocation.candidates.find((cand) => cand.ambulanceId === unitId);
      return candidate?.etaMinutes ?? c.allocation.estimatedArrivalMinutes;
    });
    if (etas.length === 0) return null;
    return Math.round((etas.reduce((a, b) => a + b, 0) / etas.length) * 10) / 10;
  }, [activeCases]);

  const gpsBuckets = useMemo(() => {
    const buckets = [
      { label: '85–100%', tone: 'ok' as Tone, count: 0 },
      { label: '70–84%', tone: 'accent' as Tone, count: 0 },
      { label: '45–69%', tone: 'warn' as Tone, count: 0 },
      { label: '0–44%', tone: 'danger' as Tone, count: 0 },
    ];
    ambulances.forEach((a) => {
      if (a.gpsScore >= 85) buckets[0].count += 1;
      else if (a.gpsScore >= 70) buckets[1].count += 1;
      else if (a.gpsScore >= 45) buckets[2].count += 1;
      else buckets[3].count += 1;
    });
    return buckets.map((b) => ({
      label: b.label,
      value: b.count,
      tone: b.tone,
      display: `${b.count} unit${b.count === 1 ? '' : 's'}`,
    }));
  }, [ambulances]);

  const gpsStatusCounts = useMemo(
    () => ({
      verified: ambulances.filter((a) => a.gpsStatus === 'Verified').length,
      drift: ambulances.filter((a) => a.gpsStatus === 'Coordinate Drift').length,
      stale: ambulances.filter((a) => a.gpsStatus === 'Stale Telemetry').length,
    }),
    [ambulances]
  );

  const priorityChart = useMemo(
    () => [
      { label: 'Critical', value: priorityCounts.Critical, tone: 'danger' as Tone },
      { label: 'High', value: priorityCounts.High, tone: 'warn' as Tone },
      { label: 'Medium', value: priorityCounts.Medium, tone: 'accent' as Tone },
      { label: 'Low', value: priorityCounts.Low, tone: 'ok' as Tone },
    ],
    [priorityCounts]
  );

  const responseTimeChart = useMemo(
    () =>
      activeCases.slice(0, 4).map((c) => {
        const unitId = c.assignedAmbulanceId || c.allocation.recommendedAmbulanceId;
        const candidate = c.allocation.candidates.find((cand) => cand.ambulanceId === unitId);
        const eta = candidate?.etaMinutes ?? c.allocation.estimatedArrivalMinutes;
        return {
          label: c.id.replace('EMG-2026-', 'EMG-'),
          value: eta,
          tone: (c.priority === 'Critical'
            ? 'danger'
            : c.priority === 'High'
            ? 'warn'
            : 'accent') as Tone,
          display: `${eta} min`,
        };
      }),
    [activeCases]
  );

  const fleetOrdered = useMemo(
    () => [...ambulances].sort((a, b) => STATUS_ORDER[a.status] - STATUS_ORDER[b.status]),
    [ambulances]
  );

  const hospitalsOrdered = useMemo(
    () => [...hospitals].sort((a, b) => b.availableBeds - a.availableBeds),
    [hospitals]
  );

  const openCase = (caseId: string) => {
    setSelectedCaseId(caseId);
    setActiveSection('emergency-management');
  };

  return (
    <div className="space-y-5">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2 text-xs text-muted">
          <span className="flex h-6 w-6 items-center justify-center rounded-md border border-line bg-surface">
            <Activity className="h-3.5 w-3.5 text-accent" strokeWidth={1.8} />
          </span>
          <span>Sector Chennai · 108 EMS · Shift B</span>
          <Pill tone="warn">Simulation data</Pill>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button
            variant="primary"
            size="md"
            icon={PlusCircle}
            onClick={() => setActiveSection('emergency-management')}
          >
            Register emergency
          </Button>
          <Button
            variant="secondary"
            size="md"
            icon={GitBranch}
            onClick={() => {
              setActiveSection('multi-emergency');
              void simulateSecondEmergency();
            }}
          >
            Concurrent emergency
          </Button>
          <Button
            variant="secondary"
            size="md"
            icon={Clock}
            onClick={() => {
              setActiveSection('emergency-management');
              void simulateAmbulanceDelay();
            }}
          >
            Inject delay
          </Button>
        </div>
      </div>

      {/* Metric cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Active Emergencies"
          value={activeCases.length}
          icon={Siren}
          tone={pendingReview > 0 ? 'warn' : 'accent'}
          hint={
            pendingReview > 0
              ? `${pendingReview} awaiting dispatcher approval`
              : `${priorityCounts.Critical} critical this shift`
          }
        />
        <StatCard
          label="Available Ambulances"
          value={availableVerified.length}
          unit={`of ${ambulances.length}`}
          icon={Ambulance}
          tone="ok"
          hint={`${availableAll.length} available · ${quarantined.length} GPS quarantined`}
          onClick={() => setActiveSection('ambulance-fleet')}
        />
        <StatCard
          label="Assigned Ambulances"
          value={assignedCount}
          icon={Navigation}
          tone="info"
          hint={delayedCount > 0 ? `${delayedCount} delayed in transit` : 'No delays in transit'}
          onClick={() => setActiveSection('ambulance-fleet')}
        />
        <StatCard
          label="Average Predicted ETA"
          value={avgEta ?? '—'}
          unit={avgEta !== null ? 'min' : undefined}
          icon={Timer}
          tone="accent"
          hint={`Across ${activeCases.length} active response${activeCases.length === 1 ? '' : 's'}`}
        />
      </div>

      {/* Main grid: primary column + operational rail */}
      <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_340px]">
        <div className="min-w-0 space-y-5">
          <TacticalMap />

          <Panel className="overflow-hidden">
            <PanelHeader
              title="Live emergency monitoring"
              description="Every open incident with priority, assignment status, predicted ETA and receiving hospital."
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
            <div className="overflow-x-auto">
              <table className="w-full min-w-[760px] text-left text-xs">
                <thead>
                  <tr className="border-b border-line bg-rail text-[10.5px] uppercase tracking-[0.08em] text-faint">
                    <th className="px-5 py-3 font-medium">Emergency</th>
                    <th className="px-3 py-3 font-medium">Priority</th>
                    <th className="px-3 py-3 font-medium">Ambulance</th>
                    <th className="px-3 py-3 font-medium">ETA</th>
                    <th className="px-3 py-3 font-medium">Hospital</th>
                    <th className="px-5 py-3 font-medium">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {activeCases.map((c) => {
                    const unitId = c.assignedAmbulanceId || c.allocation.recommendedAmbulanceId;
                    const unit = ambulances.find((a) => a.id === unitId);
                    const candidate = c.allocation.candidates.find(
                      (cand) => cand.ambulanceId === unitId
                    );
                    const eta = candidate?.etaMinutes ?? c.allocation.estimatedArrivalMinutes;
                    const hosp = hospitals.find(
                      (h) => h.id === (c.assignedHospitalId || c.hospitalMatch.recommendedHospitalId)
                    );
                    return (
                      <tr key={c.id} className="transition-colors hover:bg-elevated/40">
                        <td className="max-w-[220px] px-5 py-3.5">
                          <button
                            type="button"
                            onClick={() => openCase(c.id)}
                            className="rounded font-mono-tech text-[12px] font-semibold text-ink underline-offset-2 transition-colors hover:text-accent hover:underline"
                            aria-label={`Open ${c.id} in Emergency Monitoring`}
                          >
                            {c.id}
                          </button>
                          <div className="mt-0.5 text-[11px] text-muted">
                            {c.emergencyType} · {c.patientCount} pt
                            {c.patientCount > 1 ? 's' : ''}
                          </div>
                          <div className="truncate text-[11px] text-faint" title={c.location}>
                            {c.location}
                          </div>
                        </td>
                        <td className="px-3 py-3.5">
                          <PriorityBadge priority={c.priority} />
                          <div className="mt-1 font-mono-tech text-[11px] text-faint">
                            {c.assessment.severityScore}/10
                          </div>
                        </td>
                        <td className="px-3 py-3.5">
                          <div className="font-mono-tech font-semibold text-ink">{unitId}</div>
                          <div className="mt-0.5 text-[11px] text-muted">
                            {unit?.unitTier ?? '—'} ·{' '}
                            {c.assignedAmbulanceId ? 'assigned' : 'recommended'}
                          </div>
                          {c.isMultiEmergencyConflict && (
                            <Pill tone="warn" className="mt-1.5">
                              Contention resolved
                            </Pill>
                          )}
                        </td>
                        <td className="whitespace-nowrap px-3 py-3.5 font-mono-tech text-ink">
                          {eta} min
                          {c.lifecycleStatus === 'Reassignment Pending' && (
                            <div className="text-[11px] text-warn">
                              {c.reassignmentProposal?.newEtaMinutes ?? eta} min proposed
                            </div>
                          )}
                        </td>
                        <td className="max-w-[160px] px-3 py-3.5">
                          <div className="truncate font-medium text-ink" title={hosp?.name}>
                            {hosp?.shortName ?? c.hospitalMatch.recommendedHospitalName}
                          </div>
                          <div className="text-[11px] text-faint">{hosp?.capabilityTier ?? ''}</div>
                        </td>
                        <td className="px-5 py-3.5">
                          <Pill tone={statusTone(c.lifecycleStatus)} dot>
                            {c.lifecycleStatus}
                          </Pill>
                        </td>
                      </tr>
                    );
                  })}
                  {activeCases.length === 0 && (
                    <tr>
                      <td colSpan={6} className="px-4 py-12 text-center text-muted">
                        No open emergencies. Register an emergency to start the three-agent pipeline.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </Panel>

          {/* Operational analytics */}
          <section aria-label="Operational analytics" className="space-y-3">
            <div className="flex items-center justify-between gap-3">
              <h2 className="flex items-center gap-2 text-[13.5px] font-semibold text-ink">
                <BarChart3 className="h-4 w-4 text-accent" strokeWidth={1.8} />
                Operational analytics
              </h2>
              <Button
                variant="ghost"
                size="sm"
                icon={ArrowRight}
                onClick={() => setActiveSection('analytics')}
              >
                Open analytics
              </Button>
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <Panel className="p-5">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="text-[13.5px] font-semibold text-ink">Emergency priority mix</h3>
                    <p className="mt-0.5 text-xs text-muted">Registered incidents this shift</p>
                  </div>
                  <Pill tone="neutral">{priorityChart.reduce((s, d) => s + d.value, 0)} total</Pill>
                </div>
                <ColumnChart data={priorityChart} className="mt-5" />
              </Panel>

              <Panel className="p-5">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="text-[13.5px] font-semibold text-ink">Ambulance utilisation</h3>
                    <p className="mt-0.5 text-xs text-muted">Fleet status across {ambulances.length} units</p>
                  </div>
                </div>
                <DonutChart
                  className="mt-5"
                  centerValue={`${readyPct}%`}
                  centerLabel="ready"
                  data={[
                    { label: 'Available', value: availableAll.length, tone: 'ok' },
                    { label: 'Assigned', value: assignedCount, tone: 'info' },
                    { label: 'Delayed', value: delayedCount, tone: 'warn' },
                  ]}
                />
              </Panel>

              <Panel className="p-5">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="text-[13.5px] font-semibold text-ink">GPS reliability distribution</h3>
                    <p className="mt-0.5 text-xs text-muted">Units by GPS trust score band</p>
                  </div>
                  <Pill tone={quarantined.length > 0 ? 'danger' : 'ok'}>
                    avg {avgTrust}%
                  </Pill>
                </div>
                <BarList data={gpsBuckets} className="mt-5" />
              </Panel>

              <Panel className="p-5">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="text-[13.5px] font-semibold text-ink">Response time analytics</h3>
                    <p className="mt-0.5 text-xs text-muted">Predicted ETA per active emergency</p>
                  </div>
                  {avgEta !== null && <Pill tone="accent">avg {avgEta} min</Pill>}
                </div>
                {responseTimeChart.length > 0 ? (
                  <BarList data={responseTimeChart} className="mt-5" />
                ) : (
                  <p className="mt-5 rounded-[10px] border border-dashed border-line px-4 py-6 text-center text-xs text-muted">
                    Register an emergency to populate response time analytics.
                  </p>
                )}
              </Panel>
            </div>
          </section>

          {/* Recent dispatch activity */}
          <Panel>
            <PanelHeader
              title="Recent dispatch activity"
              description="Approve, override and reject actions recorded against AI recommendations."
              icon={UserCheck}
              action={
                <Button
                  variant="ghost"
                  size="sm"
                  icon={ArrowRight}
                  onClick={() => setActiveSection('dispatch-history')}
                >
                  Activity logs
                </Button>
              }
            />
            <div className="divide-y divide-line">
              {dispatcherDecisions.slice(0, 4).map((d) => (
                <div
                  key={d.id}
                  className="flex flex-col gap-2 px-5 py-3.5 sm:flex-row sm:items-start sm:justify-between"
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono-tech text-[12px] font-semibold text-accent">
                        {d.emergencyId}
                      </span>
                      <Pill tone={decisionTone(d.action)} dot>
                        {d.action}
                      </Pill>
                    </div>
                    <p className="mt-1.5 text-xs leading-relaxed text-muted">{d.summary}</p>
                    {d.reason && (
                      <p className="mt-1 text-[11px] leading-relaxed text-faint">
                        Reason: {d.reason}
                      </p>
                    )}
                  </div>
                  <div className="flex shrink-0 items-center gap-2 font-mono-tech text-[11px] text-faint">
                    <Clock className="h-3.5 w-3.5" strokeWidth={1.8} />
                    {d.timestamp}
                  </div>
                </div>
              ))}
              {dispatcherDecisions.length === 0 && (
                <p className="px-5 py-8 text-center text-xs text-muted">
                  No dispatcher decisions recorded yet.
                </p>
              )}
            </div>
          </Panel>
        </div>

        {/* Right rail */}
        <aside className="min-w-0 space-y-5" aria-label="Operational status">
          {/* Live fleet status */}
          <Panel>
            <PanelHeader
              title="Live fleet status"
              icon={Ambulance}
              action={
                <Button
                  variant="ghost"
                  size="sm"
                  icon={ArrowRight}
                  onClick={() => setActiveSection('ambulance-fleet')}
                >
                  Fleet
                </Button>
              }
            />
            <div className="p-4">
              <div className="grid grid-cols-3 gap-2 text-center">
                <div className="rounded-[10px] border border-line bg-rail px-2 py-3">
                  <div className="font-mono-tech text-lg font-semibold text-ok">
                    {availableAll.length}
                  </div>
                  <div className="mt-0.5 text-[10.5px] font-medium uppercase tracking-[0.08em] text-faint">
                    Available
                  </div>
                </div>
                <div className="rounded-[10px] border border-line bg-rail px-2 py-3">
                  <div className="font-mono-tech text-lg font-semibold text-info">{assignedCount}</div>
                  <div className="mt-0.5 text-[10.5px] font-medium uppercase tracking-[0.08em] text-faint">
                    Assigned
                  </div>
                </div>
                <div className="rounded-[10px] border border-line bg-rail px-2 py-3">
                  <div
                    className={`font-mono-tech text-lg font-semibold ${
                      delayedCount > 0 ? 'text-warn' : 'text-muted'
                    }`}
                  >
                    {delayedCount}
                  </div>
                  <div className="mt-0.5 text-[10.5px] font-medium uppercase tracking-[0.08em] text-faint">
                    Delayed
                  </div>
                </div>
              </div>

              <div className="mt-4">
                <div className="flex items-center justify-between text-[11px] text-muted">
                  <span>Verified readiness</span>
                  <span className="font-mono-tech text-ink">
                    {availableVerified.length}/{ambulances.length}
                  </span>
                </div>
                <Meter value={readyPct} tone="ok" className="mt-2" />
              </div>

              <div className="mt-4 divide-y divide-line border-t border-line">
                {fleetOrdered.slice(0, 4).map((a) => (
                  <div key={a.id} className="flex items-center justify-between gap-2 py-2">
                    <div className="min-w-0">
                      <div className="font-mono-tech text-[11.5px] font-semibold text-ink">{a.id}</div>
                      <div className="truncate text-[11px] text-faint">{a.unitTier}</div>
                    </div>
                    <AmbulanceStatusBadge status={a.status} gpsStatus={a.gpsStatus} />
                  </div>
                ))}
              </div>
            </div>
          </Panel>

          {/* GPS reliability overview */}
          <Panel>
            <PanelHeader
              title="GPS reliability overview"
              icon={Satellite}
              action={
                <Pill tone={quarantined.length > 0 ? 'danger' : 'ok'} dot>
                  {quarantined.length} flagged
                </Pill>
              }
            />
            <div className="p-4">
              <div className="flex items-baseline gap-2">
                <span className="text-[26px] font-semibold leading-none tracking-tight text-ink tabular-nums">
                  {avgTrust}%
                </span>
                <span className="text-xs text-muted">network average trust</span>
              </div>
              <Meter
                value={avgTrust}
                tone={avgTrust >= 85 ? 'ok' : avgTrust >= 70 ? 'accent' : 'warn'}
                className="mt-2.5"
              />

              <div className="mt-4 space-y-2 text-xs">
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-2 text-muted">
                    <span className="h-1.5 w-1.5 rounded-full bg-ok" />
                    Verified feeds
                  </span>
                  <span className="font-mono-tech font-semibold text-ink">
                    {gpsStatusCounts.verified}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-2 text-muted">
                    <span className="h-1.5 w-1.5 rounded-full bg-warn" />
                    Coordinate drift
                  </span>
                  <span className="font-mono-tech font-semibold text-ink">
                    {gpsStatusCounts.drift}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-2 text-muted">
                    <span className="h-1.5 w-1.5 rounded-full bg-danger" />
                    Stale telemetry
                  </span>
                  <span className="font-mono-tech font-semibold text-ink">
                    {gpsStatusCounts.stale}
                  </span>
                </div>
              </div>

              {quarantined.length > 0 && (
                <div className="mt-4 space-y-2 border-t border-line pt-3">
                  <div className="flex items-center gap-1.5 text-[10.5px] font-semibold uppercase tracking-[0.1em] text-faint">
                    <AlertTriangle className="h-3.5 w-3.5 text-danger" strokeWidth={1.8} />
                    Quarantined units
                  </div>
                  {quarantined.slice(0, 2).map((a) => (
                    <div key={a.id} className="flex items-center justify-between gap-2">
                      <span className="font-mono-tech text-[11.5px] text-ink">{a.id}</span>
                      <GpsTrustMeter score={a.gpsScore} gpsStatus={a.gpsStatus} compact />
                    </div>
                  ))}
                </div>
              )}

              <Button
                variant="ghost"
                size="sm"
                icon={ArrowRight}
                className="mt-3 w-full"
                onClick={() => setActiveSection('gps-trust')}
              >
                GPS tracking
              </Button>
            </div>
          </Panel>

          {/* AI agent activity */}
          <Panel>
            <PanelHeader
              title="AI agent activity"
              icon={Bot}
              action={
                <Pill tone="ok" dot>
                  3 online
                </Pill>
              }
            />
            <div className="divide-y divide-line">
              {agentMetrics.map((m) => {
                const Icon = AGENT_ICON[m.id];
                return (
                  <div key={m.id} className="px-4 py-3">
                    <div className="flex items-center gap-2.5">
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[10px] border border-line bg-rail text-accent">
                        <Icon className="h-4 w-4" strokeWidth={1.8} />
                      </span>
                      <div className="min-w-0 flex-1">
                        <span className="block truncate text-xs font-semibold text-ink">{m.name}</span>
                        <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-[10.5px] text-faint">
                          <Pill tone={AGENT_STATUS_TONE[m.status]} dot>
                            {m.status}
                          </Pill>
                          <span className="font-mono-tech">{m.tasksProcessed} tasks</span>
                          <span className="font-mono-tech">· {m.avgLatencyMs}ms avg</span>
                        </div>
                      </div>
                    </div>
                    <p className="mt-2 line-clamp-2 text-[11px] leading-relaxed text-muted">
                      {m.latestDecision}
                    </p>
                  </div>
                );
              })}
            </div>
            <div className="border-t border-line px-4 py-2.5">
              <Button
                variant="ghost"
                size="sm"
                icon={ArrowRight}
                className="w-full"
                onClick={() => setActiveSection('agent-monitoring')}
              >
                Agent monitoring
              </Button>
            </div>
          </Panel>

          {/* Hospital availability */}
          <Panel>
            <PanelHeader
              title="Hospital availability"
              icon={HeartPulse}
              action={
                <Pill tone={hospitalsAvailable === hospitals.length ? 'ok' : 'warn'}>
                  {hospitalsAvailable}/{hospitals.length} open
                </Pill>
              }
            />
            <div className="divide-y divide-line">
              {hospitalsOrdered.slice(0, 4).map((h) => {
                const pct = Math.round((h.availableBeds / Math.max(1, h.totalBeds)) * 100);
                const tone: Tone = pct >= 30 ? 'ok' : pct >= 15 ? 'warn' : 'danger';
                return (
                  <div key={h.id} className="px-4 py-3">
                    <div className="flex items-center justify-between gap-2">
                      <span className="truncate text-xs font-medium text-ink" title={h.name}>
                        {h.shortName}
                      </span>
                      <span className="shrink-0 font-mono-tech text-[11px] text-muted">
                        {h.availableBeds}/{h.totalBeds} beds
                      </span>
                    </div>
                    <Meter value={pct} tone={tone} className="mt-2" />
                    <div className="mt-1.5 text-[11px] text-faint">
                      {h.availableIcuBeds} ICU free · {h.district}
                    </div>
                  </div>
                );
              })}
            </div>
            <div className="flex items-center justify-between gap-2 border-t border-line px-4 py-2.5">
              <span className="font-mono-tech text-[10.5px] text-faint">{totalIcuFree} ICU beds open</span>
              <Button
                variant="ghost"
                size="sm"
                icon={ArrowRight}
                onClick={() => setActiveSection('hospital-network')}
              >
                Network
              </Button>
            </div>
          </Panel>
        </aside>
      </div>
    </div>
  );
};
