import React, { useMemo, useState } from 'react';
import {
  Activity,
  Ambulance,
  ArrowRight,
  ChartNoAxesCombined,
  Clock,
  GitBranch,
  Navigation,
  PlusCircle,
  Siren,
  UserCheck,
} from 'lucide-react';
import { BarList, ColumnChart, DonutChart } from '../components/Charts';
import { TacticalMap } from '../components/TacticalMap';
import { Button, Panel, PanelHeader, Pill, StatCard, Tone } from '../components/ui';
import { EmergencyTable } from '../components/overview/EmergencyTable';
import { FleetStatusModule } from '../components/overview/FleetStatusModule';
import { GpsTrustModule } from '../components/overview/GpsTrustModule';
import { AgentActivityModule } from '../components/overview/AgentActivityModule';
import { HospitalAvailabilityModule } from '../components/overview/HospitalAvailabilityModule';
import { useAveriq } from '../context/AveriqContext';

const ACTIVE_STATUSES = ['Awaiting Approval', 'Active Dispatch', 'Reassignment Pending'];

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
    setActiveSection,
    simulateSecondEmergency,
    simulateAmbulanceDelay,
  } = useAveriq();

  const [focusedCaseId, setFocusedCaseId] = useState<string | null>(null);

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
  const pendingReview = cases.filter(
    (c) => c.lifecycleStatus === 'Awaiting Approval' || c.lifecycleStatus === 'Reassignment Pending'
  ).length;
  const criticalActive = activeCases.filter((c) => c.priority === 'Critical').length;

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

  return (
    <div className="space-y-6">
      {/* Page heading */}
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div className="min-w-0 max-w-2xl">
          <div className="mb-2 flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-accent">
            <Activity className="h-3.5 w-3.5" strokeWidth={1.8} />
            Chennai sector · 108 EMS · Shift B
          </div>
          <h2 className="text-[28px] font-semibold leading-tight tracking-tight text-ink sm:text-[30px]">
            Emergency Operations
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-muted">
            Monitor emergencies, coordinate ambulance resources and manage response decisions in real
            time.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Pill tone="warn" className="mr-1">
            Simulation data
          </Pill>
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
      </header>

      {/* KPI row */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Active Emergencies"
          value={activeCases.length}
          icon={Siren}
          tone="danger"
          hint={
            pendingReview > 0
              ? `${pendingReview} awaiting dispatcher approval · ${criticalActive} critical`
              : `${criticalActive} critical · ${activeCases.length - criticalActive} other open`
          }
        />
        <StatCard
          label="Available Ambulances"
          value={availableVerified.length}
          unit={`of ${ambulances.length}`}
          icon={Ambulance}
          tone="accent"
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
          icon={Clock}
          tone="ok"
          hint={`Across ${activeCases.length} active response${activeCases.length === 1 ? '' : 's'}`}
        />
      </div>

      {/* Two-column dashboard */}
      <div className="grid grid-cols-1 gap-5 min-[1380px]:grid-cols-[minmax(0,1fr)_340px] 2xl:grid-cols-[minmax(0,1fr)_372px]">
        <div className="min-w-0 space-y-5">
          <EmergencyTable focusedCaseId={focusedCaseId} onFocusCase={setFocusedCaseId} />

          <TacticalMap focusEmergencyId={focusedCaseId} />

          <Panel>
            <PanelHeader
              title="Recent dispatcher activity"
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
                      <span className="font-mono text-[12px] font-semibold text-accent-ink">
                        {d.emergencyId}
                      </span>
                      <Pill tone={decisionTone(d.action)} dot>
                        {d.action}
                      </Pill>
                    </div>
                    <p className="mt-1.5 text-[13px] leading-relaxed text-muted">{d.summary}</p>
                    {d.reason && (
                      <p className="mt-1 text-[11px] leading-relaxed text-faint">
                        Reason: {d.reason}
                      </p>
                    )}
                  </div>
                  <div className="flex shrink-0 items-center gap-2 font-mono text-[11px] text-faint">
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

        {/* Operational rail */}
        <aside
          className="grid min-w-0 grid-cols-1 gap-5 sm:grid-cols-2 min-[1380px]:block min-[1380px]:space-y-5"
          aria-label="Operational status"
        >
          <FleetStatusModule />
          <GpsTrustModule />
          <AgentActivityModule />
          <HospitalAvailabilityModule />
        </aside>
      </div>

      {/* Operational analytics */}
      <section aria-label="Operational analytics" className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="flex items-center gap-2 text-[17px] font-semibold text-ink">
              <ChartNoAxesCombined className="h-[18px] w-[18px] text-accent" strokeWidth={1.8} />
              Operational analytics
            </h2>
            <p className="mt-1 text-[13px] text-muted">
              Live distribution of priority mix, fleet utilisation, GPS reliability and predicted ETA.
            </p>
          </div>
          <Button
            variant="secondary"
            size="sm"
            icon={ArrowRight}
            onClick={() => setActiveSection('analytics')}
          >
            Performance analytics
          </Button>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <Panel className="p-5">
            <div className="flex items-start justify-between gap-2">
              <div>
                <h3 className="text-[15px] font-semibold leading-6 text-ink">Emergency priority mix</h3>
                <p className="mt-0.5 text-[13px] text-muted">Registered incidents this shift</p>
              </div>
              <Pill tone="neutral">{priorityChart.reduce((s, d) => s + d.value, 0)} total</Pill>
            </div>
            <ColumnChart data={priorityChart} className="mt-5" />
          </Panel>

          <Panel className="p-5">
            <div className="flex items-start justify-between gap-2">
              <div>
                <h3 className="text-[15px] font-semibold leading-6 text-ink">Ambulance utilisation</h3>
                <p className="mt-0.5 text-[13px] text-muted">
                  Fleet status across {ambulances.length} units
                </p>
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
                <h3 className="text-[15px] font-semibold leading-6 text-ink">
                  GPS reliability distribution
                </h3>
                <p className="mt-0.5 text-[13px] text-muted">Units by GPS trust score band</p>
              </div>
              <Pill tone={quarantined.length > 0 ? 'danger' : 'ok'}>avg {avgTrust}%</Pill>
            </div>
            <BarList data={gpsBuckets} className="mt-5" />
          </Panel>

          <Panel className="p-5">
            <div className="flex items-start justify-between gap-2">
              <div>
                <h3 className="text-[15px] font-semibold leading-6 text-ink">Response time analytics</h3>
                <p className="mt-0.5 text-[13px] text-muted">Predicted ETA per active emergency</p>
              </div>
              {avgEta !== null && <Pill tone="accent">avg {avgEta} min</Pill>}
            </div>
            {responseTimeChart.length > 0 ? (
              <BarList data={responseTimeChart} className="mt-5" />
            ) : (
              <p className="mt-5 rounded-[10px] border border-dashed border-line bg-rail px-4 py-6 text-center text-xs text-muted">
                Register an emergency to populate response time analytics.
              </p>
            )}
          </Panel>
        </div>

        <p className="text-[11px] leading-relaxed text-faint">
          {hospitalsAvailable === hospitals.length
            ? `All ${hospitals.length} hospitals report open beds. `
            : `${hospitals.length - hospitalsAvailable} of ${hospitals.length} hospitals are at capacity. `}
          AVERIQ is a decision-support prototype running on simulated incidents, fleet telemetry and
          capacity data.
        </p>
      </section>
    </div>
  );
};
