import React, { useMemo } from 'react';
import {
  Activity,
  AlertTriangle,
  Ambulance,
  ArrowRight,
  Building2,
  CheckCircle2,
  Clock,
  GitBranch,
  PlusCircle,
  Satellite,
  Siren,
  Timer,
  UserCheck,
} from 'lucide-react';
import { AmbulanceStatusBadge, GpsTrustMeter, PriorityBadge } from '../components/Badges';
import { TacticalMap } from '../components/TacticalMap';
import { Button, Meter, PageIntro, Panel, PanelHeader, Pill, StatCard, Tone } from '../components/ui';
import { useAveriq } from '../context/AveriqContext';

const ACTIVE_STATUSES = ['Awaiting Approval', 'Active Dispatch', 'Reassignment Pending'];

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
    setActiveSection,
    setSelectedCaseId,
    simulateSecondEmergency,
    simulateAmbulanceDelay,
  } = useAveriq();

  const activeCases = useMemo(
    () => cases.filter((c) => ACTIVE_STATUSES.includes(c.lifecycleStatus)),
    [cases]
  );

  const availableVerified = ambulances.filter(
    (a) => a.status === 'Available' && a.gpsScore >= 70
  );
  const assignedCount = ambulances.filter((a) => a.status === 'Busy').length;
  const delayedCount = ambulances.filter((a) => a.status === 'Delayed').length;
  const quarantined = ambulances.filter((a) => a.gpsScore < 70);
  const hospitalsAvailable = hospitals.filter((h) => h.availableBeds > 0).length;
  const totalIcuFree = hospitals.reduce((sum, h) => sum + h.availableIcuBeds, 0);
  const pendingReview = cases.filter(
    (c) => c.lifecycleStatus === 'Awaiting Approval' || c.lifecycleStatus === 'Reassignment Pending'
  ).length;

  const avgEta = useMemo(() => {
    const etas = activeCases.map((c) => {
      const unitId = c.assignedAmbulanceId || c.allocation.recommendedAmbulanceId;
      const candidate = c.allocation.candidates.find((cand) => cand.ambulanceId === unitId);
      return candidate?.etaMinutes ?? c.allocation.estimatedArrivalMinutes;
    });
    if (etas.length === 0) return null;
    return Math.round((etas.reduce((a, b) => a + b, 0) / etas.length) * 10) / 10;
  }, [activeCases]);

  const sortedByTrust = useMemo(
    () => [...ambulances].sort((a, b) => a.gpsScore - b.gpsScore),
    [ambulances]
  );

  const openCase = (caseId: string) => {
    setSelectedCaseId(caseId);
    setActiveSection('emergency-management');
  };

  return (
    <div className="space-y-6">
      <PageIntro
        eyebrow="Sector Chennai · 108 EMS"
        title="Regional Command Overview"
        description="One operational picture: live emergencies, verified fleet readiness, GPS trust, hospital capacity and the dispatcher decisions behind every dispatch."
        icon={Activity}
        actions={
          <>
            <Button
              variant="primary"
              icon={PlusCircle}
              onClick={() => setActiveSection('emergency-management')}
            >
              Register emergency
            </Button>
            <Button
              variant="secondary"
              icon={GitBranch}
              onClick={() => {
                setActiveSection('multi-emergency');
                void simulateSecondEmergency();
              }}
            >
              Simulate concurrent emergency
            </Button>
            <Button
              variant="secondary"
              icon={Clock}
              onClick={() => {
                setActiveSection('emergency-management');
                void simulateAmbulanceDelay();
              }}
            >
              Inject ambulance delay
            </Button>
          </>
        }
      />

      {/* KPI row */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
        <StatCard
          label="Active emergencies"
          value={activeCases.length}
          icon={Siren}
          tone={pendingReview > 0 ? 'warn' : 'accent'}
          hint={`${priorityCounts.Critical} critical this shift · ${pendingReview} awaiting dispatcher`}
        />
        <StatCard
          label="Verified ambulances ready"
          value={availableVerified.length}
          unit={`of ${ambulances.length}`}
          icon={Ambulance}
          tone="ok"
          hint="Available and GPS trust ≥ 70%"
          onClick={() => setActiveSection('ambulance-fleet')}
        />
        <StatCard
          label="Average predicted ETA"
          value={avgEta ?? '—'}
          unit={avgEta !== null ? 'min' : undefined}
          icon={Timer}
          tone="accent"
          hint={`${assignedCount} assigned${delayedCount > 0 ? ` · ${delayedCount} delayed` : ''}`}
        />
        <StatCard
          label="Hospitals receiving"
          value={`${hospitalsAvailable}/${hospitals.length}`}
          icon={Building2}
          tone="info"
          hint={`${totalIcuFree} ICU beds open across the network`}
          onClick={() => setActiveSection('hospital-network')}
        />
        <StatCard
          label="GPS feeds quarantined"
          value={quarantined.length}
          icon={Satellite}
          tone={quarantined.length > 0 ? 'danger' : 'ok'}
          hint={quarantined.length > 0 ? 'Below 70% trust — blocked from auto-allocation' : 'All feeds verified'}
          onClick={() => setActiveSection('gps-trust')}
        />
      </div>

      {/* Live monitoring + GPS watch + decisions */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        <Panel className="overflow-hidden xl:col-span-8">
          <PanelHeader
            title="Live emergency monitoring"
            description="Every open incident, its priority, response unit, predicted ETA and receiving hospital."
            icon={Siren}
            action={
              <Button variant="ghost" size="sm" icon={ArrowRight} onClick={() => setActiveSection('emergency-management')}>
                Open queue
              </Button>
            }
          />
          <div className="overflow-x-auto">
            <table className="w-full min-w-[620px] text-left text-xs">
              <thead>
                <tr className="border-b border-line bg-rail text-[10px] uppercase tracking-wider text-faint">
                  <th className="px-3 py-3 font-semibold">Emergency &amp; location</th>
                  <th className="px-3 py-3 font-semibold">Priority</th>
                  <th className="px-3 py-3 font-semibold">Response unit</th>
                  <th className="px-3 py-3 font-semibold">ETA</th>
                  <th className="px-3 py-3 font-semibold">Receiving hospital</th>
                  <th className="px-3 py-3 font-semibold">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {activeCases.map((c) => {
                  const unitId = c.assignedAmbulanceId || c.allocation.recommendedAmbulanceId;
                  const unit = ambulances.find((a) => a.id === unitId);
                  const candidate = c.allocation.candidates.find((cand) => cand.ambulanceId === unitId);
                  const eta = candidate?.etaMinutes ?? c.allocation.estimatedArrivalMinutes;
                  const hosp = hospitals.find(
                    (h) =>
                      h.id === (c.assignedHospitalId || c.hospitalMatch.recommendedHospitalId)
                  );
                  return (
                    <tr key={c.id} className="transition hover:bg-elevated/60">
                      <td className="max-w-[180px] px-3 py-3">
                        <button
                          type="button"
                          onClick={() => openCase(c.id)}
                          className="rounded font-mono-tech font-semibold text-accent underline-offset-2 hover:underline"
                          aria-label={`Open ${c.id} in Emergency Management`}
                        >
                          {c.id}
                        </button>
                        <div className="mt-0.5 text-[11px] text-muted">
                          {c.emergencyType} · {c.patientCount} pt{c.patientCount > 1 ? 's' : ''}
                        </div>
                        <div className="truncate text-[11px] text-faint" title={c.location}>
                          {c.location}
                        </div>
                      </td>
                      <td className="px-3 py-3">
                        <PriorityBadge priority={c.priority} />
                        <div className="mt-1 font-mono-tech text-[11px] text-faint">
                          {c.assessment.severityScore}/10
                        </div>
                      </td>
                      <td className="px-3 py-3">
                        <div className="font-mono-tech font-semibold text-ink">{unitId}</div>
                        <div className="mt-0.5 text-[11px] text-muted">
                          {unit?.unitTier ?? '—'}
                          {c.assignedAmbulanceId ? '' : ' · recommended'}
                        </div>
                        {c.isMultiEmergencyConflict && (
                          <Pill tone="warn" className="mt-1.5">
                            Contention resolved
                          </Pill>
                        )}
                      </td>
                      <td className="whitespace-nowrap px-3 py-3 font-mono-tech text-ink">
                        {eta} min
                        {c.lifecycleStatus === 'Reassignment Pending' && (
                          <div className="text-[11px] text-warn">
                            {c.reassignmentProposal?.newEtaMinutes ?? eta} min proposed
                          </div>
                        )}
                      </td>
                      <td className="max-w-[150px] px-3 py-3">
                        <div className="truncate font-medium text-ink" title={hosp?.name}>
                          {hosp?.shortName ?? c.hospitalMatch.recommendedHospitalName}
                        </div>
                        <div className="text-[11px] text-faint">
                          {hosp?.capabilityTier ?? ''}
                        </div>
                      </td>
                      <td className="px-3 py-3">
                        <Pill tone={statusTone(c.lifecycleStatus)} dot>
                          {c.lifecycleStatus}
                        </Pill>
                      </td>
                    </tr>
                  );
                })}
                {activeCases.length === 0 && (
                  <tr>
                    <td colSpan={6} className="px-4 py-10 text-center text-muted">
                      No open emergencies. Register an emergency to start the three-agent pipeline.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </Panel>

        <div className="flex flex-col gap-6 xl:col-span-4">
          {/* GPS trust watch */}
          <Panel>
            <PanelHeader
              title="GPS trust watch"
              description="Lowest-trust units first. Anything below 70% is quarantined."
              icon={Satellite}
              action={
                <Pill tone={quarantined.length > 0 ? 'danger' : 'ok'} dot>
                  {quarantined.length} flagged
                </Pill>
              }
            />
            <div className="divide-y divide-line">
              {sortedByTrust.slice(0, 5).map((a) => (
                <div key={a.id} className="flex items-center justify-between gap-3 px-4 py-2.5">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-mono-tech text-xs font-semibold text-ink">{a.id}</span>
                      {a.gpsScore < 70 && <Pill tone="danger">{a.gpsStatus}</Pill>}
                    </div>
                    <div className="truncate text-[11px] text-faint">{a.locationName}</div>
                  </div>
                  <div className="w-24 shrink-0">
                    <GpsTrustMeter score={a.gpsScore} gpsStatus={a.gpsStatus} compact />
                  </div>
                </div>
              ))}
            </div>
            <div className="border-t border-line px-4 py-3">
              <Button
                variant="ghost"
                size="sm"
                icon={ArrowRight}
                className="w-full"
                onClick={() => setActiveSection('gps-trust')}
              >
                Open GPS Trust Monitor
              </Button>
            </div>
          </Panel>

          {/* Dispatcher decisions */}
          <Panel className="flex-1">
            <PanelHeader
              title="Recent dispatcher decisions"
              description="Approve, override and reject actions on AI recommendations."
              icon={UserCheck}
              action={<Pill tone="neutral">{dispatcherDecisions.length} journaled</Pill>}
            />
            <div className="space-y-2.5 p-4">
              {dispatcherDecisions.slice(0, 3).map((d) => (
                <div key={d.id} className="rounded-lg border border-line bg-rail p-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="font-mono-tech text-xs font-semibold text-accent">
                        {d.emergencyId}
                      </span>
                      <Pill tone={decisionTone(d.action)}>{d.action}</Pill>
                    </div>
                    <span className="font-mono-tech text-[11px] text-faint">{d.timestamp}</span>
                  </div>
                  <p className="mt-1.5 text-xs leading-relaxed text-muted">{d.summary}</p>
                </div>
              ))}
              {dispatcherDecisions.length === 0 && (
                <p className="text-xs text-muted">No dispatcher decisions recorded yet.</p>
              )}
            </div>
            <div className="border-t border-line px-4 py-3">
              <Button
                variant="ghost"
                size="sm"
                icon={ArrowRight}
                className="w-full"
                onClick={() => setActiveSection('dispatch-history')}
              >
                Open decision journal &amp; audit log
              </Button>
            </div>
          </Panel>
        </div>
      </div>

      {/* Map + fleet readiness */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        <div className="xl:col-span-8">
          <TacticalMap />
        </div>

        <Panel className="flex flex-col xl:col-span-4">
          <PanelHeader
            title="Fleet readiness"
            description="Verified positions, status and trust for every unit."
            icon={Ambulance}
            action={
              <Button variant="ghost" size="sm" icon={ArrowRight} onClick={() => setActiveSection('ambulance-fleet')}>
                Fleet
              </Button>
            }
          />
          <div className="max-h-[430px] flex-1 divide-y divide-line overflow-y-auto">
            {ambulances.map((a) => (
              <div key={a.id} className="flex items-center justify-between gap-3 px-4 py-2.5">
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-mono-tech text-xs font-semibold text-ink">{a.id}</span>
                    <span className="text-[11px] text-muted">{a.unitTier}</span>
                  </div>
                  <div className="truncate text-[11px] text-faint">
                    {a.assignedEmergencyId ? `Assigned · ${a.assignedEmergencyId}` : a.locationName}
                  </div>
                </div>
                <div className="flex shrink-0 flex-col items-end gap-1">
                  <AmbulanceStatusBadge status={a.status} gpsStatus={a.gpsStatus} />
                  <GpsTrustMeter score={a.gpsScore} gpsStatus={a.gpsStatus} compact />
                </div>
              </div>
            ))}
          </div>
          <div className="border-t border-line px-4 py-3">
            <div className="flex items-center justify-between text-[11px] text-faint">
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="h-3.5 w-3.5 text-ok" />
                {availableVerified.length} ready
              </span>
              <span className="flex items-center gap-1.5">
                <AlertTriangle className="h-3.5 w-3.5 text-danger" />
                {quarantined.length} quarantined
              </span>
              <span>{assignedCount} assigned</span>
            </div>
            <Meter
              value={(availableVerified.length / Math.max(1, ambulances.length)) * 100}
              tone="ok"
              className="mt-2"
            />
          </div>
        </Panel>
      </div>
    </div>
  );
};
