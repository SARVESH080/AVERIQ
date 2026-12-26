import React, { useMemo } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Building2,
  CheckCircle2,
  Cpu,
  GitBranch,
  ListChecks,
  MapPin,
  Radio,
  RefreshCw,
  Satellite,
  ShieldCheck,
  Siren,
  Stethoscope,
  UserCheck,
} from 'lucide-react';
import { useAveriq } from '../context/AveriqContext';
import {
  ALLOCATION_MODEL,
  calcDistanceKm,
  resolveLocation,
  runAgent02Allocation,
  runAgent03HospitalMatch,
} from '../engine/averiqEngine';
import { DIFFERENTIATORS, WORKFLOW_STEPS } from '../data/platformContent';
import { Button, Meter, Panel, Pill, Tone, toneText } from '../components/ui';
import { PriorityBadge } from '../components/Badges';

const DIFFERENTIATOR_ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
  'gps-trust': Satellite,
  capability: Stethoscope,
  explainable: ListChecks,
  'multi-emergency': GitBranch,
  hospital: Building2,
  reassignment: RefreshCw,
  human: UserCheck,
};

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

export const LandingPage: React.FC = () => {
  const { ambulances, hospitals, cases, dispatcherDecisions, setActiveSection, setSelectedCaseId } =
    useAveriq();

  const availableVerified = ambulances.filter((a) => a.status === 'Available' && a.gpsScore >= 70);
  const quarantined = ambulances.filter((a) => a.gpsScore < 70);
  const totalIcuFree = hospitals.reduce((sum, h) => sum + h.availableIcuBeds, 0);

  const focusCase =
    cases.find((c) => c.lifecycleStatus === 'Awaiting Approval') ??
    cases.find((c) => c.lifecycleStatus === 'Active Dispatch') ??
    cases[0];

  const focusUnitId = focusCase
    ? focusCase.assignedAmbulanceId || focusCase.allocation.recommendedAmbulanceId
    : undefined;
  const focusUnit = ambulances.find((a) => a.id === focusUnitId);
  const focusCandidate = focusCase?.allocation.candidates.find((c) => c.ambulanceId === focusUnitId);
  const focusHospital = focusCase
    ? hospitals.find(
        (h) =>
          h.id === (focusCase.assignedHospitalId || focusCase.hospitalMatch.recommendedHospitalId)
      )
    : undefined;
  const focusDecision = focusCase
    ? dispatcherDecisions.find((d) => d.emergencyId === focusCase.id)
    : undefined;

  // A live, read-only run of Agent 02 against the current fleet for the marketing example.
  const example = useMemo(() => {
    const scene = resolveLocation('Guindy Industrial Estate — Kathipara Junction');
    const allocation = runAgent02Allocation(scene.coords, 'Cardiac', 'Critical', ambulances, []);
    const best = allocation.candidates.find((c) => c.ambulanceId === allocation.recommendedAmbulanceId);
    const runnerUp = allocation.candidates.find((c) => !c.isRecommended && !c.excludedReason);
    const excluded = allocation.candidates.filter((c) => c.excludedReason);
    return { scene, allocation, best, runnerUp, excluded };
  }, [ambulances]);

  const ghostUnit = quarantined[0] ?? null;
  const ghostReportedKm = ghostUnit
    ? calcDistanceKm(ghostUnit.reportedCoords, example.scene.coords)
    : null;
  const ghostActualKm = ghostUnit ? calcDistanceKm(ghostUnit.coords, example.scene.coords) : null;
  const ghostStaleMinutes = ghostUnit ? Math.max(1, Math.round(ghostUnit.lastPingSeconds / 60)) : null;

  const nearestBls = useMemo(() => {
    const bls = ambulances.filter((a) => a.unitTier === 'BLS');
    if (bls.length === 0) return null;
    return bls
      .map((a) => ({ unit: a, km: calcDistanceKm(a.coords, example.scene.coords) }))
      .sort((a, b) => a.km - b.km)[0];
  }, [ambulances, example.scene.coords]);

  const traumaExample = useMemo(() => {
    const scene = resolveLocation('Mylapore — Luz Corner');
    const match = runAgent03HospitalMatch(scene.coords, 'Trauma', 'High', 1, hospitals);
    const nearest = hospitals
      .map((h) => ({ hospital: h, km: calcDistanceKm(scene.coords, h.coords) }))
      .sort((a, b) => a.km - b.km)[0];
    const matchedCandidate = match.candidates.find((c) => c.isRecommended);
    return { scene, match, nearest, matchedCandidate };
  }, [hospitals]);

  const openDashboard = () => setActiveSection('overview');

  return (
    <div className="space-y-24 sm:space-y-28">
      {/* Hero */}
      <section className="grid items-center gap-10 lg:grid-cols-[1.05fr_0.95fr] lg:gap-12">
        <div>
          <div className="inline-flex items-center gap-2 rounded-full border border-accent/30 bg-accent/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.16em] text-accent">
            <Siren className="h-3.5 w-3.5" />
            AI decision support for emergency dispatch
          </div>
          <h1 className="mt-5 font-display text-4xl font-bold leading-[1.05] tracking-tight text-ink sm:text-5xl lg:text-[3.35rem]">
            Every second counts.
            <span className="block text-accent">Every dispatch should be smarter.</span>
          </h1>
          <p className="mt-5 max-w-xl text-base leading-relaxed text-muted">
            AVERIQ helps emergency control rooms trust their fleet data, match the right ambulance and
            hospital to every incident, resolve competing emergencies — and keep a human dispatcher in
            command of every decision.
          </p>

          <div className="mt-7 flex flex-wrap items-center gap-3">
            <Button variant="primary" size="lg" icon={ArrowRight} onClick={openDashboard}>
              Explore the live dashboard
            </Button>
            <Button variant="secondary" size="lg" onClick={() => setActiveSection('how-it-works')}>
              See how AVERIQ works
            </Button>
          </div>

          <ul className="mt-7 flex flex-wrap gap-x-6 gap-y-2 text-xs text-muted">
            {[
              'GPS trust verification',
              'Explainable recommendations',
              'Human approval on every dispatch',
            ].map((item) => (
              <li key={item} className="flex items-center gap-1.5">
                <CheckCircle2 className="h-3.5 w-3.5 text-ok" />
                {item}
              </li>
            ))}
          </ul>
        </div>

        {/* Live dispatch snapshot driven by real simulation state */}
        <Panel className="overflow-hidden bg-rail shadow-pop">
          <div className="flex items-center justify-between gap-2 border-b border-line bg-surface/80 px-4 py-3">
            <span className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-muted">
              <Radio className="h-3.5 w-3.5 text-accent" />
              Live dispatch decision
            </span>
            <Pill tone="ok" dot>
              Simulation running
            </Pill>
          </div>

          {focusCase ? (
            <div className="space-y-4 p-4 sm:p-5">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono-tech text-sm font-bold text-accent">{focusCase.id}</span>
                    <PriorityBadge priority={focusCase.priority} />
                  </div>
                  <p className="mt-1.5 text-sm font-medium text-ink">{focusCase.location}</p>
                  <p className="text-[11px] text-faint">
                    {focusCase.emergencyType} · {focusCase.patientCount} patient
                    {focusCase.patientCount > 1 ? 's' : ''} · {focusCase.zone}
                  </p>
                </div>
                <Pill tone={statusTone(focusCase.lifecycleStatus)}>{focusCase.lifecycleStatus}</Pill>
              </div>

              <ol className="space-y-2">
                <li className="flex items-start gap-3 rounded-lg border border-line bg-surface/80 p-3">
                  <span className="mt-0.5 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-md border border-accent/30 bg-accent/10 font-mono-tech text-[10px] font-bold text-accent">
                    01
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2 text-[11px] text-muted">
                      <span className="font-semibold uppercase tracking-wider">Assess</span>
                      <span className="font-mono-tech">
                        {focusCase.assessment.severityScore}/10
                      </span>
                    </div>
                    <p className="mt-0.5 text-xs text-ink">
                      {focusCase.assessment.severityLabel}
                    </p>
                  </div>
                </li>

                <li className="flex items-start gap-3 rounded-lg border border-line bg-surface/80 p-3">
                  <span className="mt-0.5 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-md border border-accent/30 bg-accent/10 font-mono-tech text-[10px] font-bold text-accent">
                    02
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2 text-[11px] text-muted">
                      <span className="font-semibold uppercase tracking-wider">Allocate</span>
                      <span className="font-mono-tech">
                        {focusCandidate
                          ? `Trust ${focusCandidate.gpsScore}%`
                          : focusUnit
                          ? `Trust ${focusUnit.gpsScore}%`
                          : 'Verified'}
                      </span>
                    </div>
                    <p className="mt-0.5 text-xs text-ink">
                      <span className="font-mono-tech font-semibold text-accent">{focusUnitId}</span>
                      {focusUnit ? ` · ${focusUnit.unitTier}` : ''}
                      {focusCandidate ? ` · ${focusCandidate.suitability}` : ''} ·{' '}
                      {focusCandidate?.etaMinutes ?? focusCase.allocation.estimatedArrivalMinutes} min
                      ETA
                    </p>
                  </div>
                </li>

                <li className="flex items-start gap-3 rounded-lg border border-line bg-surface/80 p-3">
                  <span className="mt-0.5 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-md border border-accent/30 bg-accent/10 font-mono-tech text-[10px] font-bold text-accent">
                    03
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2 text-[11px] text-muted">
                      <span className="font-semibold uppercase tracking-wider">Route</span>
                      <span className="font-mono-tech">
                        {focusCase.hospitalMatch.transportMinutes} min transport
                      </span>
                    </div>
                    <p className="mt-0.5 text-xs text-ink">
                      {focusHospital?.shortName ?? focusCase.hospitalMatch.recommendedHospitalName}
                      {focusHospital ? ` · ${focusHospital.capabilityTier}` : ''}
                    </p>
                  </div>
                </li>
              </ol>

              <div className="flex items-start gap-2.5 rounded-lg border border-line bg-surface p-3">
                <UserCheck
                  className={`mt-0.5 h-4 w-4 shrink-0 ${
                    focusDecision ? toneText[decisionTone(focusDecision.action)] : 'text-warn'
                  }`}
                />
                <div className="min-w-0">
                  <div className="text-[11px] font-semibold uppercase tracking-wider text-muted">
                    Human dispatcher
                  </div>
                  {focusDecision ? (
                    <p className="mt-0.5 text-xs leading-relaxed text-ink">
                      <span className={toneText[decisionTone(focusDecision.action)]}>
                        {focusDecision.action}
                      </span>{' '}
                      — {focusDecision.summary}
                    </p>
                  ) : (
                    <p className="mt-0.5 text-xs leading-relaxed text-ink">
                      Awaiting dispatcher approval, override or rejection. Nothing moves without a
                      human decision.
                    </p>
                  )}
                </div>
              </div>

              <Button
                variant="secondary"
                className="w-full"
                icon={ArrowRight}
                onClick={() => {
                  setSelectedCaseId(focusCase.id);
                  setActiveSection('emergency-management');
                }}
              >
                Open this case in the dashboard
              </Button>
            </div>
          ) : null}

          <div className="grid grid-cols-3 divide-x divide-line border-t border-line bg-surface/60 text-center">
            <div className="px-2 py-3">
              <div className="font-mono-tech text-lg font-bold text-ok">
                {availableVerified.length}
                <span className="text-xs font-medium text-faint">/{ambulances.length}</span>
              </div>
              <div className="text-[10px] uppercase tracking-wider text-faint">Verified ready</div>
            </div>
            <div className="px-2 py-3">
              <div className="font-mono-tech text-lg font-bold text-danger">{quarantined.length}</div>
              <div className="text-[10px] uppercase tracking-wider text-faint">GPS quarantined</div>
            </div>
            <div className="px-2 py-3">
              <div className="font-mono-tech text-lg font-bold text-accent">{totalIcuFree}</div>
              <div className="text-[10px] uppercase tracking-wider text-faint">ICU beds open</div>
            </div>
          </div>
        </Panel>
      </section>

      {/* Problem */}
      <section aria-labelledby="problem-heading">
        <div className="max-w-2xl">
          <div className="text-[11px] font-semibold uppercase tracking-[0.18em] text-accent/90">
            The problem
          </div>
          <h2
            id="problem-heading"
            className="mt-2 font-display text-2xl font-bold tracking-tight text-ink sm:text-3xl"
          >
            The nearest ambulance is not always the right ambulance.
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-muted">
            Dispatch decisions are made in seconds from data that is often stale, incomplete or
            mismatched to the patient. Those three failures happen silently — and they send help to
            the wrong place.
          </p>
        </div>

        <div className="mt-8 grid gap-4 md:grid-cols-3">
          <article className="rounded-[12px] border border-danger/25 bg-surface p-5">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-danger">
              <AlertTriangle className="h-4 w-4" />
              The ghost nearest
            </div>
            <h3 className="mt-3 text-base font-semibold text-ink">A ping can be a phantom</h3>
            <p className="mt-2 text-sm leading-relaxed text-muted">
              {ghostUnit && ghostReportedKm !== null && ghostActualKm !== null ? (
                <>
                  For a cardiac call at Guindy,{' '}
                  <span className="font-mono-tech text-ink">{ghostUnit.id}</span> reports{' '}
                  <span className="font-mono-tech text-danger">{ghostReportedKm} km</span> away. Its
                  last verified position is <span className="font-mono-tech text-danger">{ghostActualKm} km</span>{' '}
                  away with a fix {ghostStaleMinutes} minutes old.
                </>
              ) : (
                'A drifting or stale GPS feed can report an ambulance close to the scene while the vehicle is kilometres away.'
              )}
            </p>
            <p className="mt-3 rounded-lg border border-line bg-rail px-3 py-2 text-xs text-muted">
              Distance-only dispatch trusts the ping. AVERIQ quarantines it.
            </p>
          </article>

          <article className="rounded-[12px] border border-warn/25 bg-surface p-5">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-warn">
              <Stethoscope className="h-4 w-4" />
              The capability gap
            </div>
            <h3 className="mt-3 text-base font-semibold text-ink">Close is not the same as capable</h3>
            <p className="mt-2 text-sm leading-relaxed text-muted">
              {nearestBls
                ? `The nearest BLS unit to the same Guindy scene is ${nearestBls.km} km away — but a suspected cardiac arrest needs ALS Cardiac or MICU capability, a 12-lead ECG and a defibrillator.`
                : 'A nearby basic-life-support unit may be unable to deliver the cardiac or trauma care the patient needs.'}
            </p>
            <p className="mt-3 rounded-lg border border-line bg-rail px-3 py-2 text-xs text-muted">
              Distance-only dispatch ignores the equipment on board. AVERIQ scores clinical
              suitability first.
            </p>
          </article>

          <article className="rounded-[12px] border border-info/25 bg-surface p-5">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-info">
              <Building2 className="h-4 w-4" />
              The wrong destination
            </div>
            <h3 className="mt-3 text-base font-semibold text-ink">The closest hospital may not treat it</h3>
            <p className="mt-2 text-sm leading-relaxed text-muted">
              {traumaExample.nearest.hospital.id !== traumaExample.match.recommendedHospitalId &&
              traumaExample.matchedCandidate ? (
                <>
                  For a trauma case at Mylapore, the closest hospital is{' '}
                  <span className="text-ink">{traumaExample.nearest.hospital.shortName}</span> (
                  {traumaExample.nearest.km} km), which has no trauma programme.                   AVERIQ routes to{' '}
                  <span className="text-ink">
                    {hospitals.find((h) => h.id === traumaExample.match.recommendedHospitalId)?.shortName ??
                      traumaExample.match.recommendedHospitalName}
                  </span>{' '}
                  ({traumaExample.match.hospitalDistanceKm} km) —{' '}
                  {traumaExample.matchedCandidate.capabilityTier} with{' '}
                  {traumaExample.matchedCandidate.icuAvailable} ICU beds free.
                </>
              ) : (
                'The nearest hospital may have no ICU bed, no cath lab and no trauma theatre for the patient in the ambulance.'
              )}
            </p>
            <p className="mt-3 rounded-lg border border-line bg-rail px-3 py-2 text-xs text-muted">
              Proximity-only routing ignores capacity and specialty. AVERIQ matches both.
            </p>
          </article>
        </div>
      </section>

      {/* Workflow */}
      <section aria-labelledby="workflow-heading">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="max-w-2xl">
            <div className="text-[11px] font-semibold uppercase tracking-[0.18em] text-accent/90">
              The workflow
            </div>
            <h2
              id="workflow-heading"
              className="mt-2 font-display text-2xl font-bold tracking-tight text-ink sm:text-3xl"
            >
              From emergency call to dispatched unit — one verified chain.
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-muted">
              Three specialised agents work in sequence and hand their output to the next. The
              dispatcher reviews the combined recommendation before anything moves.
            </p>
          </div>
          <Button variant="ghost" icon={ArrowRight} onClick={() => setActiveSection('how-it-works')}>
            Detailed walkthrough
          </Button>
        </div>

        <ol className="mt-8 grid gap-px overflow-hidden rounded-[12px] border border-line bg-line sm:grid-cols-2 lg:grid-cols-3">
          {WORKFLOW_STEPS.map((step) => (
            <li key={step.step} className="flex flex-col bg-surface p-5">
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono-tech text-xs font-bold text-accent">{step.step}</span>
                <span className="text-[11px] font-medium text-faint">{step.owner}</span>
              </div>
              <h3 className="mt-3 font-display text-base font-semibold text-ink">{step.title}</h3>
              <p className="mt-1.5 flex-1 text-sm leading-relaxed text-muted">{step.summary}</p>
              <div className="mt-4 space-y-1 border-t border-line pt-3 text-[11px] leading-relaxed">
                <div>
                  <span className="font-semibold uppercase tracking-wider text-faint">In </span>
                  <span className="text-muted">{step.input}</span>
                </div>
                <div>
                  <span className="font-semibold uppercase tracking-wider text-faint">Out </span>
                  <span className="text-ink/85">{step.output}</span>
                </div>
              </div>
            </li>
          ))}
        </ol>
      </section>

      {/* Explainability example: real engine output */}
      <section aria-labelledby="explain-heading" className="rounded-[14px] border border-line bg-rail p-6 sm:p-8">
        <div className="max-w-2xl">
          <div className="text-[11px] font-semibold uppercase tracking-[0.18em] text-accent/90">
            Explainable by design
          </div>
          <h2
            id="explain-heading"
            className="mt-2 font-display text-2xl font-bold tracking-tight text-ink sm:text-3xl"
          >
            Why this ambulance?
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-muted">
            This is Agent 02 scoring the current fleet for a critical cardiac emergency at Guindy.
            Every recommendation carries its arithmetic: three weighted factors, the closest
            alternatives, and the units it refused to use.
          </p>
        </div>

        {example.best ? (
          <div className="mt-8 grid gap-6 lg:grid-cols-[0.9fr_1.1fr]">
            <div className="rounded-[12px] border border-accent/30 bg-surface p-5">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="text-[11px] font-semibold uppercase tracking-wider text-faint">
                    Agent 02 recommends
                  </div>
                  <div className="mt-1 flex flex-wrap items-center gap-2">
                    <span className="font-mono-tech text-xl font-bold text-accent">
                      {example.best.ambulanceId}
                    </span>
                    <Pill tone="accent">{example.best.unitTier}</Pill>
                  </div>
                  <p className="mt-1 text-xs text-muted">{example.best.currentLocation}</p>
                </div>
                <div className="text-right">
                  <div className="font-mono-tech text-3xl font-bold text-ink">
                    {example.best.compositeScore}
                  </div>
                  <div className="text-[10px] uppercase tracking-wider text-faint">Score / 100</div>
                </div>
              </div>

              <div className="mt-5 space-y-4">
                {[
                  {
                    label: 'Clinical suitability',
                    weight: `${Math.round(ALLOCATION_MODEL.suitabilityWeight * 100)}%`,
                    points: example.best.breakdown.suitabilityPoints,
                    raw: `${example.best.suitability} · ${example.best.breakdown.suitabilityWeight}/100`,
                    pct: example.best.breakdown.suitabilityWeight,
                    tone: 'accent' as Tone,
                  },
                  {
                    label: 'GPS trust',
                    weight: `${Math.round(ALLOCATION_MODEL.gpsTrustWeight * 100)}%`,
                    points: example.best.breakdown.gpsTrustPoints,
                    raw: `${example.best.gpsScore}% verified`,
                    pct: example.best.gpsScore,
                    tone: (example.best.gpsScore >= 85 ? 'ok' : 'accent') as Tone,
                  },
                  {
                    label: 'Response ETA',
                    weight: `${Math.round(ALLOCATION_MODEL.etaWeight * 100)}%`,
                    points: example.best.breakdown.etaPoints,
                    raw: `${example.best.etaMinutes} min · ${example.best.distanceKm} km`,
                    pct: example.best.breakdown.etaRawScore,
                    tone: 'info' as Tone,
                  },
                ].map((factor) => (
                  <div key={factor.label}>
                    <div className="flex items-baseline justify-between gap-2 text-xs">
                      <span className="font-medium text-ink">
                        {factor.label}{' '}
                        <span className="font-mono-tech text-[11px] text-faint">{factor.weight}</span>
                      </span>
                      <span className={`font-mono-tech text-xs font-semibold ${toneText[factor.tone]}`}>
                        +{factor.points} pts
                      </span>
                    </div>
                    <Meter value={factor.pct} tone={factor.tone} className="mt-1.5" />
                    <div className="mt-1 text-[11px] text-faint">{factor.raw}</div>
                  </div>
                ))}
              </div>

              <p className="mt-5 border-t border-line pt-3 text-xs leading-relaxed text-muted">
                {example.best.suitabilityReason}
              </p>
            </div>

            <div className="space-y-4">
              <div className="rounded-[12px] border border-line bg-surface p-5">
                <h3 className="text-sm font-semibold text-ink">Ranked against the rest of the fleet</h3>
                <div className="mt-3 space-y-2.5">
                  {example.allocation.candidates
                    .filter((c) => !c.excludedReason)
                    .slice(0, 4)
                    .map((c) => (
                      <div
                        key={c.ambulanceId}
                        className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-line bg-rail px-3 py-2.5"
                      >
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="font-mono-tech text-xs font-semibold text-ink">
                              {c.ambulanceId}
                            </span>
                            <span className="text-[11px] text-muted">{c.unitTier}</span>
                            {c.isRecommended && <Pill tone="ok">Picked</Pill>}
                          </div>
                          <div className="mt-0.5 text-[11px] text-faint">
                            {c.suitability} · GPS {c.gpsScore}% · ETA {c.etaMinutes} min
                          </div>
                        </div>
                        <span className="font-mono-tech text-sm font-bold text-ink">
                          {c.compositeScore}
                        </span>
                      </div>
                    ))}
                </div>
              </div>

              {example.excluded.length > 0 && (
                <div className="rounded-[12px] border border-danger/30 bg-danger/5 p-5">
                  <h3 className="flex items-center gap-2 text-sm font-semibold text-ink">
                    <Satellite className="h-4 w-4 text-danger" />
                    Refused before scoring
                  </h3>
                  <ul className="mt-2.5 space-y-1.5 text-xs leading-relaxed text-muted">
                    {example.excluded.slice(0, 3).map((c) => (
                      <li key={c.ambulanceId}>
                        <span className="font-mono-tech font-semibold text-danger">
                          {c.ambulanceId}
                        </span>{' '}
                        — {c.excludedReason}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {example.allocation.naiveAvoidanceReason && (
                <div className="rounded-[12px] border border-warn/30 bg-warn/5 p-5">
                  <h3 className="flex items-center gap-2 text-sm font-semibold text-ink">
                    <AlertTriangle className="h-4 w-4 text-warn" />
                    What a distance-only system would have done
                  </h3>
                  <p className="mt-2 text-xs leading-relaxed text-muted">
                    {example.allocation.naiveAvoidanceReason}
                  </p>
                </div>
              )}
            </div>
          </div>
        ) : null}
      </section>

      {/* Differentiators */}
      <section aria-labelledby="diff-heading">
        <div className="max-w-2xl">
          <div className="text-[11px] font-semibold uppercase tracking-[0.18em] text-accent/90">
            Why AVERIQ
          </div>
          <h2
            id="diff-heading"
            className="mt-2 font-display text-2xl font-bold tracking-tight text-ink sm:text-3xl"
          >
            Seven gaps in conventional dispatch. One coherent answer.
          </h2>
        </div>

        <div className="mt-8 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {DIFFERENTIATORS.map((item) => {
            const Icon = DIFFERENTIATOR_ICONS[item.id] ?? ShieldCheck;
            return (
              <article key={item.id} className="flex flex-col rounded-[12px] border border-line bg-surface p-5">
                <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-accent/30 bg-accent/10">
                  <Icon className="h-4 w-4 text-accent" />
                </span>
                <h3 className="mt-3.5 text-base font-semibold text-ink">{item.title}</h3>
                <p className="mt-2 text-xs leading-relaxed text-faint">{item.gap}</p>
                <p className="mt-2 flex-1 text-sm leading-relaxed text-muted">{item.approach}</p>
                <p className="mt-3 border-t border-line pt-3 text-xs font-medium text-ok">
                  {item.outcome}
                </p>
              </article>
            );
          })}
        </div>
      </section>

      {/* Human supervision */}
      <section className="grid items-center gap-8 rounded-[14px] border border-line bg-surface p-6 sm:p-8 lg:grid-cols-[1fr_1fr]">
        <div>
          <div className="text-[11px] font-semibold uppercase tracking-[0.18em] text-accent/90">
            Human supervision
          </div>
          <h2 className="mt-2 font-display text-2xl font-bold tracking-tight text-ink sm:text-3xl">
            AI recommends. Dispatchers decide.
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-muted">
            AVERIQ is decision support, not an autopilot. The dispatcher sees the recommendation, the
            reasoning and the alternatives — then approves it, overrides it with a reason, or rejects
            it. Every action is written to a decision journal.
          </p>
          <div className="mt-5 flex flex-wrap gap-2">
            <Pill tone="ok" dot>
              Approve
            </Pill>
            <Pill tone="warn" dot>
              Override with reason
            </Pill>
            <Pill tone="danger" dot>
              Reject recommendation
            </Pill>
            <Pill tone="accent" dot>
              Journaled with timestamp
            </Pill>
          </div>
          <Button
            variant="primary"
            className="mt-6"
            icon={Cpu}
            onClick={() => {
              setSelectedCaseId(
                cases.find((c) => c.lifecycleStatus === 'Awaiting Approval')?.id ?? cases[0]?.id ?? null
              );
              setActiveSection('emergency-management');
            }}
          >
            Review a recommendation yourself
          </Button>
        </div>

        <div className="rounded-[12px] border border-line bg-rail p-4">
          <div className="flex items-center justify-between px-1 pb-2">
            <span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-muted">
              Decision journal
            </span>
            <span className="font-mono-tech text-[11px] text-faint">
              {dispatcherDecisions.length} entries
            </span>
          </div>
          <div className="space-y-2">
            {dispatcherDecisions.slice(0, 4).map((d) => (
              <div key={d.id} className="rounded-lg border border-line bg-surface p-3">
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
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="relative overflow-hidden rounded-[14px] border border-accent/25 bg-blueprint bg-surface px-6 py-10 sm:px-10 sm:py-12">
        <div className="relative max-w-2xl">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-accent">
            <MapPin className="h-4 w-4" />
            Sector Chennai · 108 EMS simulation
          </div>
          <h2 className="mt-3 font-display text-2xl font-bold tracking-tight text-ink sm:text-3xl">
            Follow one emergency from call to dispatch.
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-muted">
            Register a live incident, watch the three agents work in sequence, inspect a GPS anomaly,
            force a multi-emergency conflict, or inject a delay and approve the reassignment.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Button variant="primary" size="lg" icon={ArrowRight} onClick={openDashboard}>
              Open the command dashboard
            </Button>
            <Button variant="secondary" size="lg" onClick={() => setActiveSection('impact')}>
              Read the innovation brief
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
};
