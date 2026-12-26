import React, { useMemo } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  CircleCheck,
  Clock,
  Info,
  MapPinned,
  Satellite,
  ShieldCheck,
  Wifi,
  WifiOff,
} from 'lucide-react';
import { Button, Panel, Pill } from '../ui';
import { Tooltip } from '../system';
import { useAveriq } from '../../context/AveriqContext';
import { calcDistanceKm } from '../../engine/averiqEngine';
import { Ambulance } from '../../types/averiq';

const GAUGE_STROKE: Record<'ok' | 'accent' | 'warn' | 'danger', string> = {
  ok: '#16A34A',
  accent: '#0D9488',
  warn: '#D97706',
  danger: '#DC2626',
};

function toneFor(score: number): 'ok' | 'accent' | 'warn' | 'danger' {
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

export const GpsTrustModule: React.FC = () => {
  const { ambulances, setActiveSection } = useAveriq();

  const avgTrust = Math.round(
    ambulances.reduce((sum, a) => sum + a.gpsScore, 0) / Math.max(1, ambulances.length)
  );
  const flagged = useMemo(
    () => ambulances.filter((a) => a.gpsScore < 70).sort((a, b) => a.gpsScore - b.gpsScore),
    [ambulances]
  );
  const ordered = useMemo(() => [...ambulances].sort((a, b) => a.gpsScore - b.gpsScore), [ambulances]);
  const verifiedCount = ambulances.filter((a) => a.gpsStatus === 'Verified').length;
  const driftCount = ambulances.filter((a) => a.gpsStatus === 'Coordinate Drift').length;
  const staleCount = ambulances.filter((a) => a.gpsStatus === 'Stale Telemetry').length;
  const freshestPing = Math.min(...ambulances.map((a) => a.lastPingSeconds));

  const tone = toneFor(avgTrust);
  const radius = 42;
  const circumference = 2 * Math.PI * radius;
  const dash = (avgTrust / 100) * circumference;

  return (
    <Panel>
      {/* Signature header band */}
      <div className="rounded-t-[11px] border-b border-accent-line bg-accent-soft/60 px-5 py-4">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-[10px] border border-accent-line bg-surface text-accent shadow-xs">
              <Satellite className="h-[18px] w-[18px]" strokeWidth={1.8} />
            </span>
            <div>
              <h3 className="text-[15px] font-semibold leading-6 text-ink">GPS Trust Score</h3>
              <p className="text-[11.5px] text-accent-ink">Verified before dispatch</p>
            </div>
          </div>
          <Tooltip
            align="end"
            label="Trust score combines ping freshness, GNSS fix quality and agreement between reported and verified positions. Units below 70% trust, or not Verified, are quarantined from Agent 02 scoring. Telemetry here is simulated demonstration data."
          >
            <button
              type="button"
              aria-label="How is the GPS trust score calculated?"
              className="flex h-7 w-7 items-center justify-center rounded-lg text-accent-ink transition-colors hover:bg-surface/70"
            >
              <Info className="h-4 w-4" strokeWidth={1.8} />
            </button>
          </Tooltip>
        </div>
      </div>

      <div className="p-5">
        <div className="flex items-center gap-5">
          <div className="relative h-[116px] w-[116px] shrink-0">
            <svg viewBox="0 0 120 120" className="h-full w-full -rotate-90" role="img" aria-label={`Network GPS trust score ${avgTrust}%`}>
              <circle cx="60" cy="60" r={radius} fill="none" className="stroke-line" strokeWidth="10" />
              <circle
                cx="60"
                cy="60"
                r={radius}
                fill="none"
                stroke={GAUGE_STROKE[tone]}
                strokeWidth="10"
                strokeLinecap="round"
                strokeDasharray={`${dash} ${circumference}`}
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-[30px] font-bold leading-none tracking-tight text-ink tabular-nums">
                {avgTrust}
                <span className="text-base font-semibold text-muted">%</span>
              </span>
              <span className="mt-1 text-[10px] font-semibold uppercase tracking-[0.1em] text-faint">
                Network trust
              </span>
            </div>
          </div>

          <div className="min-w-0 flex-1 space-y-2.5">
            <div className="flex items-center justify-between gap-2 text-xs">
              <span className="inline-flex items-center gap-1.5 text-muted">
                <Clock className="h-3.5 w-3.5 text-faint" strokeWidth={1.8} />
                Last GPS update
              </span>
              <span className="font-mono text-[11.5px] font-medium text-ink">{formatPing(freshestPing)}</span>
            </div>
            <div className="flex items-center justify-between gap-2 text-xs">
              <span className="inline-flex items-center gap-1.5 text-muted">
                {flagged.length > 0 ? (
                  <WifiOff className="h-3.5 w-3.5 text-danger" strokeWidth={1.8} />
                ) : (
                  <Wifi className="h-3.5 w-3.5 text-ok" strokeWidth={1.8} />
                )}
                Signal status
              </span>
              <span className="font-mono text-[11.5px] font-medium text-ink">
                {verifiedCount}/{ambulances.length} verified
              </span>
            </div>
            <div className="flex items-center justify-between gap-2 text-xs">
              <span className="inline-flex items-center gap-1.5 text-muted">
                <AlertTriangle
                  className={`h-3.5 w-3.5 ${flagged.length > 0 ? 'text-danger' : 'text-faint'}`}
                  strokeWidth={1.8}
                />
                Anomaly alerts
              </span>
              <span
                className={`font-mono text-[11.5px] font-medium ${
                  flagged.length > 0 ? 'text-danger-ink' : 'text-ink'
                }`}
              >
                {flagged.length > 0 ? `${flagged.length} quarantined` : 'None'}
              </span>
            </div>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-2">
          {flagged.length === 0 ? (
            <Pill tone="ok" dot>
              <ShieldCheck className="h-3.5 w-3.5" strokeWidth={1.8} />
              All feeds verified
            </Pill>
          ) : (
            <Pill tone="danger" dot>
              <ShieldCheck className="h-3.5 w-3.5" strokeWidth={1.8} />
              {flagged.length} feed{flagged.length > 1 ? 's' : ''} quarantined
            </Pill>
          )}
          <span className="font-mono text-[10.5px] text-faint">
            {driftCount} drift · {staleCount} stale
          </span>
        </div>

        <div className="mt-4 border-t border-line pt-3">
          <div className="flex items-center justify-between text-[11px]">
            <span className="font-semibold uppercase tracking-[0.1em] text-faint">
              Ambulance reliability
            </span>
            <span className="text-faint">Hover for evidence</span>
          </div>
          <ul className="mt-1 space-y-0.5">
            {ordered.slice(0, 5).map((a) => {
              const aTone = toneFor(a.gpsScore);
              const drift = driftKm(a);
              const verified = a.gpsStatus === 'Verified';
              return (
                <li key={a.id}>
                  <Tooltip
                    align="end"
                    className="w-full"
                    label={
                      <>
                        <span className="block font-semibold">{a.id} · trust {a.gpsScore}%</span>
                        <span className="mt-0.5 block font-normal">
                          Ping {formatPing(a.lastPingSeconds)} ·{' '}
                          {drift > 0
                            ? `${drift} km drift between reported and verified position`
                            : 'reported ping and verified position agree'}{' '}
                          · {a.gpsStatus}
                          {a.gpsScore < 70 ? ' — quarantined from allocation' : ' — eligible for allocation'}
                        </span>
                      </>
                    }
                  >
                    <div className="flex w-full items-center gap-2 rounded-md px-1 py-1.5 transition-colors hover:bg-hover">
                      <span className="w-[74px] shrink-0 font-mono text-[11px] font-medium text-ink">
                        {a.id.replace('AMB-108-', 'AMB-')}
                      </span>
                      <span className="h-1.5 flex-1 overflow-hidden rounded-full bg-line">
                        <span
                          className="block h-full rounded-full"
                          style={{ width: `${a.gpsScore}%`, backgroundColor: GAUGE_STROKE[aTone] }}
                        />
                      </span>
                      <span className="w-9 shrink-0 text-right font-mono text-[11px] font-semibold text-ink">
                        {a.gpsScore}%
                      </span>
                      {verified ? (
                        <CircleCheck className="h-3.5 w-3.5 shrink-0 text-ok" strokeWidth={1.8} aria-label="Verified" />
                      ) : (
                        <AlertTriangle className="h-3.5 w-3.5 shrink-0 text-danger" strokeWidth={1.8} aria-label={a.gpsStatus} />
                      )}
                    </div>
                  </Tooltip>
                </li>
              );
            })}
          </ul>
        </div>

        {flagged.length > 0 && (
          <div className="mt-3 rounded-[10px] border border-danger/20 bg-danger-soft p-3">
            <div className="flex items-center gap-1.5 text-[11px] font-semibold text-danger-ink">
              <AlertTriangle className="h-3.5 w-3.5" strokeWidth={1.8} />
              Location anomaly alert
            </div>
            {flagged.slice(0, 2).map((a) => (
              <p key={a.id} className="mt-1.5 text-[11.5px] leading-relaxed text-danger-ink/90">
                <span className="font-mono font-semibold">{a.id}</span> · {a.gpsStatus}
                {a.gpsAnomalyNote ? ` — ${a.gpsAnomalyNote}` : ''}
              </p>
            ))}
          </div>
        )}

        <Button
          variant="secondary"
          size="sm"
          icon={MapPinned}
          className="mt-4 w-full"
          onClick={() => setActiveSection('gps-trust')}
        >
          Open GPS tracking
          <ArrowRight className="h-3.5 w-3.5" />
        </Button>
      </div>
    </Panel>
  );
};
