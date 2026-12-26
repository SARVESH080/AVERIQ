import React, { useMemo } from 'react';
import {
  AlertTriangle,
  Ambulance,
  ArrowRight,
  Building2,
  CheckCircle2,
  Clock,
  GitBranch,
  Lock,
  RefreshCw,
  Siren,
  UserCheck,
  Zap,
} from 'lucide-react';
import { PriorityBadge } from '../components/Badges';
import {
  Button,
  PageIntro,
  Panel,
  PanelHeader,
  Pill,
  StatCard,
  Tone,
} from '../components/ui';
import { useAveriq } from '../context/AveriqContext';
import { EmergencyCase } from '../types/averiq';

const LIVE_STATUSES = ['Awaiting Approval', 'Active Dispatch', 'Reassignment Pending'];

function statusTone(status: string): Tone {
  if (status === 'Active Dispatch') return 'ok';
  if (status === 'Awaiting Approval' || status === 'Reassignment Pending') return 'warn';
  return 'neutral';
}

export const MultiEmergencyPage: React.FC = () => {
  const {
    cases,
    ambulances,
    hospitals,
    pipeline,
    setActiveSection,
    setSelectedCaseId,
    simulateSecondEmergency,
    simulateAmbulanceDelay,
    approveReassignment,
  } = useAveriq();

  const isRunning =
    pipeline.phase === 'agent-01' || pipeline.phase === 'agent-02' || pipeline.phase === 'agent-03';

  const liveCases = useMemo(
    () => cases.filter((c) => LIVE_STATUSES.includes(c.lifecycleStatus)),
    [cases]
  );

  const pendingApproval = liveCases.filter((c) => c.lifecycleStatus === 'Awaiting Approval');
  const pendingReassignment = liveCases.find(
    (c) => c.lifecycleStatus === 'Reassignment Pending' && !!c.reassignmentProposal
  );
  const conflictCase =
    liveCases.find((c) => c.isMultiEmergencyConflict) ??
    pendingReassignment ??
    null;

  const primarySibling = useMemo(() => {
    if (!conflictCase?.conflictingUnitId) return null;
    return (
      liveCases.find(
        (c) =>
          c.id !== conflictCase.id &&
          (c.assignedAmbulanceId === conflictCase.conflictingUnitId ||
            c.allocation.recommendedAmbulanceId === conflictCase.conflictingUnitId)
      ) ?? null
    );
  }, [conflictCase, liveCases]);

  // Live contention check: which units are claimed by more than one open incident?
  const contentions = useMemo(() => {
    const claims = new Map<string, EmergencyCase[]>();
    liveCases.forEach((c) => {
      const unitId = c.assignedAmbulanceId || c.allocation.recommendedAmbulanceId;
      claims.set(unitId, [...(claims.get(unitId) ?? []), c]);
    });
    return [...claims.entries()]
      .filter(([, list]) => list.length > 1)
      .map(([unitId, list]) => ({ unitId, cases: list }));
  }, [liveCases]);

  const availableVerified = ambulances.filter((a) => a.status === 'Available' && a.gpsScore >= 70);
  const committed = ambulances.filter((a) => a.status === 'Busy' || a.status === 'Delayed');

  const openCase = (caseId: string) => {
    setSelectedCaseId(caseId);
    setActiveSection('emergency-management');
  };

  const unitFor = (caseItem: EmergencyCase) => {
    const id = caseItem.assignedAmbulanceId || caseItem.allocation.recommendedAmbulanceId;
    const unit = ambulances.find((a) => a.id === id);
    const candidate = caseItem.allocation.candidates.find((c) => c.ambulanceId === id);
    return {
      id,
      tier: unit?.unitTier ?? candidate?.unitTier ?? '—',
      gpsScore: candidate?.gpsScore ?? unit?.gpsScore,
      eta: candidate?.etaMinutes ?? caseItem.allocation.estimatedArrivalMinutes,
      suitability: candidate?.suitability,
      isLocked: !!caseItem.assignedAmbulanceId,
    };
  };

  return (
    <div className="space-y-6">
      <PageIntro
        eyebrow="Concurrent demand"
        title="Multi-Emergency Optimisation"
        description="When several emergencies compete for the same ambulance, AVERIQ locks committed units, re-scores the remaining verified fleet, spreads hospital load and asks the dispatcher to approve the conflict-free plan."
        icon={GitBranch}
        actions={
          <>
            <Button
              variant="primary"
              icon={Zap}
              disabled={isRunning}
              onClick={() => void simulateSecondEmergency()}
            >
              Simulate concurrent emergency
            </Button>
            <Button
              variant="secondary"
              icon={Clock}
              disabled={isRunning}
              onClick={() => void simulateAmbulanceDelay()}
            >
              Inject ambulance delay
            </Button>
          </>
        }
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Live emergencies"
          value={liveCases.length}
          icon={Siren}
          tone={liveCases.length > 1 ? 'warn' : 'accent'}
          hint={`${pendingApproval.length} awaiting dispatcher approval`}
        />
        <StatCard
          label="Committed units"
          value={committed.length}
          icon={Lock}
          tone="info"
          hint="Locked to active incidents — never re-allocated"
        />
        <StatCard
          label="Verified units idle"
          value={availableVerified.length}
          unit={`of ${ambulances.length}`}
          icon={Ambulance}
          tone="ok"
          hint="Available for conflict-free allocation"
        />
        <StatCard
          label="Unit contentions detected"
          value={contentions.length}
          icon={AlertTriangle}
          tone={contentions.length > 0 ? 'danger' : 'ok'}
          hint={
            contentions.length > 0
              ? 'Two open incidents claim the same unit'
              : 'No open incidents share a unit'
          }
        />
      </div>

      {/* How contention is resolved */}
      <Panel>
        <PanelHeader
          title="How the optimiser resolves contention"
          description="AVERIQ never moves a unit that is already responding. Every concurrent incident is solved around the commitments already made."
          icon={GitBranch}
        />
        <div className="grid gap-px bg-line md:grid-cols-3">
          {[
            {
              title: 'Lock committed units',
              body: 'Any unit already assigned to or reserved by an active incident is removed from the candidate pool for every other emergency.',
            },
            {
              title: 'Re-score the verified fleet',
              body: 'Agent 02 re-runs the same weighed scoring — clinical suitability, GPS trust and response ETA — over what is actually free.',
            },
            {
              title: 'Balance hospitals and ask a human',
              body: 'Agent 03 down-weights hospitals already receiving a concurrent patient, and the conflict-free plan still waits for dispatcher approval.',
            },
          ].map((step, index) => (
            <div key={step.title} className="bg-surface p-4">
              <div className="flex items-center gap-2">
                <span className="inline-flex h-6 w-6 items-center justify-center rounded-md border border-accent/30 bg-accent/10 font-mono-tech text-[10px] font-bold text-accent">
                  {index + 1}
                </span>
                <h3 className="text-sm font-semibold text-ink">{step.title}</h3>
              </div>
              <p className="mt-2 text-xs leading-relaxed text-muted">{step.body}</p>
            </div>
          ))}
        </div>
      </Panel>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        {/* Demand board */}
        <div className="space-y-6 xl:col-span-8">
          <Panel>
            <PanelHeader
              title="Concurrent demand board"
              description="Every live incident and the unit currently claimed for it."
              icon={Siren}
              action={<Pill tone="neutral">{liveCases.length} open</Pill>}
            />
            <div className="space-y-3 p-4">
              {liveCases.map((c) => {
                const unit = unitFor(c);
                const hosp = hospitals.find(
                  (h) => h.id === (c.assignedHospitalId || c.hospitalMatch.recommendedHospitalId)
                );
                return (
                  <article key={c.id} className="rounded-[12px] border border-line bg-rail p-4">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-mono-tech text-sm font-bold text-accent">{c.id}</span>
                          <PriorityBadge priority={c.priority} />
                          <Pill tone={statusTone(c.lifecycleStatus)} dot>
                            {c.lifecycleStatus}
                          </Pill>
                          {c.isMultiEmergencyConflict && <Pill tone="warn">Contention resolved</Pill>}
                        </div>
                        <p className="mt-1.5 text-sm font-medium text-ink">{c.location}</p>
                        <p className="text-[11px] text-faint">
                          {c.emergencyType} · {c.patientCount} patient{c.patientCount > 1 ? 's' : ''}{' '}
                          · severity {c.assessment.severityScore}/10 · requires{' '}
                          {c.assessment.requiredTier.join(' / ')}
                        </p>
                      </div>
                      <Button variant="secondary" size="sm" icon={ArrowRight} onClick={() => openCase(c.id)}>
                        Open case
                      </Button>
                    </div>

                    <div className="mt-4 grid gap-3 sm:grid-cols-3">
                      <div className="rounded-lg border border-line bg-surface p-3">
                        <div className="flex items-center justify-between text-[11px] text-faint">
                          <span className="font-semibold uppercase tracking-wider">
                            {unit.isLocked ? 'Locked unit' : 'Recommended unit'}
                          </span>
                          {unit.isLocked && <Lock className="h-3 w-3 text-info" />}
                        </div>
                        <div className="mt-1 font-mono-tech text-sm font-bold text-ink">{unit.id}</div>
                        <div className="text-[11px] text-muted">
                          {unit.tier}
                          {unit.gpsScore !== undefined ? ` · GPS ${unit.gpsScore}%` : ''}
                        </div>
                      </div>
                      <div className="rounded-lg border border-line bg-surface p-3">
                        <div className="text-[11px] font-semibold uppercase tracking-wider text-faint">
                          Predicted arrival
                        </div>
                        <div className="mt-1 font-mono-tech text-sm font-bold text-ok">{unit.eta} min</div>
                        <div className="text-[11px] text-muted">
                          {unit.suitability ?? 'ETA from allocation'}
                        </div>
                      </div>
                      <div className="rounded-lg border border-line bg-surface p-3">
                        <div className="flex items-center gap-1 text-[11px] font-semibold uppercase tracking-wider text-faint">
                          <Building2 className="h-3 w-3" />
                          Receiving hospital
                        </div>
                        <div className="mt-1 truncate text-sm font-semibold text-ink">
                          {hosp?.shortName ?? c.hospitalMatch.recommendedHospitalName}
                        </div>
                        <div className="text-[11px] text-muted">
                          {c.hospitalMatch.transportMinutes} min transport
                          {hosp ? ` · ${hosp.availableIcuBeds} ICU free` : ''}
                        </div>
                      </div>
                    </div>

                    {c.isMultiEmergencyConflict && c.conflictExplanation && (
                      <p className="mt-3 rounded-lg border border-warn/25 bg-warn/5 p-3 text-xs leading-relaxed text-muted">
                        {c.conflictExplanation}
                      </p>
                    )}
                  </article>
                );
              })}
              {liveCases.length === 0 && (
                <p className="rounded-lg border border-dashed border-line px-4 py-8 text-center text-xs text-muted">
                  No live emergencies right now. Register an emergency or run the concurrent simulation.
                </p>
              )}
            </div>
          </Panel>

          {/* Conflict resolution comparison */}
          {conflictCase && (
            <Panel className="border-info/35">
              <PanelHeader
                title={`Competing resource resolution — ${conflictCase.id}`}
                description={
                  conflictCase.conflictingUnitId
                    ? `Both incidents initially demanded ${conflictCase.conflictingUnitId}. One unit, two patients — here is how it was resolved.`
                    : 'Agent 02 re-evaluated the free fleet around the commitments already made.'
                }
                icon={GitBranch}
                action={<Pill tone="ok">Conflict-free allocation ready</Pill>}
              />
              <div className="p-4">
                {conflictCase.conflictExplanation && (
                  <p className="text-xs leading-relaxed text-muted">{conflictCase.conflictExplanation}</p>
                )}
                <div className="mt-4 grid gap-3 md:grid-cols-2">
                  {primarySibling ? (
                    <div className="rounded-[12px] border border-info/35 bg-rail p-4">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono-tech text-xs font-semibold text-info">
                          Emergency A · {primarySibling.id}
                        </span>
                        <PriorityBadge priority={primarySibling.priority} />
                      </div>
                      <p className="mt-1.5 text-xs text-muted">{primarySibling.location}</p>
                      <div className="mt-3 flex items-center justify-between rounded-lg border border-line bg-surface px-3 py-2 text-xs">
                        <span className="flex items-center gap-1.5 text-muted">
                          <Lock className="h-3.5 w-3.5 text-info" />
                          Unit stays locked
                        </span>
                        <span className="font-mono-tech font-semibold text-ink">
                          {primarySibling.assignedAmbulanceId ||
                            primarySibling.allocation.recommendedAmbulanceId}
                        </span>
                      </div>
                    </div>
                  ) : (
                    <div className="rounded-[12px] border border-line bg-rail p-4 text-xs leading-relaxed text-muted">
                      The competing primary incident has since closed or been reassigned, so this unit
                      is no longer contested.
                    </div>
                  )}

                  <div className="rounded-[12px] border border-ok/35 bg-rail p-4">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono-tech text-xs font-semibold text-ok">
                        Emergency B · {conflictCase.id}
                      </span>
                      <PriorityBadge priority={conflictCase.priority} />
                    </div>
                    <p className="mt-1.5 text-xs text-muted">{conflictCase.location}</p>
                    <div className="mt-3 flex items-center justify-between rounded-lg border border-line bg-surface px-3 py-2 text-xs">
                      <span className="flex items-center gap-1.5 text-muted">
                        <CheckCircle2 className="h-3.5 w-3.5 text-ok" />
                        Conflict-free recommendation
                      </span>
                      <span className="font-mono-tech font-semibold text-ok">
                        {conflictCase.assignedAmbulanceId ||
                          conflictCase.allocation.recommendedAmbulanceId}{' '}
                        · {unitFor(conflictCase).eta} min
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </Panel>
          )}
        </div>

        {/* Side panels */}
        <div className="space-y-6 xl:col-span-4">
          <Panel>
            <PanelHeader
              title="Live contention check"
              description="Continuously checks whether any two open incidents claim the same unit."
              icon={AlertTriangle}
              action={
                <Pill tone={contentions.length > 0 ? 'danger' : 'ok'} dot>
                  {contentions.length > 0 ? `${contentions.length} conflict` : 'Clear'}
                </Pill>
              }
            />
            <div className="space-y-2.5 p-4">
              {contentions.map((item) => (
                <div key={item.unitId} className="rounded-lg border border-danger/35 bg-danger/10 p-3 text-xs">
                  <div className="font-mono-tech font-semibold text-danger">{item.unitId}</div>
                  <p className="mt-1 text-muted">
                    Claimed by {item.cases.map((c) => c.id).join(' and ')}. Lock the committed incident
                    or override one assignment.
                  </p>
                </div>
              ))}
              {contentions.length === 0 && (
                <div className="flex items-start gap-2 rounded-lg border border-ok/25 bg-ok/5 p-3 text-xs leading-relaxed text-muted">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-ok" />
                  <span>
                    No two open incidents currently claim the same ambulance. Every live case has a
                    distinct unit.
                  </span>
                </div>
              )}
              {liveCases.length <= 1 && (
                <p className="text-xs leading-relaxed text-faint">
                  Run “Simulate concurrent emergency” to register a second cardiac incident while the
                  nearest optimal unit is already committed.
                </p>
              )}
            </div>
          </Panel>

          <Panel>
            <PanelHeader
              title="Human decisions required"
              description="Nothing is dispatched or reassigned until a dispatcher acts."
              icon={UserCheck}
            />
            <div className="space-y-3 p-4">
              {liveCases
                .filter(
                  (c) =>
                    c.lifecycleStatus === 'Awaiting Approval' ||
                    c.lifecycleStatus === 'Reassignment Pending'
                )
                .map((c) => (
                  <div key={c.id} className="rounded-lg border border-warn/30 bg-warn/5 p-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-mono-tech text-xs font-semibold text-accent">{c.id}</span>
                      <Pill tone="warn">{c.lifecycleStatus}</Pill>
                    </div>
                    <p className="mt-1.5 text-xs text-muted">
                      {c.lifecycleStatus === 'Reassignment Pending' && c.reassignmentProposal
                        ? `${c.reassignmentProposal.delayedAmbulanceId} delayed — replacement ${c.reassignmentProposal.proposedAmbulanceId} proposed (ETA ${c.reassignmentProposal.newEtaMinutes} min).`
                        : `${c.allocation.recommendedAmbulanceId} → ${
                            hospitals.find((h) => h.id === c.hospitalMatch.recommendedHospitalId)
                              ?.shortName ?? c.hospitalMatch.recommendedHospitalName
                          } awaits approval.`}
                    </p>
                    <Button
                      variant="secondary"
                      size="sm"
                      icon={ArrowRight}
                      className="mt-2 w-full"
                      onClick={() => openCase(c.id)}
                    >
                      Review in Emergency Management
                    </Button>
                  </div>
                ))}
              {pendingApproval.length === 0 && !pendingReassignment && (
                <p className="text-xs leading-relaxed text-muted">
                  No pending decisions. All live incidents have been approved or are in progress.
                </p>
              )}
            </div>
          </Panel>

          {pendingReassignment?.reassignmentProposal && (
            <Panel className="border-warn/40">
              <PanelHeader
                title="Delay detected — reassignment proposed"
                description="A committed unit degraded after dispatch. Agent 02 re-scored the verified fleet for a replacement."
                icon={RefreshCw}
                action={<Pill tone="warn">Approval required</Pill>}
              />
              <div className="space-y-3 p-4 text-xs">
                <div className="rounded-lg border border-danger/35 bg-rail p-3">
                  <div className="text-[11px] font-semibold uppercase tracking-wider text-danger">
                    Delayed unit
                  </div>
                  <div className="mt-1 font-mono-tech text-base font-bold text-ink">
                    {pendingReassignment.reassignmentProposal.delayedAmbulanceId}
                  </div>
                  <div className="mt-0.5 text-[11px] text-muted">
                    ETA {pendingReassignment.reassignmentProposal.oldEtaMinutes} min → 27 min
                  </div>
                </div>
                <div className="rounded-lg border border-ok/35 bg-rail p-3">
                  <div className="text-[11px] font-semibold uppercase tracking-wider text-ok">
                    Proposed replacement
                  </div>
                  <div className="mt-1 font-mono-tech text-base font-bold text-ink">
                    {pendingReassignment.reassignmentProposal.proposedAmbulanceId}
                  </div>
                  <div className="mt-0.5 text-[11px] text-muted">
                    New ETA {pendingReassignment.reassignmentProposal.newEtaMinutes} min
                  </div>
                </div>
                <p className="leading-relaxed text-muted">
                  {pendingReassignment.reassignmentProposal.reasonForReassignment}
                </p>
                <div className="flex flex-wrap gap-2">
                  <Button
                    variant="success"
                    icon={CheckCircle2}
                    onClick={() => approveReassignment(pendingReassignment.id)}
                  >
                    Approve reassignment
                  </Button>
                  <Button variant="secondary" onClick={() => openCase(pendingReassignment.id)}>
                    Review options
                  </Button>
                </div>
              </div>
            </Panel>
          )}

          <div className="rounded-[12px] border border-line bg-rail p-4 text-[11px] leading-relaxed text-faint">
            Simulation note: all incidents are simulated. The contention check above runs live over the
            current case list — it is not a static illustration.
          </div>
        </div>
      </div>
    </div>
  );
};
