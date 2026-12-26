import React from 'react';
import { AlertTriangle, CheckCircle2, ListChecks, ShieldAlert } from 'lucide-react';
import { ALLOCATION_MODEL } from '../engine/averiqEngine';
import { EmergencyCase } from '../types/averiq';
import { Meter, Panel, PanelHeader, Pill, Tone, toneText } from './ui';

const MAX_POINTS = {
  suitability: 100 * ALLOCATION_MODEL.suitabilityWeight,
  gpsTrust: 100 * ALLOCATION_MODEL.gpsTrustWeight,
  eta: 100 * ALLOCATION_MODEL.etaWeight,
};

export const WhySelectedPanel: React.FC<{ emergency: EmergencyCase }> = ({ emergency }) => {
  const { allocation } = emergency;
  const candidates = allocation.candidates;
  const effectiveUnitId = emergency.assignedAmbulanceId || allocation.recommendedAmbulanceId;
  const recommended =
    candidates.find((c) => c.isRecommended) ??
    candidates.find((c) => c.ambulanceId === allocation.recommendedAmbulanceId);
  const chosen =
    candidates.find((c) => c.ambulanceId === effectiveUnitId) ??
    recommended ??
    candidates[0];
  const alternatives = candidates
    .filter((c) => !c.excludedReason && c.ambulanceId !== chosen?.ambulanceId)
    .slice(0, 3);
  const excluded = candidates.filter((c) => c.excludedReason);
  const overridden =
    !!emergency.assignedAmbulanceId && emergency.assignedAmbulanceId !== allocation.recommendedAmbulanceId;

  return (
    <Panel>
      <PanelHeader
        title="Why was this ambulance selected?"
        description="Agent 02 scores every verified, available unit on three weighted factors. Here is the arithmetic for this incident."
        icon={ListChecks}
        action={
          emergency.wasOverridden || overridden ? (
            <Pill tone="warn">Dispatcher override applied</Pill>
          ) : emergency.assignedAmbulanceId ? (
            <Pill tone="ok">Recommendation accepted</Pill>
          ) : (
            <Pill tone="warn">Awaiting dispatcher decision</Pill>
          )
        }
      />

      {!chosen ? (
        <div className="p-5 text-xs leading-relaxed text-muted">
          <p>{allocation.explanation}</p>
          <p className="mt-2 text-faint">
            Candidate-level scoring is recorded for incidents processed during this simulation session.
            This case was part of the starting scenario snapshot.
          </p>
        </div>
      ) : (
        <div className="space-y-5 p-5">
          {overridden && (
            <div className="flex items-start gap-2 rounded-lg border border-warn/35 bg-warn/10 p-3 text-xs leading-relaxed text-warn">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>
                AI recommended <strong className="font-mono-tech">{allocation.recommendedAmbulanceId}</strong>,
                but the dispatcher assigned{' '}
                <strong className="font-mono-tech">{emergency.assignedAmbulanceId}</strong>
                {emergency.overrideReason ? ` — ${emergency.overrideReason}` : '.'}
              </span>
            </div>
          )}

          <div className="grid gap-5 lg:grid-cols-[1fr_1fr]">
            {/* Chosen unit and factor breakdown */}
            <div className="rounded-[12px] border border-accent/30 bg-rail p-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="text-[11px] font-semibold uppercase tracking-wider text-faint">
                    {overridden ? 'Assigned unit' : 'Selected unit'}
                  </div>
                  <div className="mt-1 flex flex-wrap items-center gap-2">
                    <span className="font-mono-tech text-lg font-bold text-accent">
                      {chosen.ambulanceId}
                    </span>
                    <Pill tone="accent">{chosen.unitTier}</Pill>
                    {chosen.isRecommended && !overridden && <Pill tone="ok">AI pick</Pill>}
                  </div>
                  <p className="mt-1 text-xs text-muted">{chosen.currentLocation}</p>
                </div>
                <div className="text-right">
                  <div className="font-mono-tech text-2xl font-bold text-ink">
                    {chosen.compositeScore}
                  </div>
                  <div className="text-[10px] uppercase tracking-wider text-faint">of 100</div>
                </div>
              </div>

              <p className="mt-3 text-xs leading-relaxed text-muted">{chosen.suitabilityReason}</p>

              {chosen.excludedReason ? (
                <div className="mt-4 flex items-start gap-2 rounded-lg border border-danger/35 bg-danger/10 p-3 text-xs leading-relaxed text-danger">
                  <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>
                    This unit was not eligible for automatic allocation: {chosen.excludedReason}. A
                    dispatcher override was required to use it.
                  </span>
                </div>
              ) : (
                <div className="mt-4 space-y-3.5">
                  {[
                    {
                      label: 'Clinical suitability',
                      weight: `${Math.round(ALLOCATION_MODEL.suitabilityWeight * 100)}%`,
                      points: chosen.breakdown.suitabilityPoints,
                      max: MAX_POINTS.suitability,
                      rawPct: chosen.breakdown.suitabilityWeight,
                      raw: `${chosen.suitability} (${chosen.breakdown.suitabilityWeight}/100 fit)`,
                      tone: 'accent' as Tone,
                    },
                    {
                      label: 'GPS trust',
                      weight: `${Math.round(ALLOCATION_MODEL.gpsTrustWeight * 100)}%`,
                      points: chosen.breakdown.gpsTrustPoints,
                      max: MAX_POINTS.gpsTrust,
                      rawPct: chosen.gpsScore,
                      raw: `${chosen.gpsScore}% trust (${chosen.gpsStatus})`,
                      tone: (chosen.gpsScore >= 85 ? 'ok' : 'accent') as Tone,
                    },
                    {
                      label: 'Response ETA',
                      weight: `${Math.round(ALLOCATION_MODEL.etaWeight * 100)}%`,
                      points: chosen.breakdown.etaPoints,
                      max: MAX_POINTS.eta,
                      rawPct: chosen.breakdown.etaRawScore,
                      raw: `${chosen.etaMinutes} min · ${chosen.distanceKm} km at ${chosen.availability.toLowerCase()} status`,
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
                          +{factor.points} of {factor.max.toFixed(0)} pts
                        </span>
                      </div>
                      <Meter value={factor.rawPct} tone={factor.tone} className="mt-1.5" />
                      <div className="mt-1 text-[11px] text-faint">{factor.raw}</div>
                    </div>
                  ))}
                  <div className="flex items-center justify-between border-t border-line pt-3 text-xs">
                    <span className="font-semibold text-ink">Composite score</span>
                    <span className="font-mono-tech font-semibold text-accent">
                      {chosen.breakdown.suitabilityPoints} + {chosen.breakdown.gpsTrustPoints} +{' '}
                      {chosen.breakdown.etaPoints} ≈ {chosen.compositeScore}
                    </span>
                  </div>
                </div>
              )}
            </div>

            {/* Alternatives, exclusions and naive comparison */}
            <div className="space-y-4">
              <div className="rounded-[12px] border border-line bg-rail p-4">
                <h4 className="text-xs font-semibold text-ink">
                  {overridden ? 'Other eligible units' : 'Ranked alternatives'}
                </h4>
                {alternatives.length > 0 ? (
                  <div className="mt-2.5 space-y-2">
                    {alternatives.map((c) => (
                      <div
                        key={c.ambulanceId}
                        className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-line bg-surface px-3 py-2"
                      >
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="font-mono-tech text-xs font-semibold text-ink">
                              {c.ambulanceId}
                            </span>
                            <span className="text-[11px] text-muted">{c.unitTier}</span>
                            {c.ambulanceId === allocation.recommendedAmbulanceId && !c.isRecommended && (
                              <Pill tone="ok">AI pick</Pill>
                            )}
                          </div>
                          <div className="mt-0.5 text-[11px] text-faint">
                            {c.suitability} · GPS {c.gpsScore}% · ETA {c.etaMinutes} min ·{' '}
                            {c.distanceKm} km
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="font-mono-tech text-sm font-bold text-ink">
                            {c.compositeScore}
                          </div>
                          <div className="font-mono-tech text-[10px] text-faint">
                            {c.compositeScore === chosen.compositeScore
                              ? 'tied'
                              : `${c.compositeScore > chosen.compositeScore ? '+' : '−'}${
                                  Math.abs(c.compositeScore - chosen.compositeScore)
                                } vs chosen`}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="mt-2 text-xs text-muted">
                    No other verified unit was available to compare for this incident.
                  </p>
                )}
              </div>

              {excluded.length > 0 && (
                <div className="rounded-[12px] border border-danger/30 bg-danger/5 p-4">
                  <h4 className="flex items-center gap-1.5 text-xs font-semibold text-ink">
                    <ShieldAlert className="h-3.5 w-3.5 text-danger" />
                    Excluded before scoring
                  </h4>
                  <ul className="mt-2 space-y-1.5 text-[11px] leading-relaxed text-muted">
                    {excluded.map((c) => (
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

              {allocation.naiveAvoidanceReason && (
                <div className="rounded-[12px] border border-warn/30 bg-warn/5 p-4">
                  <h4 className="flex items-center gap-1.5 text-xs font-semibold text-ink">
                    <AlertTriangle className="h-3.5 w-3.5 text-warn" />
                    Versus a distance-only dispatcher
                  </h4>
                  <p className="mt-1.5 text-[11px] leading-relaxed text-muted">
                    {allocation.naiveAvoidanceReason}
                  </p>
                </div>
              )}

              <div className="flex items-start gap-2 rounded-lg border border-line bg-rail px-3 py-2 text-[11px] leading-relaxed text-faint">
                <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-ok" />
                <span>
                  Eligibility gate: status Available, GPS trust ≥ {ALLOCATION_MODEL.gpsTrustThreshold}%
                  and Verified. Committed or quarantined units are never scored.
                </span>
              </div>
            </div>
          </div>
        </div>
      )}
    </Panel>
  );
};
