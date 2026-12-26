import React, { useMemo, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  Ambulance as AmbulanceIcon,
  Radio,
  RotateCcw,
  Wrench,
} from 'lucide-react';
import { AmbulanceStatusBadge, GpsTrustMeter } from '../components/Badges';
import { Meter, PageIntro, Panel, Pill } from '../components/ui';
import { useAveriq } from '../context/AveriqContext';

type FleetFilter = 'All' | 'Available' | 'Busy' | 'Delayed' | 'GPS Anomaly';

const FILTERS: FleetFilter[] = ['All', 'Available', 'Busy', 'Delayed', 'GPS Anomaly'];

export const AmbulanceFleetPage: React.FC = () => {
  const { ambulances, hospitals, toggleGpsAnomalySimulation, restoreDelayedAmbulance } = useAveriq();
  const [filter, setFilter] = useState<FleetFilter>('All');
  const [selectedUnitId, setSelectedUnitId] = useState<string>(
    ambulances[2]?.id ?? ambulances[0].id
  );

  const filtered = useMemo(() => {
    if (filter === 'All') return ambulances;
    if (filter === 'GPS Anomaly') return ambulances.filter((a) => a.gpsScore < 70);
    return ambulances.filter((a) => a.status === filter);
  }, [ambulances, filter]);

  const selectedUnit = useMemo(
    () => ambulances.find((a) => a.id === selectedUnitId) || ambulances[0],
    [ambulances, selectedUnitId]
  );

  const readyCount = ambulances.filter((a) => a.status === 'Available' && a.gpsScore >= 70).length;
  const flaggedCount = ambulances.filter((a) => a.gpsScore < 70).length;

  return (
    <div className="space-y-5">
      <PageIntro
        eyebrow="Fleet operations"
        title="Ambulance Fleet & GPS Telemetry"
        description={`Live readiness, clinical equipment tiers and continuous GPS trust auditing across ${ambulances.length} regional units.`}
        icon={AmbulanceIcon}
        actions={
          <>
            <Pill tone="ok" dot>
              {readyCount} verified ready
            </Pill>
            <Pill tone={flaggedCount > 0 ? 'danger' : 'neutral'} dot>
              {flaggedCount} GPS flagged
            </Pill>
          </>
        }
      />

      <div className="flex flex-wrap gap-1.5">
        {FILTERS.map((f) => (
          <button
            key={f}
            type="button"
            onClick={() => setFilter(f)}
            aria-pressed={filter === f}
            className={`h-8 rounded-[10px] border px-3 text-xs font-medium transition-colors ${
              filter === f
                ? 'border-accent/40 bg-accent/10 text-accent'
                : 'border-line bg-elevated text-muted hover:text-ink'
            }`}
          >
            {f}
          </button>
        ))}
      </div>

      {/* Fleet table */}
      <Panel className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[900px] text-left text-xs">
            <thead>
              <tr className="border-b border-line bg-rail text-[10.5px] uppercase tracking-[0.08em] text-faint">
                <th className="px-5 py-3 font-medium">Unit</th>
                <th className="px-4 py-3 font-medium">Location &amp; zone</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 font-medium">GPS reliability</th>
                <th className="px-4 py-3 font-medium">Ping</th>
                <th className="px-4 py-3 font-medium">Assignment</th>
                <th className="px-5 py-3 text-right font-medium">Telemetry controls</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {filtered.map((unit) => {
                const isSelected = selectedUnit?.id === unit.id;
                const destHosp = hospitals.find((h) => h.id === unit.destinationHospitalId);
                return (
                  <tr
                    key={unit.id}
                    onClick={() => setSelectedUnitId(unit.id)}
                    className={`cursor-pointer transition-colors ${
                      isSelected
                        ? 'bg-accent/5'
                        : unit.gpsScore < 70
                        ? 'bg-danger/5 hover:bg-danger/10'
                        : 'hover:bg-elevated/40'
                    }`}
                  >
                    <td className="whitespace-nowrap px-5 py-3.5">
                      <div className="flex items-center gap-2.5">
                        <span
                          className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-[10px] border ${
                            unit.gpsScore < 70
                              ? 'border-danger/25 bg-danger/10 text-danger'
                              : 'border-line bg-rail text-accent'
                          }`}
                        >
                          <AmbulanceIcon className="h-4 w-4" strokeWidth={1.8} />
                        </span>
                        <div>
                          <div className="font-mono-tech font-semibold text-ink">{unit.id}</div>
                          <div className="text-[11px] text-faint">{unit.unitTier}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="max-w-[230px] truncate font-medium text-ink" title={unit.locationName}>
                        {unit.locationName}
                      </div>
                      <div className="text-[11px] text-faint">
                        {unit.zone} · {unit.callsign}
                      </div>
                    </td>
                    <td className="px-4 py-3.5">
                      <AmbulanceStatusBadge status={unit.status} gpsStatus={unit.gpsStatus} />
                    </td>
                    <td className="px-4 py-3.5">
                      <GpsTrustMeter score={unit.gpsScore} gpsStatus={unit.gpsStatus} compact />
                      {unit.gpsStatus !== 'Verified' && (
                        <div className="mt-1 text-[11px] text-danger/90">{unit.gpsStatus}</div>
                      )}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3.5 font-mono-tech text-muted">
                      {unit.lastPingSeconds >= 60
                        ? `${Math.round(unit.lastPingSeconds / 60)}m ago`
                        : `${unit.lastPingSeconds}s ago`}
                    </td>
                    <td className="px-4 py-3.5">
                      {unit.assignedEmergencyId ? (
                        <>
                          <div className="whitespace-nowrap font-mono-tech text-[11px] font-semibold text-info">
                            {unit.assignedEmergencyId}
                          </div>
                          <div className="max-w-[120px] truncate text-[11px] text-faint">
                            → {destHosp?.shortName ?? 'Hospital'}
                          </div>
                        </>
                      ) : (
                        <span className="text-faint">Standby</span>
                      )}
                    </td>
                    <td className="px-5 py-3.5 text-right" onClick={(e) => e.stopPropagation()}>
                      <div className="inline-flex items-center gap-1.5">
                        {unit.status === 'Delayed' && (
                          <button
                            type="button"
                            onClick={() => restoreDelayedAmbulance(unit.id)}
                            className="inline-flex h-8 items-center gap-1.5 rounded-[10px] border border-ok/40 bg-ok/10 px-2.5 text-[11px] font-medium text-ok transition-colors hover:bg-ok/20"
                          >
                            <RotateCcw className="h-3.5 w-3.5" strokeWidth={1.8} />
                            Restore
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => toggleGpsAnomalySimulation(unit.id)}
                          className={`inline-flex h-8 items-center gap-1.5 rounded-[10px] border px-2.5 text-[11px] font-medium transition-colors ${
                            unit.gpsScore < 70
                              ? 'border-ok/40 bg-ok/10 text-ok hover:bg-ok/20'
                              : 'border-danger/35 bg-danger/10 text-danger hover:bg-danger/20'
                          }`}
                        >
                          <Wrench className="h-3.5 w-3.5" strokeWidth={1.8} />
                          {unit.gpsScore < 70 ? 'Verify GPS' : 'Test drift'}
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={7} className="px-5 py-10 text-center text-muted">
                    No units match this filter.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </Panel>

      {/* Unit telemetry & equipment inspector */}
      {selectedUnit && (
        <Panel className="p-5">
          <div className="flex flex-wrap items-start justify-between gap-3 border-b border-line pb-4">
            <div className="flex items-center gap-3">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] border border-accent/25 bg-accent/10 text-accent">
                <Activity className="h-[18px] w-[18px]" strokeWidth={1.8} />
              </span>
              <div>
                <div className="font-mono-tech text-sm font-semibold text-ink">
                  {selectedUnit.id} telemetry diagnostic
                </div>
                <div className="mt-0.5 text-xs text-muted">
                  {selectedUnit.callsign} · {selectedUnit.unitTier}
                </div>
              </div>
            </div>
            <AmbulanceStatusBadge status={selectedUnit.status} gpsStatus={selectedUnit.gpsStatus} />
          </div>

          {(selectedUnit.gpsAnomalyNote || selectedUnit.delayReason) && (
            <div className="mt-4 grid gap-3 md:grid-cols-2">
              {selectedUnit.gpsAnomalyNote && (
                <div className="flex items-start gap-2 rounded-[10px] border border-danger/30 bg-danger/10 p-3 text-xs text-danger">
                  <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" strokeWidth={1.8} />
                  <span>{selectedUnit.gpsAnomalyNote}</span>
                </div>
              )}
              {selectedUnit.delayReason && (
                <div className="flex items-start gap-2 rounded-[10px] border border-warn/30 bg-warn/10 p-3 text-xs text-warn">
                  <Activity className="mt-0.5 h-4 w-4 shrink-0" strokeWidth={1.8} />
                  <span>Delay report: {selectedUnit.delayReason}</span>
                </div>
              )}
            </div>
          )}

          <div className="mt-4 grid gap-5 lg:grid-cols-3">
            <div className="space-y-4">
              <div className="rounded-[10px] border border-line bg-rail p-4">
                <div className="flex items-baseline justify-between gap-2">
                  <span className="text-[10.5px] font-semibold uppercase tracking-[0.12em] text-faint">
                    GPS trust score
                  </span>
                  <span
                    className={`font-mono-tech text-2xl font-semibold ${
                      selectedUnit.gpsScore >= 85
                        ? 'text-ok'
                        : selectedUnit.gpsScore >= 70
                        ? 'text-accent'
                        : selectedUnit.gpsScore >= 45
                        ? 'text-warn'
                        : 'text-danger'
                    }`}
                  >
                    {selectedUnit.gpsScore}%
                  </span>
                </div>
                <Meter
                  value={selectedUnit.gpsScore}
                  tone={
                    selectedUnit.gpsScore >= 85
                      ? 'ok'
                      : selectedUnit.gpsScore >= 70
                      ? 'accent'
                      : selectedUnit.gpsScore >= 45
                      ? 'warn'
                      : 'danger'
                  }
                  className="mt-3"
                />
                <div className="mt-2 flex items-center justify-between text-[11px] text-faint">
                  <span>Quarantine threshold: 70%</span>
                  <span>Last update: {selectedUnit.lastPingSeconds}s ago</span>
                </div>
              </div>

              <div>
                <div className="text-[10.5px] font-semibold uppercase tracking-[0.12em] text-faint">
                  Crew &amp; readiness
                </div>
                <p className="mt-1.5 text-xs text-ink">{selectedUnit.crew}</p>
              </div>
            </div>

            <div>
              <div className="text-[10.5px] font-semibold uppercase tracking-[0.12em] text-faint">
                Onboard medical equipment
              </div>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {selectedUnit.equipment.map((eq) => (
                  <span
                    key={eq}
                    className="rounded-md border border-line bg-elevated px-2 py-1 text-[11px] text-muted"
                  >
                    {eq}
                  </span>
                ))}
              </div>
              <div className="mt-4 text-[10.5px] font-semibold uppercase tracking-[0.12em] text-faint">
                Current posting
              </div>
              <p className="mt-1.5 text-xs leading-relaxed text-muted">
                {selectedUnit.locationName} · {selectedUnit.zone}
              </p>
            </div>

            <div>
              <div className="flex items-center gap-1.5 text-[10.5px] font-semibold uppercase tracking-[0.12em] text-faint">
                <Radio className="h-3.5 w-3.5 text-accent" strokeWidth={1.8} />
                Recent GPS ping history
              </div>
              <div className="mt-2 space-y-2">
                {selectedUnit.telemetryHistory.map((sample, i) => (
                  <div
                    key={i}
                    className="rounded-[10px] border border-line bg-rail p-2.5 text-xs"
                  >
                    <div className="flex items-center justify-between gap-2 font-mono-tech">
                      <span className="text-faint">{sample.time}</span>
                      <span className={sample.score >= 70 ? 'text-ok' : 'text-danger'}>
                        Score {sample.score}% · Drift {sample.driftKm} km
                      </span>
                    </div>
                    <p className="mt-1 text-[11px] leading-relaxed text-muted">{sample.note}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </Panel>
      )}
    </div>
  );
};
