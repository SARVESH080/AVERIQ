import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  MapPin,
  Radio,
  Satellite,
  ShieldAlert,
  Wrench,
} from 'lucide-react';
import { AmbulanceStatusBadge, GpsTrustMeter } from '../components/Badges';
import {
  Button,
  Meter,
  PageIntro,
  Panel,
  PanelHeader,
  Pill,
  StatCard,
  Tone,
} from '../components/ui';
import { useAveriq } from '../context/AveriqContext';
import { calcDistanceKm } from '../engine/averiqEngine';
import { Ambulance } from '../types/averiq';

type TrustFilter = 'All' | 'Verified' | 'Anomaly';

function trustTone(score: number): Tone {
  if (score >= 85) return 'ok';
  if (score >= 70) return 'accent';
  if (score >= 45) return 'warn';
  return 'danger';
}

function formatPing(seconds: number): string {
  if (seconds < 60) return `${seconds}s ago`;
  const minutes = Math.floor(seconds / 60);
  const rem = seconds % 60;
  return rem > 0 ? `${minutes}m ${rem}s ago` : `${minutes}m ago`;
}

function driftKm(unit: Ambulance): number {
  if (unit.coords.x === unit.reportedCoords.x && unit.coords.y === unit.reportedCoords.y) return 0;
  return calcDistanceKm(unit.coords, unit.reportedCoords);
}

