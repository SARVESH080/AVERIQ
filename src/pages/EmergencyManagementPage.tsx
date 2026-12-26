import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Ambulance as AmbulanceIcon,
  Bandage,
  Building2,
  Car,
  CheckCircle2,
  Clock,
  Cpu,
  GitBranch,
  HeartPulse,
  Loader2,
  MapPin,
  Minus,
  Plus,
  RefreshCw,
  ShieldAlert,
  ShieldCheck,
  Siren,
  SlidersHorizontal,
  Stethoscope,
  Undo2,
  Wind,
  XCircle,
  Zap,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { AmbulanceStatusBadge, GpsTrustMeter, PriorityBadge } from '../components/Badges';
import { DecisionJournal } from '../components/DecisionJournal';
import { Button, PageIntro } from '../components/ui';
import { WhySelectedPanel } from '../components/WhySelectedPanel';
import { useAveriq } from '../context/AveriqContext';
import { CHENNAI_LOCATION_PRESETS, EMERGENCY_SYMPTOM_TEMPLATES } from '../data/mockData';
import { EmergencyType } from '../types/averiq';

const EMERGENCY_TYPES: EmergencyType[] = [
  'Cardiac',
  'Accident',
  'Trauma',
  'Respiratory',
  'Other',
];

const EMERGENCY_TYPE_ICONS: Record<EmergencyType, LucideIcon> = {
  Cardiac: HeartPulse,
  Accident: Car,
  Trauma: Bandage,
  Respiratory: Wind,
  Other: Stethoscope,
};

const PATIENT_MAX = 25;

const FIELD_CLASS =
  'w-full rounded-[10px] border border-line bg-canvas px-3 text-[13px] text-ink placeholder:text-faint transition-colors focus:border-accent/60 focus:outline-none focus:ring-2 focus:ring-accent/15';

const LABEL_CLASS = 'mb-1.5 block text-xs font-medium text-ink/80';

function shortPresetName(presetLabel: string) {
  return presetLabel.split('—')[0].replace('Industrial Estate', '').trim();
}

