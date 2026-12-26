import React, { useMemo } from 'react';
import {
  Ambulance,
  BarChart3,
  Bot,
  Building2,
  Clock,
  Navigation,
  Satellite,
  Siren,
  UserCheck,
} from 'lucide-react';
import { BarList, ColumnChart, DonutChart } from '../components/Charts';
import { Button, Meter, PageIntro, Panel, PanelHeader, Pill, StatCard, Tone } from '../components/ui';
import { useAveriq } from '../context/AveriqContext';
import { EmergencyType } from '../types/averiq';

const ACTIVE_STATUSES = ['Awaiting Approval', 'Active Dispatch', 'Reassignment Pending'];
const EMERGENCY_TYPES: EmergencyType[] = ['Cardiac', 'Accident', 'Trauma', 'Respiratory', 'Other'];

export const AnalyticsPage: React.FC = () => {
  const {
    ambulances,
    hospitals,
    cases,
    priorityCounts,
    dispatcherDecisions,
    agentMetrics,
    setActiveSection,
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

  const totalRegistered = priorityCounts.Critical + priorityCounts.High + priorityCounts.Medium + priorityCounts.Low;
  const totalBedsFree = hospitals.reduce((sum, h) => sum + h.availableBeds, 0);
  const totalBeds = hospitals.reduce((sum, h) => sum + h.totalBeds, 0);
  const totalIcuFree = hospitals.reduce((sum, h) => sum + h.availableIcuBeds, 0);
  const totalIcu = hospitals.reduce((sum, h) => sum + h.totalIcuBeds, 0);

  const avgTrust = Math.round(
    ambulances.reduce((sum, a) => sum + a.gpsScore, 0) / Math.max(1, ambulances.length)
  );
  const readyPct = Math.round((availableVerified.length / Math.max(1, ambulances.length)) * 100);

  const etaByCase = useMemo(
    () =>
      activeCases.map((c) => {
        const unitId = c.assignedAmbulanceId || c.allocation.recommendedAmbulanceId;
        const candidate = c.allocation.candidates.find((cand) => cand.ambulanceId === unitId);
        return {
          ...c,
          eta: candidate?.etaMinutes ?? c.allocation.estimatedArrivalMinutes,
        };
      }),
    [activeCases]
  );

  const avgEta = useMemo(() => {
    if (etaByCase.length === 0) return null;
    return Math.round((etaByCase.reduce((sum, c) => sum + c.eta, 0) / etaByCase.length) * 10) / 10;
  }, [etaByCase]);

  const priorityChart = useMemo(
    () => [
      { label: 'Critical', value: priorityCounts.Critical, tone: 'danger' as Tone },
      { label: 'High', value: priorityCounts.High, tone: 'warn' as Tone },
      { label: 'Medium', value: priorityCounts.Medium, tone: 'accent' as Tone },
      { label: 'Low', value: priorityCounts.Low, tone: 'ok' as Tone },
    ],
    [priorityCounts]
  );

  const gpsBuckets = useMemo(() => {
    const buckets = [
      { label: '85–100% · Verified', tone: 'ok' as Tone, count: 0 },
      { label: '70–84% · Stable', tone: 'accent' as Tone, count: 0 },
      { label: '45–69% · Drifting', tone: 'warn' as Tone, count: 0 },
      { label: '0–44% · Quarantined', tone: 'danger' as Tone, count: 0 },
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

  const typeChart = useMemo(
    () =>
      EMERGENCY_TYPES.map((type, index) => ({
        label: type,
        value: cases.filter((c) => c.emergencyType === type).length,
        tone: (['danger', 'warn', 'info', 'accent', 'ok'] as Tone[])[index],
      })),
    [cases]
  );

  const decisionChart = useMemo(() => {
    const approved = dispatcherDecisions.filter(
      (d) => d.action === 'Approved' || d.action === 'Reassignment Approved'
    ).length;
    const overridden = dispatcherDecisions.filter(
      (d) => d.action === 'Overridden' || d.action === 'Reassignment Overridden'
    ).length;
    const rejected = dispatcherDecisions.filter((d) => d.action === 'Rejected').length;
    const other = dispatcherDecisions.length - approved - overridden - rejected;
    return [
      { label: 'Approved', value: approved, tone: 'ok' as Tone },
      { label: 'Overridden', value: overridden, tone: 'warn' as Tone },
      { label: 'Rejected', value: rejected, tone: 'danger' as Tone },
      { label: 'Reopened', value: other, tone: 'accent' as Tone },
    ];
  }, [dispatcherDecisions]);

  const hospitalsOrdered = useMemo(
    () => [...hospitals].sort((a, b) => b.availableBeds - a.availableBeds),
    [hospitals]
  );

  return (
    <div className="space-y-5">
      <PageIntro
        eyebrow="Network analytics"
        title="Response & capacity intelligence"
        description="Charts are computed live from the simulation state: incidents, fleet readiness, GPS trust, response ETAs and hospital capacity."
        icon={BarChart3}
        actions={
          <Button
            variant="secondary"
            size="sm"
            icon={Navigation}
            onClick={() => setActiveSection('overview')}
          >
            Back to overview
          </Button>
        }
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Incidents registered this shift"
          value={totalRegistered}
          icon={Siren}
          tone="warn"
          hint={`${priorityCounts.Critical} critical · ${activeCases.length} currently open`}
        />
        <StatCard
          label="Average predicted ETA"
          value={avgEta ?? '—'}
          unit={avgEta !== null ? 'min' : undefined}
          icon={Clock}
          tone="accent"
          hint={`${activeCases.length} active response${activeCases.length === 1 ? '' : 's'}`}
        />
        <StatCard
          label="Network GPS trust"
          value={`${avgTrust}%`}
          icon={Satellite}
          tone={quarantined.length > 0 ? 'danger' : 'ok'}
          hint={`${quarantined.length} of ${ambulances.length} units quarantined`}
          onClick={() => setActiveSection('gps-trust')}
        />
        <StatCard
          label="ICU beds available"
          value={totalIcuFree}
          unit={`of ${totalIcu}`}
          icon={Building2}
          tone="info"
          hint={`${totalBedsFree} of ${totalBeds} emergency beds free`}
          onClick={() => setActiveSection('hospital-network')}
        />
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <Panel className="p-5">
          <div className="flex items-start justify-between gap-2">
            <div>
              <h3 className="flex items-center gap-2 text-[13.5px] font-semibold text-ink">
                <Siren className="h-4 w-4 text-accent" strokeWidth={1.8} />
                Emergency priority mix
              </h3>
              <p className="mt-0.5 text-xs text-muted">Registered incidents by triage priority this shift</p>
            </div>
            <Pill tone="neutral">{totalRegistered} total</Pill>
          </div>
          <ColumnChart data={priorityChart} height={180} className="mt-6" />
        </Panel>

        <Panel className="p-5">
          <div className="flex items-start justify-between gap-2">
            <div>
              <h3 className="flex items-center gap-2 text-[13.5px] font-semibold text-ink">
                <Ambulance className="h-4 w-4 text-accent" strokeWidth={1.8} />
                Ambulance utilisation
              </h3>
              <p className="mt-0.5 text-xs text-muted">Current status across the regional fleet</p>
            </div>
            <Pill tone="ok">{readyPct}% verified ready</Pill>
          </div>
          <DonutChart
            className="mt-6"
            centerValue={`${availableVerified.length}`}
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
              <h3 className="flex items-center gap-2 text-[13.5px] font-semibold text-ink">
                <Satellite className="h-4 w-4 text-accent" strokeWidth={1.8} />
                GPS reliability distribution
              </h3>
              <p className="mt-0.5 text-xs text-muted">Units grouped by GPS trust score band</p>
            </div>
            <Pill tone={quarantined.length > 0 ? 'danger' : 'ok'}>avg {avgTrust}%</Pill>
          </div>
          <BarList data={gpsBuckets} className="mt-6" />
          <p className="mt-4 border-t border-line pt-3 text-[11px] leading-relaxed text-faint">
            Units below 70% trust are quarantined and blocked from automatic allocation by Agent 02.
          </p>
        </Panel>

        <Panel className="p-5">
          <div className="flex items-start justify-between gap-2">
            <div>
              <h3 className="flex items-center gap-2 text-[13.5px] font-semibold text-ink">
                <Clock className="h-4 w-4 text-accent" strokeWidth={1.8} />
                Response time analytics
              </h3>
              <p className="mt-0.5 text-xs text-muted">Predicted arrival ETA for each open emergency</p>
            </div>
            {avgEta !== null && <Pill tone="accent">avg {avgEta} min</Pill>}
          </div>
          {etaByCase.length > 0 ? (
            <BarList
              className="mt-6"
              data={etaByCase.map((c) => ({
                label: `${c.id.replace('EMG-2026-', 'EMG-')} · ${c.priority}`,
                value: c.eta,
                tone: (c.priority === 'Critical'
                  ? 'danger'
                  : c.priority === 'High'
                  ? 'warn'
                  : 'accent') as Tone,
                display: `${c.eta} min`,
              }))}
            />
          ) : (
            <p className="mt-6 rounded-[10px] border border-dashed border-line px-4 py-8 text-center text-xs text-muted">
              No open emergencies. Register an incident to populate response time analytics.
            </p>
          )}
        </Panel>
      </div>

      <Panel className="overflow-hidden">
        <PanelHeader
          title="Hospital capacity"
          description="Live bed and ICU availability across the receiving network."
          icon={Building2}
        />
        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] text-left text-xs">
            <thead>
              <tr className="border-b border-line bg-rail text-[10.5px] uppercase tracking-[0.08em] text-faint">
                <th className="px-5 py-3 font-medium">Hospital</th>
                <th className="px-3 py-3 font-medium">Capability</th>
                <th className="px-3 py-3 font-medium">Emergency beds</th>
                <th className="px-3 py-3 font-medium">ICU available</th>
                <th className="px-5 py-3 font-medium">Inbound units</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {hospitalsOrdered.map((h) => {
                const pct = Math.round((h.availableBeds / Math.max(1, h.totalBeds)) * 100);
                const tone: Tone = pct >= 30 ? 'ok' : pct >= 15 ? 'warn' : 'danger';
                return (
                  <tr key={h.id} className="transition-colors hover:bg-elevated/40">
                    <td className="px-5 py-3.5">
                      <div className="font-medium text-ink">{h.name}</div>
                      <div className="text-[11px] text-faint">{h.district}</div>
                    </td>
                    <td className="px-3 py-3.5 text-[11.5px] text-muted">{h.capabilityTier}</td>
                    <td className="w-56 px-3 py-3.5">
                      <div className="flex items-center justify-between gap-2 font-mono-tech text-[11.5px]">
                        <span className="text-ink">
                          {h.availableBeds}/{h.totalBeds}
                        </span>
                        <span className="text-faint">{pct}%</span>
                      </div>
                      <Meter value={pct} tone={tone} className="mt-1.5" />
                    </td>
                    <td className="px-3 py-3.5 font-mono-tech text-[11.5px] text-ink">
                      {h.availableIcuBeds} / {h.totalIcuBeds}
                    </td>
                    <td className="px-5 py-3.5">
                      {h.inboundAmbulanceIds.length > 0 ? (
                        <div className="flex flex-wrap gap-1.5">
                          {h.inboundAmbulanceIds.map((id) => (
                            <Pill key={id} tone="info">
                              {id}
                            </Pill>
                          ))}
                        </div>
                      ) : (
                        <span className="text-[11px] text-faint">None</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Panel>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        <Panel className="p-5">
          <h3 className="flex items-center gap-2 text-[13.5px] font-semibold text-ink">
            <Siren className="h-4 w-4 text-accent" strokeWidth={1.8} />
            Emergency type mix
          </h3>
          <p className="mt-0.5 text-xs text-muted">Incident records in view by emergency type</p>
          <BarList data={typeChart} className="mt-5" />
        </Panel>

        <Panel className="p-5">
          <h3 className="flex items-center gap-2 text-[13.5px] font-semibold text-ink">
            <UserCheck className="h-4 w-4 text-accent" strokeWidth={1.8} />
            Decision outcomes
          </h3>
          <p className="mt-0.5 text-xs text-muted">Dispatcher actions recorded in the journal</p>
          <BarList data={decisionChart} className="mt-5" />
        </Panel>

        <Panel className="p-5">
          <h3 className="flex items-center gap-2 text-[13.5px] font-semibold text-ink">
            <Bot className="h-4 w-4 text-accent" strokeWidth={1.8} />
            Agent throughput
          </h3>
          <p className="mt-0.5 text-xs text-muted">Tasks processed by each specialised agent</p>
          <div className="mt-5 space-y-4">
            {agentMetrics.map((m) => {
              const maxTasks = Math.max(1, ...agentMetrics.map((x) => x.tasksProcessed));
              return (
                <div key={m.id}>
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="text-muted">{m.name}</span>
                    <span className="font-mono-tech font-semibold text-ink">{m.tasksProcessed}</span>
                  </div>
                  <Meter
                    value={(m.tasksProcessed / maxTasks) * 100}
                    tone={m.status === 'Standby' ? 'accent' : m.status === 'Reassigning' ? 'warn' : 'ok'}
                    className="mt-1.5"
                  />
                  <div className="mt-1 font-mono-tech text-[10.5px] text-faint">
                    {m.avgLatencyMs}ms avg latency · {m.keyMetricLabel}: {m.keyMetricValue}
                  </div>
                </div>
              );
            })}
          </div>
        </Panel>
      </div>
    </div>
  );
};