export const GpsTrustPage: React.FC = () => {
  const { ambulances, toggleGpsAnomalySimulation } = useAveriq();
  const [filter, setFilter] = useState<TrustFilter>('All');

  const sorted = useMemo(() => [...ambulances].sort((a, b) => a.gpsScore - b.gpsScore), [ambulances]);
  const flagged = sorted.filter((a) => a.gpsScore < 70);
  const verified = sorted.filter((a) => a.gpsStatus === 'Verified');
  const stale = sorted.filter((a) => a.gpsStatus === 'Stale Telemetry');
  const drifting = sorted.filter((a) => a.gpsStatus === 'Coordinate Drift');

  const [selectedUnitId, setSelectedUnitId] = useState<string>(
    flagged[0]?.id ?? sorted[0]?.id ?? ''
  );

  const selectedUnit = useMemo(
    () => ambulances.find((a) => a.id === selectedUnitId) ?? sorted[0],
    [ambulances, selectedUnitId, sorted]
  );

  const filtered = useMemo(() => {
    if (filter === 'Verified') return sorted.filter((a) => a.gpsScore >= 70);
    if (filter === 'Anomaly') return sorted.filter((a) => a.gpsScore < 70);
    return sorted;
  }, [filter, sorted]);

  const filters: TrustFilter[] = ['All', 'Verified', 'Anomaly'];

  return (
    <div className="space-y-6">
      <PageIntro
        eyebrow="Telemetry guard"
        title="GPS Trust & Signal Reliability"
        description="Every ambulance position is verified before it can influence a dispatch. Trust scores combine ping freshness, GNSS fix quality and agreement between reported and verified positions."
        icon={Satellite}
        actions={
          <Pill tone={flagged.length > 0 ? 'danger' : 'ok'} dot>
            {flagged.length > 0 ? `${flagged.length} feed${flagged.length > 1 ? 's' : ''} quarantined` : 'All feeds verified'}
          </Pill>
        }
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Verified feeds"
          value={verified.length}
          unit={`of ${ambulances.length}`}
          icon={CheckCircle2}
          tone="ok"
          hint="Fresh ping and accepted position"
        />
        <StatCard
          label="Stale telemetry"
          value={stale.length}
          icon={Clock}
          tone={stale.length > 0 ? 'warn' : 'neutral'}
          hint="Ping older than the freshness threshold"
        />
        <StatCard
          label="Coordinate drift"
          value={drifting.length}
          icon={ShieldAlert}
          tone={drifting.length > 0 ? 'danger' : 'ok'}
          hint="Reported position diverges from verified fix"
        />
        <StatCard
          label="Quarantined from dispatch"
          value={flagged.length}
          icon={Satellite}
          tone={flagged.length > 0 ? 'danger' : 'ok'}
          hint="Trust below 70% or not verified"
        />
      </div>

      {/* Trust states */}
      <Panel>
        <PanelHeader
          title="How to read a unit's trust state"
          description="A unit must be Verified and at or above 70% trust before Agent 02 will score it for an emergency."
          icon={Radio}
        />
        <div className="grid gap-px bg-line sm:grid-cols-2 xl:grid-cols-4">
          <div className="bg-surface p-4">
            <Pill tone="ok" dot>
              Verified
            </Pill>
            <p className="mt-2 text-xs leading-relaxed text-muted">
              Recent ping with an accepted position. Eligible for allocation when the unit is
              Available.
            </p>
          </div>
          <div className="bg-surface p-4">
            <Pill tone="warn" dot>
              Stale telemetry
            </Pill>
            <p className="mt-2 text-xs leading-relaxed text-muted">
              The last ping is delayed and the position buffer is old. The unit is quarantined until a
              fresh fix arrives.
            </p>
          </div>
          <div className="bg-surface p-4">
            <Pill tone="danger" dot>
              Coordinate drift
            </Pill>
            <p className="mt-2 text-xs leading-relaxed text-muted">
              Reported coordinates diverge from the verified position. The ghost ping is drawn on the
              tactical map and the unit is blocked.
            </p>
          </div>
          <div className="bg-surface p-4">
            <Pill tone="danger" dot>
              Suspicious coordinate change
            </Pill>
            <p className="mt-2 text-xs leading-relaxed text-muted">
              A sudden jump between consecutive reports triggers a manual verification requirement
              before dispatch.
            </p>
          </div>
        </div>
      </Panel>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        {/* Trust table */}
        <Panel className="overflow-hidden xl:col-span-8">
          <PanelHeader
            title="Fleet GPS trust table"
            description="Lowest-trust units are listed first. Select a unit to inspect its telemetry history."
            icon={Satellite}
            action={
              <div className="flex flex-wrap gap-1.5">
                {filters.map((f) => (
                  <button
                    key={f}
                    type="button"
                    onClick={() => setFilter(f)}
                    className={`rounded-md border px-2.5 py-1 text-[11px] font-semibold transition ${
                      filter === f
                        ? 'border-accent/50 bg-accent/15 text-accent'
                        : 'border-line bg-rail text-muted hover:text-ink'
                    }`}
                  >
                    {f}
                  </button>
                ))}
              </div>
            }
          />
          <div className="overflow-x-auto">
            <table className="w-full min-w-[600px] text-left text-xs">
              <thead>
                <tr className="border-b border-line bg-rail text-[10px] uppercase tracking-wider text-faint">
                  <th className="px-3 py-3 font-semibold">Unit</th>
                  <th className="px-3 py-3 font-semibold">Reported location</th>
                  <th className="px-3 py-3 font-semibold">Position comparison</th>
                  <th className="px-3 py-3 font-semibold">GPS trust &amp; state</th>
                  <th className="px-3 py-3 text-right font-semibold">Diagnostic</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {filtered.map((unit) => {
                  const isSelected = selectedUnit?.id === unit.id;
                  const drift = driftKm(unit);
                  const bad = unit.gpsScore < 70;
                  return (
                    <tr
                      key={unit.id}
                      onClick={() => setSelectedUnitId(unit.id)}
                      className={`cursor-pointer transition ${
                        isSelected
                          ? 'bg-accent/5'
                          : bad
                          ? 'bg-danger/5 hover:bg-danger/10'
                          : 'hover:bg-hover'
                      }`}
                    >
                      <td className="whitespace-nowrap px-3 py-3">
                        <div className="font-mono-tech font-semibold text-ink">{unit.id}</div>
                        <div className="text-[11px] text-muted">{unit.unitTier}</div>
                        <div className="mt-0.5 font-mono-tech text-[10px] text-faint">{unit.callsign}</div>
                      </td>
                      <td className="max-w-[170px] px-3 py-3">
                        <div className="truncate font-medium text-ink" title={unit.locationName}>
                          {unit.locationName}
                        </div>
                        <div className="text-[11px] text-faint">{unit.zone}</div>
                        <div className="mt-0.5 font-mono-tech text-[11px] text-muted">
                          Updated {formatPing(unit.lastPingSeconds)}
                        </div>
                      </td>
                      <td className="whitespace-nowrap px-3 py-3 font-mono-tech text-[11px] text-muted">
                        <div>
                          Reported ({unit.reportedCoords.x}, {unit.reportedCoords.y})
                        </div>
                        <div className={drift > 0 ? 'text-danger' : 'text-faint'}>
                          Verified ({unit.coords.x}, {unit.coords.y})
                        </div>
                        <div className={drift > 0 ? 'text-danger' : 'text-faint'}>
                          {drift > 0 ? `${drift} km drift` : 'Positions agree'}
                        </div>
                      </td>
                      <td className="px-3 py-3">
                        <GpsTrustMeter score={unit.gpsScore} gpsStatus={unit.gpsStatus} compact />
                        <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                          <Pill tone={trustTone(unit.gpsScore)} dot>
                            {unit.gpsStatus}
                          </Pill>
                          <AmbulanceStatusBadge status={unit.status} />
                        </div>
                      </td>
                      <td className="px-3 py-3 text-right" onClick={(e) => e.stopPropagation()}>
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedUnitId(unit.id);
                            toggleGpsAnomalySimulation(unit.id);
                          }}
                          className={`inline-flex items-center gap-1 whitespace-nowrap rounded-md border px-2 py-1 text-[11px] font-semibold transition ${
                            bad
                              ? 'border-ok/40 bg-ok/10 text-ok hover:bg-ok/20'
                              : 'border-danger/35 bg-danger/10 text-danger hover:bg-danger/20'
                          }`}
                        >
                          <Wrench className="h-3 w-3" />
                          {bad ? 'Restore fix' : 'Test drift'}
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Panel>

        {/* Unit telemetry inspector */}
        {selectedUnit && (
          <Panel className="xl:col-span-4">
            <PanelHeader
              title={
                <span className="font-mono-tech text-accent">{selectedUnit.id} telemetry</span>
              }
              description={`${selectedUnit.callsign} · ${selectedUnit.unitTier}`}
              icon={MapPin}
              action={<Pill tone={trustTone(selectedUnit.gpsScore)}>{selectedUnit.gpsStatus}</Pill>}
            />
            <div className="space-y-4 p-5">
              <div className="rounded-lg border border-line bg-rail p-4">
                <div className="flex items-baseline justify-between gap-2">
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-faint">
                    GPS trust score
                  </span>
                  <span
                    className={`font-mono-tech text-3xl font-bold ${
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
                <Meter value={selectedUnit.gpsScore} tone={trustTone(selectedUnit.gpsScore)} className="mt-2" />
                <div className="mt-2 flex items-center justify-between text-[11px] text-faint">
                  <span>Quarantine threshold: 70%</span>
                  <span>Last update: {formatPing(selectedUnit.lastPingSeconds)}</span>
                </div>
              </div>

              {selectedUnit.gpsAnomalyNote ? (
                <div className="flex items-start gap-2 rounded-lg border border-danger/35 bg-danger/10 p-3 text-xs leading-relaxed text-danger">
                  <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>{selectedUnit.gpsAnomalyNote}</span>
                </div>
              ) : (
                <div className="flex items-start gap-2 rounded-lg border border-ok/30 bg-ok/10 p-3 text-xs leading-relaxed text-ok">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>
                    Telemetry verified. This unit is eligible for Agent 02 scoring whenever it is
                    Available.
                  </span>
                </div>
              )}

              <div>
                <div className="text-[11px] font-semibold uppercase tracking-wider text-faint">
                  Position comparison
                </div>
                <div className="mt-2 grid grid-cols-2 gap-2 text-xs">
                  <div className="rounded-lg border border-line bg-rail p-2.5">
                    <div className="text-[11px] text-faint">Reported ping</div>
                    <div className="mt-0.5 font-mono-tech text-ink">
                      {selectedUnit.reportedCoords.x}, {selectedUnit.reportedCoords.y}
                    </div>
                  </div>
                  <div className="rounded-lg border border-line bg-rail p-2.5">
                    <div className="text-[11px] text-faint">Verified position</div>
                    <div className="mt-0.5 font-mono-tech text-ink">
                      {selectedUnit.coords.x}, {selectedUnit.coords.y}
                    </div>
                  </div>
                </div>
                <p className="mt-2 text-[11px] leading-relaxed text-faint">
                  {driftKm(selectedUnit) > 0
                    ? `Reported and verified positions differ by ${driftKm(selectedUnit)} km.`
                    : 'Reported ping and verified position agree.'}
                </p>
              </div>

              <div>
                <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-faint">
                  <Radio className="h-3.5 w-3.5 text-accent" />
                  Telemetry samples
                </div>
                <div className="mt-2 space-y-2">
                  {selectedUnit.telemetryHistory.map((sample, i) => (
                    <div key={`${sample.time}-${i}`} className="rounded-lg border border-line bg-rail p-2.5 text-xs">
                      <div className="flex items-center justify-between font-mono-tech text-[11px]">
                        <span className="text-muted">{sample.time}</span>
                        <span className={sample.score >= 70 ? 'text-ok' : 'text-danger'}>
                          Trust {sample.score}% · Drift {sample.driftKm} km
                        </span>
                      </div>
                      <p className="mt-1 leading-relaxed text-muted">{sample.note}</p>
                    </div>
                  ))}
                </div>
              </div>

              <Button
                variant={selectedUnit.gpsScore < 70 ? 'primary' : 'danger'}
                icon={Wrench}
                className="w-full"
                onClick={() => toggleGpsAnomalySimulation(selectedUnit.id)}
              >
                {selectedUnit.gpsScore < 70 ? 'Restore verified signal' : 'Inject simulated drift'}
              </Button>
            </div>
          </Panel>
        )}
      </div>

      <p className="rounded-[12px] border border-line bg-rail px-4 py-3 text-[11px] leading-relaxed text-faint">
        Simulation note: fleet telemetry and trust scores are demonstration inputs. The rules engine
        reads them live: units below 70% trust or not marked Verified are never scored by Agent 02,
        and verified trust contributes 28% of the allocation score.
      </p>
    </div>
  );
};