export const EmergencyManagementPage: React.FC = () => {
  const {
    ambulances,
    hospitals,
    cases,
    selectedCaseId,
    setSelectedCaseId,
    secondaryConflictCaseId,
    nextEmergencyId,
    pipeline,
    processEmergency,
    approveAssignment,
    simulateSecondEmergency,
    simulateAmbulanceDelay,
    approveReassignment,
    rejectAssignment,
    reopenCase,
  } = useAveriq();

  const [location, setLocation] = useState('Guindy Industrial Estate — Kathipara Junction');
  const [emergencyType, setEmergencyType] = useState<EmergencyType>('Cardiac');
  const [symptoms, setSymptoms] = useState(EMERGENCY_SYMPTOM_TEMPLATES.Cardiac);
  const [patientCount, setPatientCount] = useState(1);
  const [additionalInfo, setAdditionalInfo] = useState(
    'Peak-hour traffic along Anna Salai corridor; patient conscious but unstable.'
  );

  const [showOverridePanel, setShowOverridePanel] = useState(false);
  const [overrideAmbId, setOverrideAmbId] = useState('');
  const [overrideHospId, setOverrideHospId] = useState('');
  const [overrideReason, setOverrideReason] = useState('');

  const [showReassignOverride, setShowReassignOverride] = useState(false);
  const [reassignOverrideAmbId, setReassignOverrideAmbId] = useState('');

  const [showRejectPanel, setShowRejectPanel] = useState(false);
  const [rejectReason, setRejectReason] = useState('');

  const isRunning =
    pipeline.phase === 'agent-01' ||
    pipeline.phase === 'agent-02' ||
    pipeline.phase === 'agent-03';

  const activeCase = useMemo(() => {
    if (selectedCaseId) {
      const found = cases.find((c) => c.id === selectedCaseId);
      if (found) return found;
    }
    return cases[0] || null;
  }, [cases, selectedCaseId]);

  const conflictCase = useMemo(() => {
    if (!secondaryConflictCaseId) return null;
    return cases.find((c) => c.id === secondaryConflictCaseId) || null;
  }, [cases, secondaryConflictCaseId]);

  const primarySiblingCase = useMemo(() => {
    if (!conflictCase) return null;
    return (
      cases.find(
        (c) =>
          c.id !== conflictCase.id &&
          (c.assignedAmbulanceId === conflictCase.conflictingUnitId ||
            c.allocation.recommendedAmbulanceId === conflictCase.conflictingUnitId)
      ) || null
    );
  }, [cases, conflictCase]);

  const handleTypeSelect = (type: EmergencyType) => {
    setEmergencyType(type);
    setSymptoms(EMERGENCY_SYMPTOM_TEMPLATES[type]);
  };

  const setPatientCountClamped = (value: number) => {
    setPatientCount(Math.min(PATIENT_MAX, Math.max(1, Math.trunc(value) || 1)));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!location.trim() || !symptoms.trim() || isRunning) return;
    setShowOverridePanel(false);
    setShowRejectPanel(false);
    setRejectReason('');
    await processEmergency({
      id: nextEmergencyId,
      location: location.trim(),
      emergencyType,
      symptoms: symptoms.trim(),
      patientCount: Math.min(PATIENT_MAX, Math.max(1, patientCount)),
      additionalInfo: additionalInfo.trim(),
    });
  };

  const openOverride = () => {
    if (!activeCase) return;
    setOverrideAmbId(activeCase.allocation.recommendedAmbulanceId);
    setOverrideHospId(activeCase.hospitalMatch.recommendedHospitalId);
    setOverrideReason('');
    setShowOverridePanel((v) => !v);
  };

  return (
    <div className="space-y-6">
      <PageIntro
        eyebrow="Operations workflow"
        title="Emergency Triage & Dispatch"
        description="Register an incoming 108/112 call, review the three-agent recommendation, then approve, override or reject the dispatch."
        icon={Siren}
      />

      {/* Simulation Control Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-[12px] border border-line bg-surface px-5 py-3.5">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-semibold uppercase tracking-wider text-muted">
            Active Queue:
          </span>
          {cases.slice(0, 5).map((c) => {
            const selected = activeCase?.id === c.id;
            return (
              <button
                key={c.id}
                type="button"
                onClick={() => {
                  setSelectedCaseId(c.id);
                  setShowOverridePanel(false);
                  setShowReassignOverride(false);
                  setShowRejectPanel(false);
                  setRejectReason('');
                }}
                className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-xs font-medium transition ${
                  selected
                    ? 'border-accent-line bg-accent-soft text-accent-ink'
                    : 'border-line bg-surface text-muted hover:border-accent-line hover:text-ink'
                }`}
              >
                <span className="font-mono-tech">{c.id}</span>
                <span
                  className={`h-1.5 w-1.5 rounded-full ${
                    c.lifecycleStatus === 'Reassignment Pending'
                      ? 'bg-danger'
                      : c.lifecycleStatus === 'Awaiting Approval'
                      ? 'bg-warn'
                      : c.lifecycleStatus === 'Rejected'
                      ? 'bg-faint'
                      : 'bg-ok'
                  }`}
                />
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            disabled={isRunning}
            onClick={() => void simulateSecondEmergency()}
            className="inline-flex items-center gap-2 rounded-lg border border-info/30 bg-info-soft px-3.5 py-2 text-xs font-semibold text-info-ink transition hover:bg-info/15 disabled:opacity-50"
          >
            <Zap className="h-3.5 w-3.5 text-info" />
            Simulate Second Emergency
          </button>
          <button
            type="button"
            disabled={isRunning}
            onClick={() => void simulateAmbulanceDelay(activeCase?.id)}
            className="inline-flex items-center gap-2 rounded-lg border border-warn/25 bg-warn-soft px-3.5 py-2 text-xs font-semibold text-warn-ink transition hover:bg-warn/15 disabled:opacity-50"
          >
            <Clock className="h-3.5 w-3.5 text-warn" />
            Simulate Ambulance Delay
          </button>
        </div>
      </div>

      {/* Main Split: Registration Form (Left) + AI Agents & Dispatcher Approval (Right) */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        {/* Emergency Registration Form */}
        <section
          aria-labelledby="emergency-registration-title"
          className="self-start overflow-hidden rounded-[14px] border border-line bg-surface xl:col-span-4"
        >
          <header className="flex items-start gap-3 border-b border-line px-5 pb-4 pt-5">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] border border-accent/25 bg-accent/10 text-accent">
              <Siren className="h-[18px] w-[18px]" strokeWidth={1.8} />
            </span>
            <div className="min-w-0">
              <h2
                id="emergency-registration-title"
                className="font-display text-[15px] font-semibold leading-5 tracking-tight text-ink"
              >
                Emergency Registration
              </h2>
              <p className="mt-1 text-xs leading-relaxed text-muted">
                Log an incoming 108/112 call.
              </p>
            </div>
          </header>

          <form onSubmit={handleSubmit}>
            <div className="space-y-3.5 px-5 py-4">
              {/* Patient Location + Quick Zone Presets */}
              <div>
                <label htmlFor="patient-location" className={LABEL_CLASS}>
                  Patient location{' '}
                  <span className="text-danger" aria-hidden="true">
                    *
                  </span>
                </label>
                <div className="relative">
                  <MapPin
                    className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-faint"
                    strokeWidth={1.8}
                  />
                  <input
                    id="patient-location"
                    type="text"
                    required
                    title={location}
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    placeholder="Enter street, junction or landmark"
                    className={`${FIELD_CLASS} h-10 pl-9 pr-3`}
                  />
                </div>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {CHENNAI_LOCATION_PRESETS.slice(0, 4).map((preset) => {
                    const selected = location === preset.label;
                    return (
                      <button
                        key={preset.label}
                        type="button"
                        title={preset.label}
                        aria-pressed={selected}
                        onClick={() => setLocation(preset.label)}
                        className={`inline-flex h-7 items-center rounded-md border px-2 text-[11px] font-medium transition-colors ${
                          selected
                            ? 'border-accent/45 bg-accent/10 text-accent'
                            : 'border-line bg-canvas text-muted hover:border-line-strong hover:text-ink'
                        }`}
                      >
                        {shortPresetName(preset.label)}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Emergency Type */}
              <div role="group" aria-labelledby="emergency-type-label">
                <span id="emergency-type-label" className={LABEL_CLASS}>
                  Emergency type
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {EMERGENCY_TYPES.map((type) => {
                    const Icon = EMERGENCY_TYPE_ICONS[type];
                    const selected = emergencyType === type;
                    return (
                      <button
                        key={type}
                        type="button"
                        aria-pressed={selected}
                        onClick={() => handleTypeSelect(type)}
                        className={`inline-flex h-8 items-center gap-1.5 rounded-lg border px-2 text-xs font-medium transition-colors ${
                          selected
                            ? 'border-accent/50 bg-accent/15 text-accent'
                            : 'border-line bg-canvas text-muted hover:border-line-strong hover:text-ink'
                        }`}
                      >
                        <Icon className="h-3.5 w-3.5 shrink-0" strokeWidth={1.8} />
                        {type}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Symptoms */}
              <div>
                <label htmlFor="emg-symptoms" className={LABEL_CLASS}>
                  Symptoms or emergency description{' '}
                  <span className="text-danger" aria-hidden="true">
                    *
                  </span>
                </label>
                <textarea
                  id="emg-symptoms"
                  rows={4}
                  required
                  value={symptoms}
                  onChange={(e) => setSymptoms(e.target.value)}
                  placeholder="Describe clinical condition, consciousness, vitals..."
                  className={`${FIELD_CLASS} min-h-[104px] max-h-[148px] resize-none overflow-y-auto py-2.5 leading-relaxed [field-sizing:content]`}
                />
              </div>

              {/* Number of Patients */}
              <div className="flex items-center justify-between gap-3">
                <label htmlFor="patient-count" className="text-xs font-medium text-ink/80">
                  Number of patients
                </label>
                <div className="flex items-center gap-0.5 rounded-[10px] border border-line bg-canvas p-0.5">
                  <button
                    type="button"
                    aria-label="Decrease number of patients"
                    disabled={patientCount <= 1}
                    onClick={() => setPatientCountClamped(patientCount - 1)}
                    className="flex h-8 w-8 items-center justify-center rounded-lg text-muted transition-colors hover:bg-hover hover:text-ink disabled:pointer-events-none disabled:opacity-35"
                  >
                    <Minus className="h-3.5 w-3.5" strokeWidth={2} />
                  </button>
                  <input
                    id="patient-count"
                    type="number"
                    inputMode="numeric"
                    min={1}
                    max={PATIENT_MAX}
                    value={patientCount}
                    onChange={(e) => setPatientCountClamped(Number(e.target.value))}
                    className="h-8 w-10 bg-transparent text-center font-mono-tech text-sm font-semibold text-ink [appearance:textfield] focus:outline-none [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
                  />
                  <button
                    type="button"
                    aria-label="Increase number of patients"
                    disabled={patientCount >= PATIENT_MAX}
                    onClick={() => setPatientCountClamped(patientCount + 1)}
                    className="flex h-8 w-8 items-center justify-center rounded-lg text-muted transition-colors hover:bg-hover hover:text-ink disabled:pointer-events-none disabled:opacity-35"
                  >
                    <Plus className="h-3.5 w-3.5" strokeWidth={2} />
                  </button>
                </div>
              </div>

              {/* Additional Information */}
              <div>
                <label htmlFor="additional-info" className={LABEL_CLASS}>
                  Additional information{' '}
                  <span className="font-normal text-faint">(optional)</span>
                </label>
                <textarea
                  id="additional-info"
                  rows={2}
                  value={additionalInfo}
                  onChange={(e) => setAdditionalInfo(e.target.value)}
                  placeholder="Access gate, traffic conditions, caller note..."
                  className={`${FIELD_CLASS} min-h-[60px] max-h-[102px] resize-none overflow-y-auto py-2 leading-relaxed [field-sizing:content]`}
                />
              </div>
            </div>

            <div className="border-t border-line bg-rail/50 px-5 py-4">
              <div className="mb-3 flex items-center justify-between gap-3">
                <span className="text-[10px] font-semibold uppercase tracking-[0.12em] text-faint">
                  Next emergency ID
                </span>
                <span className="font-mono-tech text-[11.5px] font-semibold tracking-tight text-accent">
                  {nextEmergencyId}
                </span>
              </div>
              <button
                type="submit"
                disabled={isRunning}
                aria-busy={isRunning}
                className="flex h-11 w-full items-center justify-center gap-2 whitespace-nowrap rounded-[10px] bg-accent px-3 text-[13px] font-semibold text-accent-foreground transition-colors hover:bg-accent-strong disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isRunning ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Executing 3-agent pipeline...
                  </>
                ) : (
                  <>
                    <Cpu className="h-4 w-4" strokeWidth={2} />
                    Process Emergency with AVERIQ
                  </>
                )}
              </button>
              <p className="mt-2.5 text-center text-[11px] text-faint">
                Runs 3 agents · you approve dispatch
              </p>
            </div>
          </form>
        </section>

        {/* Right Column: Sequential Agent Pipeline + Decision Panels */}
        <div className="space-y-6 xl:col-span-8">
          {/* Sequential Execution Progress Strip */}
          {pipeline.phase !== 'idle' && (
            <div className="animate-enter rounded-[12px] border border-accent-line bg-surface p-4 shadow-card">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-3">
                <div className="flex items-center gap-2">
                  <Cpu className="h-4 w-4 text-accent" />
                  <h3 className="text-sm font-semibold text-ink">
                    AVERIQ Sequential Agent Pipeline —{' '}
                    <span className="font-mono-tech text-accent-ink">
                      {pipeline.activeEmergencyId}
                    </span>
                  </h3>
                </div>
                <span className="text-xs font-medium text-ok-ink">
                  {isRunning ? 'Executing Rules Engine...' : 'All 3 Agents Verified'}
                </span>
              </div>
              <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
                {pipeline.timeline.map((step, idx) => (
                  <div
                    key={idx}
                    className={`rounded-lg border p-3 transition ${
                      step.status === 'done'
                        ? 'border-ok/25 bg-ok-soft'
                        : step.status === 'active'
                        ? 'border-accent bg-accent-soft'
                        : 'border-line bg-rail'
                    }`}
                  >
                    <div className="flex items-center justify-between text-xs font-semibold">
                      <span
                        className={
                          step.status === 'done'
                            ? 'text-ok-ink'
                            : step.status === 'active'
                            ? 'text-accent-ink'
                            : 'text-faint'
                        }
                      >
                        {step.agent}
                      </span>
                      <span className="font-mono-tech text-[11px] text-muted">{step.time}</span>
                    </div>
                    <p className="mt-1 text-xs leading-relaxed text-muted">{step.detail}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Multi-Emergency Conflict Resolution Comparison Banner (when triggered) */}
          {conflictCase && (
            <div className="animate-enter rounded-[12px] border border-info/30 bg-info-soft p-5">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-info/20 pb-3">
                <div className="flex items-center gap-2">
                  <GitBranch className="h-4 w-4 text-info" />
                  <h3 className="text-sm font-semibold text-info-ink">
                    Multi-Emergency Optimisation — Competing Resource Resolution
                  </h3>
                </div>
                <span className="rounded border border-ok/25 bg-ok-soft px-2 py-0.5 text-xs font-semibold text-ok-ink">
                  Conflict-Free Allocation Ready
                </span>
              </div>

              <p className="mt-3 text-xs leading-relaxed text-ink">
                {conflictCase.conflictExplanation}
              </p>

              <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2">
                {primarySiblingCase && (
                  <div
                    onClick={() => setSelectedCaseId(primarySiblingCase.id)}
                    className={`cursor-pointer rounded-lg border bg-surface p-3 transition ${
                      activeCase?.id === primarySiblingCase.id
                        ? 'border-info'
                        : 'border-line hover:border-info/50'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-mono-tech text-xs font-semibold text-ink">
                        Emergency A: {primarySiblingCase.id}
                      </span>
                      <PriorityBadge priority={primarySiblingCase.priority} />
                    </div>
                    <p className="mt-1 text-xs text-muted">{primarySiblingCase.location}</p>
                    <div className="mt-2 flex items-center justify-between text-xs">
                      <span className="text-muted">Locked / Assigned Unit:</span>
                      <span className="rounded bg-info-soft px-2 py-0.5 font-mono-tech font-semibold text-info-ink">
                        {primarySiblingCase.assignedAmbulanceId ||
                          primarySiblingCase.allocation.recommendedAmbulanceId}
                      </span>
                    </div>
                  </div>
                )}

                <div
                  onClick={() => setSelectedCaseId(conflictCase.id)}
                  className={`cursor-pointer rounded-lg border bg-surface p-3 transition ${
                    activeCase?.id === conflictCase.id
                      ? 'border-accent'
                      : 'border-accent-line hover:border-accent'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-mono-tech text-xs font-semibold text-accent-ink">
                      Emergency B: {conflictCase.id}
                    </span>
                    <PriorityBadge priority={conflictCase.priority} />
                  </div>
                  <p className="mt-1 text-xs text-muted">{conflictCase.location}</p>
                  <div className="mt-2 flex items-center justify-between text-xs">
                    <span className="text-muted">Conflict-Free Recommendation:</span>
                    <span className="rounded bg-ok-soft px-2 py-0.5 font-mono-tech font-semibold text-ok-ink">
                      {conflictCase.allocation.recommendedAmbulanceId} (
                      {conflictCase.allocation.estimatedArrivalMinutes}m ETA)
                    </span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Automatic Reassignment Approval Panel (when Simulate Ambulance Delay is active) */}
          {activeCase?.lifecycleStatus === 'Reassignment Pending' &&
            activeCase.reassignmentProposal && (
              <div className="animate-enter rounded-[12px] border border-warn/25 bg-warn-soft p-5">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-warn/25 pb-3">
                  <div className="flex items-center gap-2">
                    <RefreshCw className="h-4 w-4 text-warn" />
                    <h3 className="text-sm font-semibold text-warn-ink">
                      Automatic Reassignment Required — {activeCase.id}
                    </h3>
                  </div>
                  <span className="rounded border border-danger/25 bg-danger-soft px-2 py-0.5 text-xs font-semibold text-danger-ink">
                    Dispatcher Approval Required
                  </span>
                </div>

                <div className="mt-3 grid grid-cols-1 gap-4 md:grid-cols-2">
                  <div className="rounded-lg border border-danger/25 bg-surface p-3.5">
                    <div className="text-[11px] font-semibold uppercase tracking-wider text-danger-ink">
                      Delayed Assigned Unit
                    </div>
                    <div className="mt-1 flex items-center justify-between">
                      <span className="font-mono-tech text-base font-bold text-danger-ink">
                        {activeCase.reassignmentProposal.delayedAmbulanceId}
                      </span>
                      <span className="font-mono-tech text-xs text-danger-ink">
                        ETA {activeCase.reassignmentProposal.oldEtaMinutes}m → 27m
                      </span>
                    </div>
                    <p className="mt-1.5 text-xs leading-relaxed text-muted">
                      {activeCase.reassignmentProposal.delayReason}
                    </p>
                  </div>

                  <div className="rounded-lg border border-ok/25 bg-surface p-3.5">
                    <div className="text-[11px] font-semibold uppercase tracking-wider text-ok-ink">
                      Agent 02 Recommended Replacement
                    </div>
                    <div className="mt-1 flex items-center justify-between">
                      <span className="font-mono-tech text-base font-bold text-ok-ink">
                        {activeCase.reassignmentProposal.proposedAmbulanceId}
                      </span>
                      <span className="font-mono-tech text-xs font-semibold text-ok-ink">
                        New ETA: {activeCase.reassignmentProposal.newEtaMinutes} min
                      </span>
                    </div>
                    <p className="mt-1.5 text-xs leading-relaxed text-muted">
                      {activeCase.reassignmentProposal.reasonForReassignment}
                    </p>
                  </div>
                </div>

                {showReassignOverride && (
                  <div className="mt-3 rounded-lg border border-line bg-surface p-3">
                    <label
                      htmlFor="reassign-override-select"
                      className="mb-1.5 block text-xs font-medium text-muted"
                    >
                      Select Alternative Replacement Ambulance
                    </label>
                    <div className="flex flex-wrap gap-2">
                      <select
                        id="reassign-override-select"
                        value={
                          reassignOverrideAmbId ||
                          activeCase.reassignmentProposal.proposedAmbulanceId
                        }
                        onChange={(e) => setReassignOverrideAmbId(e.target.value)}
                        className="flex-1 rounded-lg border border-line bg-canvas px-3 py-2 text-xs text-ink"
                      >
                        {ambulances
                          .filter(
                            (a) =>
                              a.status === 'Available' &&
                              a.id !== activeCase.reassignmentProposal?.delayedAmbulanceId
                          )
                          .map((a) => (
                            <option key={a.id} value={a.id}>
                              {a.id} — {a.unitTier} ({a.locationName}) · GPS {a.gpsScore}%
                            </option>
                          ))}
                      </select>
                      <button
                        type="button"
                        onClick={() => {
                          approveReassignment(
                            activeCase.id,
                            reassignOverrideAmbId ||
                              activeCase.reassignmentProposal?.proposedAmbulanceId
                          );
                          setShowReassignOverride(false);
                        }}
                        className="rounded-lg bg-warn-strong px-3.5 py-2 text-xs font-semibold text-white shadow-xs hover:bg-warn-strong/90"
                      >
                        Confirm Override Reassignment
                      </button>
                    </div>
                  </div>
                )}

                <div className="mt-4 flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={() => approveReassignment(activeCase.id)}
                    className="inline-flex items-center gap-2 rounded-lg bg-accent px-4 py-2 text-xs font-semibold text-accent-foreground shadow-xs transition hover:bg-accent-strong"
                  >
                    <CheckCircle2 className="h-4 w-4" />
                    Approve Reassignment
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setReassignOverrideAmbId(
                        activeCase.reassignmentProposal?.proposedAmbulanceId ?? ''
                      );
                      setShowReassignOverride((v) => !v);
                    }}
                    className="inline-flex items-center gap-2 rounded-lg border border-line bg-surface px-4 py-2 text-xs font-medium text-ink hover:border-accent-line"
                  >
                    <SlidersHorizontal className="h-3.5 w-3.5" />
                    Override Reassignment
                  </button>
                </div>
              </div>
            )}

          {/* Active Case Detailed Three-Agent Inspection + Combined Dispatcher Approval */}
          {activeCase ? (
            <div className="space-y-5">
              {/* Combined Dispatcher Approval Recommendation Card */}
              <div className="rounded-[12px] border border-accent-line bg-surface p-5">
                <div className="flex flex-wrap items-start justify-between gap-3 border-b border-line pb-3.5">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono-tech text-sm font-bold text-accent-ink">
                        {activeCase.id}
                      </span>
                      <PriorityBadge priority={activeCase.priority} />
                      <span
                        className={`rounded border px-2 py-0.5 text-xs font-medium ${
                          activeCase.lifecycleStatus === 'Active Dispatch'
                            ? 'border-ok/25 bg-ok-soft text-ok-ink'
                            : activeCase.lifecycleStatus === 'Reassignment Pending'
                            ? 'border-danger/25 bg-danger-soft text-danger-ink'
                            : activeCase.lifecycleStatus === 'Rejected'
                            ? 'border-line-strong bg-rail text-muted'
                            : 'border-warn/25 bg-warn-soft text-warn-ink'
                        }`}
                      >
                        {activeCase.lifecycleStatus}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-muted">
                      {activeCase.location} · {activeCase.patientCount} patient(s) · Registered{' '}
                      <span className="font-mono-tech">{activeCase.registeredAt}</span>
                    </p>
                  </div>

                  {activeCase.lifecycleStatus === 'Awaiting Approval' && (
                    <div className="flex flex-wrap items-center gap-2.5">
                      <button
                        type="button"
                        onClick={() => approveAssignment(activeCase.id)}
                        className="inline-flex items-center gap-2 rounded-lg bg-accent px-4 py-2 text-xs font-semibold text-accent-foreground shadow-xs transition hover:bg-accent-strong"
                      >
                        <CheckCircle2 className="h-4 w-4" />
                        Approve Assignment
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          openOverride();
                          setShowRejectPanel(false);
                        }}
                        className="inline-flex items-center gap-2 rounded-lg border border-line bg-elevated px-3.5 py-2 text-xs font-medium text-ink transition hover:border-accent-line"
                      >
                        <SlidersHorizontal className="h-3.5 w-3.5" />
                        Override Assignment
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setShowRejectPanel((v) => !v);
                          setShowOverridePanel(false);
                        }}
                        className="inline-flex items-center gap-2 rounded-lg border border-danger/25 bg-danger-soft px-3.5 py-2 text-xs font-medium text-danger-ink transition hover:bg-danger/15"
                        aria-expanded={showRejectPanel}
                      >
                        <XCircle className="h-3.5 w-3.5" />
                        Reject Recommendation
                      </button>
                    </div>
                  )}

                  {activeCase.lifecycleStatus === 'Rejected' && (
                    <div className="flex flex-wrap items-center gap-2.5">
                      <span className="text-xs text-muted">
                        Recommendation rejected — no unit was dispatched.
                      </span>
                      <button
                        type="button"
                        onClick={() => reopenCase(activeCase.id)}
                        className="inline-flex items-center gap-2 rounded-lg border border-line bg-elevated px-3.5 py-2 text-xs font-medium text-ink transition hover:border-accent-line"
                      >
                        <Undo2 className="h-3.5 w-3.5" />
                        Reopen for Review
                      </button>
                    </div>
                  )}
                </div>

                {/* Combined Summary Grid */}
                <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                  <div className="rounded-lg border border-line bg-rail p-3">
                    <div className="text-[11px] uppercase tracking-wider text-faint">
                      Emergency Priority
                    </div>
                    <div className="mt-1.5 flex items-center gap-2">
                      <PriorityBadge priority={activeCase.priority} />
                      <span className="font-mono-tech text-xs text-muted">
                        {activeCase.assessment.severityScore}/10
                      </span>
                    </div>
                  </div>

                  <div className="rounded-lg border border-line bg-rail p-3">
                    <div className="text-[11px] uppercase tracking-wider text-faint">
                      {activeCase.assignedAmbulanceId ? 'Assigned Ambulance' : 'Recommended Ambulance'}
                    </div>
                    <div className="mt-1 font-mono-tech text-sm font-bold text-accent-ink">
                      {activeCase.assignedAmbulanceId ||
                        activeCase.allocation.recommendedAmbulanceId}
                    </div>
                  </div>

                  <div className="rounded-lg border border-line bg-rail p-3">
                    <div className="text-[11px] uppercase tracking-wider text-faint">
                      Estimated Arrival Time
                    </div>
                    <div className="mt-1 font-mono-tech text-sm font-bold text-ok-ink">
                      {activeCase.allocation.estimatedArrivalMinutes} min
                    </div>
                  </div>

                  <div className="rounded-lg border border-line bg-rail p-3">
                    <div className="text-[11px] uppercase tracking-wider text-faint">
                      {activeCase.assignedHospitalId ? 'Assigned Hospital' : 'Recommended Hospital'}
                    </div>
                    <div className="mt-1 truncate text-xs font-semibold text-info-ink">
                      {hospitals.find(
                        (h) =>
                          h.id ===
                          (activeCase.assignedHospitalId ||
                            activeCase.hospitalMatch.recommendedHospitalId)
                      )?.shortName ?? activeCase.hospitalMatch.recommendedHospitalName}
                    </div>
                  </div>
                </div>

                {/* Reason for Selection */}
                <div className="mt-3 rounded-lg border border-line bg-elevated/60 p-3 text-xs leading-relaxed text-muted">
                  <strong className="text-accent-ink">Reason for Selection: </strong>
                  {activeCase.allocation.explanation} {activeCase.hospitalMatch.explanation}
                  {activeCase.wasOverridden && (
                    <span className="mt-1 block text-warn-ink">
                      Dispatcher Override Applied: {activeCase.overrideReason}
                    </span>
                  )}
                </div>

                {/* Override Assignment Drawer */}
                {showOverridePanel && activeCase.lifecycleStatus === 'Awaiting Approval' && (
                  <div className="animate-enter mt-4 rounded-lg border border-warn/25 bg-canvas p-4">
                    <h4 className="text-xs font-semibold uppercase tracking-wider text-warn-ink">
                      Human Dispatcher Override Controls
                    </h4>
                    <div className="mt-3 grid grid-cols-1 gap-3 md:grid-cols-2">
                      <div>
                        <label
                          htmlFor="override-amb"
                          className="mb-1 block text-xs text-muted"
                        >
                          Select Alternative Ambulance
                        </label>
                        <select
                          id="override-amb"
                          value={overrideAmbId}
                          onChange={(e) => setOverrideAmbId(e.target.value)}
                          className="w-full rounded-lg border border-line bg-surface px-3 py-2 text-xs text-ink"
                        >
                          {ambulances
                            .filter((a) => a.status === 'Available')
                            .map((a) => (
                              <option key={a.id} value={a.id}>
                                {a.id} · {a.unitTier} · GPS {a.gpsScore}%
                                {a.gpsScore < 70 ? ' [WARNING: UNRELIABLE GPS]' : ''}
                              </option>
                            ))}
                        </select>
                      </div>
                      <div>
                        <label
                          htmlFor="override-hosp"
                          className="mb-1 block text-xs text-muted"
                        >
                          Select Alternative Hospital
                        </label>
                        <select
                          id="override-hosp"
                          value={overrideHospId}
                          onChange={(e) => setOverrideHospId(e.target.value)}
                          className="w-full rounded-lg border border-line bg-surface px-3 py-2 text-xs text-ink"
                        >
                          {hospitals.map((h) => (
                            <option key={h.id} value={h.id}>
                              {h.shortName} ({h.availableIcuBeds} ICU / {h.availableBeds} Beds)
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>
                    <div className="mt-3 flex flex-wrap items-center gap-2">
                      <input
                        type="text"
                        value={overrideReason}
                        onChange={(e) => setOverrideReason(e.target.value)}
                        placeholder="Optional override rationale for audit log..."
                        className="flex-1 rounded-lg border border-line bg-surface px-3 py-2 text-xs text-ink placeholder:text-faint"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          approveAssignment(
                            activeCase.id,
                            overrideAmbId,
                            overrideHospId,
                            overrideReason
                          );
                          setShowOverridePanel(false);
                        }}
                        className="rounded-lg bg-warn-strong px-4 py-2 text-xs font-semibold text-white shadow-xs hover:bg-warn-strong/90"
                      >
                        Confirm Override &amp; Dispatch
                      </button>
                    </div>
                  </div>
                )}

                {/* Reject Recommendation Panel */}
                {showRejectPanel && activeCase.lifecycleStatus === 'Awaiting Approval' && (
                  <div className="animate-enter mt-4 rounded-lg border border-danger/25 bg-canvas p-4">
                    <h4 className="text-xs font-semibold uppercase tracking-wider text-danger-ink">
                      Reject AI recommendation
                    </h4>
                    <p className="mt-1.5 text-xs leading-relaxed text-muted">
                      No unit will be dispatched. Recommended ambulance{' '}
                      <span className="font-mono-tech text-ink">
                        {activeCase.allocation.recommendedAmbulanceId}
                      </span>{' '}
                      stays available for other incidents, and the rejection is written to the
                      decision journal with your reason.
                    </p>
                    <div className="mt-3 flex flex-wrap items-center gap-2">
                      <label htmlFor="reject-reason" className="sr-only">
                        Reason for rejection
                      </label>
                      <input
                        id="reject-reason"
                        type="text"
                        value={rejectReason}
                        onChange={(e) => setRejectReason(e.target.value)}
                        placeholder="Reason for rejection (optional, stored in the audit trail)..."
                        className="min-w-[220px] flex-1 rounded-lg border border-line bg-surface px-3 py-2 text-xs text-ink placeholder:text-faint"
                      />
                      <Button
                        variant="danger"
                        icon={XCircle}
                        onClick={() => {
                          rejectAssignment(activeCase.id, rejectReason);
                          setShowRejectPanel(false);
                          setRejectReason('');
                        }}
                      >
                        Confirm Rejection
                      </Button>
                      <Button variant="ghost" onClick={() => setShowRejectPanel(false)}>
                        Cancel
                      </Button>
                    </div>
                  </div>
                )}
              </div>

              {/* Explainable allocation: why this unit? */}
              <WhySelectedPanel emergency={activeCase} />

              {/* Agent 01 Card */}
              <div className="rounded-[12px] border border-line bg-surface p-5">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line pb-3">
                  <div className="flex items-center gap-2">
                    <span className="rounded bg-accent-soft px-2 py-0.5 font-mono-tech text-[11px] font-bold text-accent-ink">
                      AGENT 01
                    </span>
                    <h3 className="text-sm font-semibold text-ink">
                      Emergency Assessment Agent
                    </h3>
                  </div>
                  <span className="inline-flex items-center gap-1.5 text-xs font-medium text-ok-ink">
                    <ShieldCheck className="h-3.5 w-3.5" />
                    Status: {activeCase.assessment.status} ({activeCase.assessment.processingMs}ms)
                  </span>
                </div>

                <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-3">
                  <div className="rounded-lg border border-line bg-rail p-3">
                    <div className="text-[11px] text-faint">Emergency Type</div>
                    <div className="mt-1 text-sm font-semibold text-ink">
                      {activeCase.assessment.emergencyType}
                    </div>
                  </div>
                  <div className="rounded-lg border border-line bg-rail p-3">
                    <div className="text-[11px] text-faint">Severity Assessment</div>
                    <div className="mt-1 text-xs font-semibold text-ink">
                      {activeCase.assessment.severityLabel}
                    </div>
                  </div>
                  <div className="rounded-lg border border-line bg-rail p-3">
                    <div className="text-[11px] text-faint">Priority Level</div>
                    <div className="mt-1">
                      <PriorityBadge priority={activeCase.assessment.priority} />
                    </div>
                  </div>
                </div>

                <p className="mt-3 text-xs leading-relaxed text-muted">
                  <strong className="text-ink">Assessment Summary: </strong>
                  {activeCase.assessment.summary}
                </p>
              </div>

              {/* Agent 02 Card: Fleet Evaluation + GPS Anomaly Detection */}
              <div className="rounded-[12px] border border-line bg-surface p-5">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line pb-3">
                  <div className="flex items-center gap-2">
                    <span className="rounded bg-accent-soft px-2 py-0.5 font-mono-tech text-[11px] font-bold text-accent-ink">
                      AGENT 02
                    </span>
                    <h3 className="text-sm font-semibold text-ink">
                      Smart Ambulance Allocation Agent
                    </h3>
                  </div>
                  <span className="inline-flex items-center gap-1.5 text-xs font-medium text-ok-ink">
                    <AmbulanceIcon className="h-3.5 w-3.5" />
                    Status: {activeCase.allocation.status} ({activeCase.allocation.processingMs}ms)
                  </span>
                </div>

                {activeCase.allocation.anomaliesDetected.length > 0 && (
                  <div className="mt-3 flex items-start gap-2.5 rounded-lg border border-danger/25 bg-danger-soft p-3 text-xs text-danger-ink">
                    <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-danger" />
                    <div>
                      <strong className="text-danger-ink">
                        GPS Anomaly Detection ({activeCase.allocation.anomaliesDetected.length}{' '}
                        Quarantined):{' '}
                      </strong>
                      {activeCase.allocation.anomaliesDetected.join(' · ')}
                    </div>
                  </div>
                )}

                {activeCase.allocation.naiveAvoidanceReason && (
                  <div className="mt-2.5 flex items-start gap-2.5 rounded-lg border border-warn/25 bg-warn-soft p-3 text-xs text-warn-ink">
                    <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-warn" />
                    <div>
                      <strong className="text-warn-ink">
                        Reliability &amp; Suitability Guardrail:{' '}
                      </strong>
                      {activeCase.allocation.naiveAvoidanceReason}
                    </div>
                  </div>
                )}

                {activeCase.allocation.candidates.length > 0 ? (
                  <div className="mt-3 overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead>
                        <tr className="border-b border-line text-[11px] uppercase tracking-wider text-muted">
                          <th className="py-2 pr-2">Unit</th>
                          <th className="py-2 pr-2">Location</th>
                          <th className="py-2 pr-2">Dist</th>
                          <th className="py-2 pr-2">Status</th>
                          <th className="py-2 pr-2">GPS Trust</th>
                          <th className="py-2 pr-2">Suitability</th>
                          <th className="py-2 text-right">ETA</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-line">
                        {activeCase.allocation.candidates.map((cand) => (
                          <tr
                            key={cand.ambulanceId}
                            className={
                              cand.isRecommended
                                ? 'bg-ok-soft'
                                : cand.gpsScore < 70
                                ? 'bg-danger-soft'
                                : ''
                            }
                          >
                            <td className="py-2.5 pr-2">
                              <div className="flex flex-wrap items-center gap-1">
                                <span className="font-mono-tech font-semibold text-ink">
                                  {cand.ambulanceId}
                                </span>
                                {cand.isRecommended && (
                                  <span className="rounded bg-ok-soft px-1.5 py-0.5 text-[10px] font-bold text-ok-ink">
                                    PICKED
                                  </span>
                                )}
                              </div>
                              <div className="text-[11px] text-faint">{cand.unitTier}</div>
                            </td>
                            <td className="max-w-[140px] truncate py-2.5 pr-2 text-muted">
                              {cand.currentLocation}
                            </td>
                            <td className="whitespace-nowrap py-2.5 pr-2 font-mono-tech text-ink">
                              {cand.distanceKm} km
                              {cand.rawReportedDistanceKm !== cand.distanceKm && (
                                <div className="text-[10px] text-danger-ink">
                                  Ping: {cand.rawReportedDistanceKm} km
                                </div>
                              )}
                            </td>
                            <td className="whitespace-nowrap py-2.5 pr-2">
                              <AmbulanceStatusBadge
                                status={cand.availability}
                                gpsStatus={cand.gpsStatus}
                              />
                            </td>
                            <td className="whitespace-nowrap py-2.5 pr-2">
                              <GpsTrustMeter
                                score={cand.gpsScore}
                                gpsStatus={cand.gpsStatus}
                                compact
                              />
                            </td>
                            <td className="whitespace-nowrap py-2.5 pr-2">
                              <span
                                className={`font-medium ${
                                  cand.suitability === 'Optimal Match'
                                    ? 'text-accent-ink'
                                    : cand.suitability === 'Suitable'
                                    ? 'text-ink'
                                    : 'text-warn-ink'
                                }`}
                              >
                                {cand.suitability}
                              </span>
                            </td>
                            <td className="whitespace-nowrap py-2.5 text-right font-mono-tech font-semibold text-ink">
                              {cand.excludedReason ? (
                                <span className="text-[11px] font-normal text-danger-ink">
                                  Excluded
                                </span>
                              ) : (
                                `${cand.etaMinutes} min`
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <p className="mt-3 text-xs text-muted">
                    {activeCase.allocation.explanation}
                  </p>
                )}
              </div>

              {/* Agent 03 Card: Hospital Coordination */}
              <div className="rounded-[12px] border border-line bg-surface p-5">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line pb-3">
                  <div className="flex items-center gap-2">
                    <span className="rounded bg-accent-soft px-2 py-0.5 font-mono-tech text-[11px] font-bold text-accent-ink">
                      AGENT 03
                    </span>
                    <h3 className="text-sm font-semibold text-ink">
                      Hospital Coordination Agent
                    </h3>
                  </div>
                  <span className="inline-flex items-center gap-1.5 text-xs font-medium text-ok-ink">
                    <Building2 className="h-3.5 w-3.5" />
                    Status: {activeCase.hospitalMatch.status} (
                    {activeCase.hospitalMatch.processingMs}ms)
                  </span>
                </div>

                {activeCase.hospitalMatch.candidates.length > 0 ? (
                  <div className="mt-3 overflow-x-auto">
                    <table className="w-full min-w-[650px] text-left text-xs">
                      <thead>
                        <tr className="border-b border-line text-[11px] uppercase tracking-wider text-muted">
                          <th className="py-2 pr-3">Hospital Name</th>
                          <th className="py-2 pr-3">Distance</th>
                          <th className="py-2 pr-3">Available Beds</th>
                          <th className="py-2 pr-3">ICU Free</th>
                          <th className="py-2 pr-3">Specialised Facilities</th>
                          <th className="py-2">Capability</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-line">
                        {activeCase.hospitalMatch.candidates.slice(0, 4).map((h) => (
                          <tr
                            key={h.hospitalId}
                            className={h.isRecommended ? 'bg-accent-soft' : ''}
                          >
                            <td className="py-2.5 pr-3">
                              <div className="flex items-center gap-1.5 font-semibold text-ink">
                                <span>{h.hospitalName}</span>
                                {h.isRecommended && (
                                  <span className="rounded bg-accent-soft px-1.5 py-0.5 text-[10px] font-bold text-accent-ink">
                                    MATCHED
                                  </span>
                                )}
                              </div>
                            </td>
                            <td className="py-2.5 pr-3 font-mono-tech text-ink">
                              {h.distanceKm} km
                            </td>
                            <td className="py-2.5 pr-3 font-mono-tech text-ink">
                              {h.availableBeds}
                            </td>
                            <td className="py-2.5 pr-3 font-mono-tech font-semibold text-ok-ink">
                              {h.icuAvailable} ICU
                            </td>
                            <td className="py-2.5 pr-3">
                              <div className="flex flex-wrap gap-1">
                                {h.specialisedFacilities.slice(0, 3).map((fac) => (
                                  <span
                                    key={fac}
                                    className="rounded border border-line bg-canvas px-1.5 py-0.5 text-[10px] text-muted"
                                  >
                                    {fac}
                                  </span>
                                ))}
                              </div>
                            </td>
                            <td className="py-2.5 text-muted">{h.capabilityTier}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <p className="mt-3 text-xs text-muted">
                    {activeCase.hospitalMatch.explanation}
                  </p>
                )}
              </div>

              {/* Per-incident dispatcher decision journal */}
              <div className="rounded-[12px] border border-line bg-surface p-5">
                <DecisionJournal emergencyId={activeCase.id} />
              </div>
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center rounded-[12px] border border-dashed border-line bg-surface p-12 text-center">
              <AlertTriangle className="h-8 w-8 text-accent" />
              <p className="mt-3 text-sm font-medium text-ink">
                Register an emergency on the left to execute AVERIQ&apos;s three AI agents.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
