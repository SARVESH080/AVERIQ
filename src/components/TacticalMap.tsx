import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Ambulance as AmbulanceIcon,
  Building2,
  MapPin,
  Navigation,
  X,
} from 'lucide-react';
import { useAveriq } from '../context/AveriqContext';

type SelectedEntity =
  | { kind: 'ambulance'; id: string }
  | { kind: 'hospital'; id: string }
  | { kind: 'emergency'; id: string }
  | null;

interface TacticalMapProps {
  compact?: boolean;
  focusEmergencyId?: string | null;
}

const MAP = {
  land: '#F8FAFC',
  grid: 'rgba(100, 116, 139, 0.08)',
  gridMajor: 'rgba(100, 116, 139, 0.14)',
  seaStart: '#E0F2FE',
  seaEnd: '#DBEAFE',
  seaLabel: 'rgba(37, 99, 235, 0.38)',
  river: 'rgba(59, 130, 246, 0.22)',
  road: 'rgba(100, 116, 139, 0.24)',
  roadMajor: 'rgba(13, 148, 136, 0.32)',
  district: 'rgba(100, 116, 139, 0.62)',
  accent: '#0D9488',
  accentStrong: '#0F766E',
  info: '#2563EB',
  ok: '#16A34A',
  warn: '#D97706',
  danger: '#DC2626',
  ink: '#111827',
  muted: '#64748B',
  dangerInk: '#B91C1C',
};

export const TacticalMap: React.FC<TacticalMapProps> = ({
  compact = false,
  focusEmergencyId,
}) => {
  const { ambulances, hospitals, cases, setActiveSection, setSelectedCaseId } = useAveriq();
  const [showRoutes, setShowRoutes] = useState(true);
  const [showGpsDrift, setShowGpsDrift] = useState(true);
  const [selected, setSelected] = useState<SelectedEntity>(null);

  const visibleCases = useMemo(
    () =>
      cases.filter(
        (c) =>
          c.lifecycleStatus === 'Active Dispatch' ||
          c.lifecycleStatus === 'Awaiting Approval' ||
          c.lifecycleStatus === 'Reassignment Pending'
      ),
    [cases]
  );

  const flaggedUnits = useMemo(() => ambulances.filter((a) => a.gpsScore < 70), [ambulances]);

  const selectedDetails = useMemo(() => {
    if (!selected) return null;
    if (selected.kind === 'ambulance') {
      const a = ambulances.find((u) => u.id === selected.id);
      if (!a) return null;
      return {
        title: `${a.id} · ${a.unitTier}`,
        subtitle: `${a.locationName} (${a.callsign})`,
        meta:
          a.gpsScore < 70
            ? `GPS anomaly: ${a.gpsStatus} (${a.gpsScore}% trust) — quarantined from auto-dispatch`
            : `Status: ${a.status} · GPS trust: ${a.gpsScore}% (${a.lastPingSeconds}s ping)`,
        tone: a.gpsScore < 70 ? 'critical' : 'accent',
      };
    }
    if (selected.kind === 'hospital') {
      const h = hospitals.find((u) => u.id === selected.id);
      if (!h) return null;
      return {
        title: h.name,
        subtitle: `${h.district} · ${h.capabilityTier}`,
        meta: `${h.availableIcuBeds} ICU beds free · ${h.availableBeds} emergency beds ready · ${h.specialisedFacilities
          .slice(0, 3)
          .join(', ')}`,
        tone: 'accent',
      };
    }
    const c = cases.find((u) => u.id === selected.id);
    if (!c) return null;
    return {
      title: `${c.id} · ${c.emergencyType} (${c.priority})`,
      subtitle: c.location,
      meta: c.assignedAmbulanceId
        ? `Assigned: ${c.assignedAmbulanceId} → ${
            hospitals.find((h) => h.id === c.assignedHospitalId)?.shortName ?? 'Hospital'
          }`
        : `Recommended: ${c.allocation.recommendedAmbulanceId} (${c.allocation.estimatedArrivalMinutes}m ETA) · ${c.lifecycleStatus}`,
      tone: c.priority === 'Critical' ? 'critical' : 'accent',
      caseId: c.id,
    };
  }, [ambulances, cases, hospitals, selected]);

  return (
    <div className="relative overflow-hidden rounded-[12px] border border-line bg-surface shadow-card">
      {/* Map header + controls */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line bg-surface px-5 py-3.5">
        <div className="flex items-center gap-3">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] bg-accent-soft text-accent-ink">
            <MapPin className="h-[18px] w-[18px]" strokeWidth={1.8} />
          </span>
          <div>
            <h3 className="text-[15px] font-semibold leading-6 text-ink">
              Live emergency map · Chennai Metro EMS (Simulated)
            </h3>
            <p className="mt-0.5 text-[13px] text-muted">
              Units, trauma hubs, dispatch corridors and GPS anomaly isolation
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs">
          <button
            type="button"
            onClick={() => setShowRoutes((v) => !v)}
            aria-pressed={showRoutes}
            className={`h-8 rounded-[10px] border px-3 font-medium transition-colors ${
              showRoutes
                ? 'border-accent-line bg-accent-soft text-accent-ink'
                : 'border-line bg-surface text-muted hover:bg-hover hover:text-ink'
            }`}
          >
            Dispatch corridors
          </button>
          <button
            type="button"
            onClick={() => setShowGpsDrift((v) => !v)}
            aria-pressed={showGpsDrift}
            className={`h-8 rounded-[10px] border px-3 font-medium transition-colors ${
              showGpsDrift
                ? 'border-danger/25 bg-danger-soft text-danger-ink'
                : 'border-line bg-surface text-muted hover:bg-hover hover:text-ink'
            }`}
          >
            GPS drift vectors
          </button>
        </div>
      </div>

      {/* SVG map canvas */}
      <div className={`relative w-full ${compact ? 'h-[320px]' : 'h-[400px] lg:h-[440px]'}`}>
        <svg
          viewBox="0 0 1000 620"
          className="h-full w-full select-none"
          preserveAspectRatio="xMidYMid slice"
          role="img"
          aria-label="AVERIQ simulated dispatch tactical city map showing ambulances, hospitals, emergencies, and GPS drift alerts"
        >
          <defs>
            <pattern id="gridMinor" width="40" height="40" patternUnits="userSpaceOnUse">
              <path d="M 40 0 L 0 0 0 40" fill="none" stroke={MAP.grid} strokeWidth="1" />
            </pattern>
            <pattern id="gridMajor" width="160" height="160" patternUnits="userSpaceOnUse">
              <rect width="160" height="160" fill="url(#gridMinor)" />
              <path d="M 160 0 L 0 0 0 160" fill="none" stroke={MAP.gridMajor} strokeWidth="1" />
            </pattern>
            <linearGradient id="coastSea" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor={MAP.seaStart} />
              <stop offset="100%" stopColor={MAP.seaEnd} />
            </linearGradient>
          </defs>

          {/* Land, grid and coastline */}
          <rect width="1000" height="620" fill={MAP.land} />
          <rect width="1000" height="620" fill="url(#gridMajor)" />

          <path
            d="M 760 0 C 745 120, 748 220, 725 320 C 705 410, 735 510, 755 620 L 1000 620 L 1000 0 Z"
            fill="url(#coastSea)"
            stroke="rgba(37, 99, 235, 0.16)"
            strokeWidth="1.5"
          />
          <text x="830" y="305" fill={MAP.seaLabel} fontSize="13" letterSpacing="4" fontWeight="600">
            BAY OF BENGAL
          </text>

          {/* Cooum & Adyar river channels */}
          <path
            d="M 0 215 Q 240 240 440 205 T 732 215"
            fill="none"
            stroke={MAP.river}
            strokeWidth="8"
            strokeLinecap="round"
          />
          <path
            d="M 0 465 Q 250 435 470 455 T 720 435"
            fill="none"
            stroke={MAP.river}
            strokeWidth="9"
            strokeLinecap="round"
          />

          {/* Arterial roads */}
          <g stroke={MAP.road} strokeWidth="2" fill="none">
            <path d="M 190 95 L 185 270 L 235 425 L 480 515" />
            <path d="M 620 135 L 495 255 L 385 425 L 215 565" strokeWidth="2.5" stroke={MAP.roadMajor} />
            <path d="M 40 245 L 285 215 L 615 150" />
            <path d="M 605 445 L 675 560" stroke={MAP.roadMajor} />
            <path d="M 640 160 L 635 305 L 605 445" />
          </g>

          {/* District labels */}
          <g fill={MAP.district} fontSize="11" fontWeight="600" letterSpacing="1.2">
            <text x="200" y="132">ANNA NAGAR</text>
            <text x="122" y="246">KOYAMBEDU</text>
            <text x="545" y="116">PARK TOWN</text>
            <text x="415" y="294">T. NAGAR</text>
            <text x="582" y="280">MYLAPORE</text>
            <text x="108" y="382">PORUR</text>
            <text x="332" y="405">GUINDY</text>
            <text x="565" y="425">ADYAR</text>
            <text x="475" y="555">VELACHERY</text>
            <text x="635" y="548">OMR CORRIDOR</text>
            <text x="155" y="582">TAMBARAM</text>
          </g>

          {/* GPS drift vectors: reported ghost ping to verified position */}
          {showGpsDrift &&
            flaggedUnits.map((a) => (
              <g key={`drift-${a.id}`}>
                <line
                  x1={a.reportedCoords.x}
                  y1={a.reportedCoords.y}
                  x2={a.coords.x}
                  y2={a.coords.y}
                  stroke={MAP.danger}
                  strokeWidth="1.75"
                  strokeDasharray="5 4"
                  opacity="0.7"
                />
                <g
                  transform={`translate(${a.reportedCoords.x}, ${a.reportedCoords.y})`}
                  className="cursor-pointer"
                  onClick={() => setSelected({ kind: 'ambulance', id: a.id })}
                >
                  <circle
                    r="16"
                    fill="rgba(220, 38, 38, 0.08)"
                    stroke={MAP.danger}
                    strokeDasharray="3 3"
                    strokeWidth="1.2"
                  />
                  <text
                    x="0"
                    y="-20"
                    textAnchor="middle"
                    fill={MAP.dangerInk}
                    fontSize="9.5"
                    fontWeight="600"
                  >
                    DRIFT PING ({a.id.replace('AMB-108-', 'AMB-')})
                  </text>
                </g>
              </g>
            ))}

          {/* Dispatch corridors */}
          {showRoutes &&
            visibleCases.map((c) => {
              const ambId = c.assignedAmbulanceId || c.allocation.recommendedAmbulanceId;
              const hospId = c.assignedHospitalId || c.hospitalMatch.recommendedHospitalId;
              const amb = ambulances.find((a) => a.id === ambId);
              const hosp = hospitals.find((h) => h.id === hospId);
              const isConfirmed = c.lifecycleStatus === 'Active Dispatch';
              const strokeColor =
                c.lifecycleStatus === 'Reassignment Pending'
                  ? MAP.warn
                  : isConfirmed
                  ? MAP.info
                  : MAP.accent;

              return (
                <g key={`route-${c.id}`}>
                  {amb && (
                    <line
                      x1={amb.coords.x}
                      y1={amb.coords.y}
                      x2={c.coords.x}
                      y2={c.coords.y}
                      stroke={strokeColor}
                      strokeWidth={isConfirmed ? '2.4' : '1.8'}
                      strokeDasharray="6 6"
                      className="animate-route-dash"
                      opacity="0.9"
                    />
                  )}
                  {hosp && (
                    <line
                      x1={c.coords.x}
                      y1={c.coords.y}
                      x2={hosp.coords.x}
                      y2={hosp.coords.y}
                      stroke={MAP.ok}
                      strokeWidth="1.8"
                      strokeDasharray="4 6"
                      opacity="0.6"
                    />
                  )}
                </g>
              );
            })}

          {/* Hospital markers */}
          {hospitals.map((h) => {
            const isSel = selected?.kind === 'hospital' && selected.id === h.id;
            return (
              <g
                key={h.id}
                transform={`translate(${h.coords.x}, ${h.coords.y})`}
                className="cursor-pointer"
                onClick={() => setSelected({ kind: 'hospital', id: h.id })}
              >
                <rect
                  x="-11"
                  y="-11"
                  width="22"
                  height="22"
                  rx="6"
                  fill={isSel ? '#CCFBF1' : '#FFFFFF'}
                  stroke={isSel ? MAP.accentStrong : MAP.accent}
                  strokeWidth={isSel ? '2' : '1.5'}
                />
                <path
                  d="M -4 -1.5 H -1.5 V -4 H 1.5 V -1.5 H 4 V 1.5 H 1.5 V 4 H -1.5 V 1.5 H -4 Z"
                  fill={MAP.accent}
                />
                <text
                  x="0"
                  y="23"
                  textAnchor="middle"
                  fill={MAP.muted}
                  fontSize="9.5"
                  fontWeight="600"
                >
                  {h.shortName} ({h.availableIcuBeds} ICU)
                </text>
              </g>
            );
          })}

          {/* Emergency markers */}
          {visibleCases.map((c) => {
            const isFocus = focusEmergencyId === c.id;
            const isSel = selected?.kind === 'emergency' && selected.id === c.id;
            const color =
              c.priority === 'Critical'
                ? MAP.danger
                : c.priority === 'High'
                ? MAP.warn
                : MAP.accent;

            return (
              <g
                key={c.id}
                transform={`translate(${c.coords.x}, ${c.coords.y})`}
                className="cursor-pointer"
                onClick={() => setSelected({ kind: 'emergency', id: c.id })}
              >
                {(c.lifecycleStatus !== 'Active Dispatch' || isFocus) && (
                  <circle
                    r="20"
                    fill="none"
                    stroke={color}
                    strokeWidth="1.6"
                    className="animate-ping-slow"
                  />
                )}
                <polygon
                  points="0,-12 12,0 0,12 -12,0"
                  fill="#FFFFFF"
                  stroke={isSel ? MAP.accentStrong : color}
                  strokeWidth="2.2"
                />
                <circle r="4" fill={color} />
                <rect
                  x="-38"
                  y="-31"
                  width="76"
                  height="16"
                  rx="4"
                  fill="#FFFFFF"
                  stroke={color}
                  strokeOpacity="0.45"
                  strokeWidth="1"
                />
                <text
                  x="0"
                  y="-20"
                  textAnchor="middle"
                  fill={MAP.ink}
                  fontSize="8.5"
                  fontWeight="700"
                >
                  {c.id.replace('EMG-2026-', 'EMG-')}
                </text>
              </g>
            );
          })}

          {/* Ambulance markers at verified positions */}
          {ambulances.map((a) => {
            const isSel = selected?.kind === 'ambulance' && selected.id === a.id;
            const isAnomaly = a.gpsScore < 70;
            const color = isAnomaly
              ? MAP.danger
              : a.status === 'Delayed'
              ? MAP.warn
              : a.status === 'Busy'
              ? MAP.info
              : MAP.ok;

            return (
              <g
                key={a.id}
                transform={`translate(${a.coords.x}, ${a.coords.y})`}
                className="cursor-pointer"
                onClick={() => setSelected({ kind: 'ambulance', id: a.id })}
              >
                <circle
                  r={isSel ? 13 : 10}
                  fill="#FFFFFF"
                  stroke={isSel ? MAP.accentStrong : color}
                  strokeWidth={isSel ? 2.4 : 1.8}
                />
                <circle r="4" fill={color} />
                <text
                  x="0"
                  y="21"
                  textAnchor="middle"
                  fill={isAnomaly ? MAP.dangerInk : MAP.muted}
                  fontSize="9"
                  fontWeight="600"
                >
                  {a.id.replace('AMB-108-', 'AMB-')}
                </text>
              </g>
            );
          })}
        </svg>

        {/* Legend */}
        <div className="pointer-events-none absolute bottom-3 left-3 flex flex-wrap items-center gap-x-3 gap-y-1.5 rounded-[10px] border border-line bg-surface/95 px-3 py-2 text-[11px] text-muted shadow-card backdrop-blur-sm">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-ok" />
            Available (verified)
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-info" />
            Busy / en route
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-danger" />
            GPS anomaly / critical
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="inline-block h-2 w-2 rounded-[2px] border border-accent bg-surface" />
            Hospital hub
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="inline-block h-2 w-2 rotate-45 border border-accent bg-surface" />
            Emergency
          </span>
        </div>

        {/* Click inspector */}
        {selectedDetails && (
          <div className="animate-enter absolute right-3 top-3 z-10 w-72 rounded-[12px] border border-line bg-surface/95 p-3.5 shadow-pop backdrop-blur-md">
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-2">
                {selected?.kind === 'ambulance' && (
                  <AmbulanceIcon className="h-4 w-4 shrink-0 text-accent" strokeWidth={1.8} />
                )}
                {selected?.kind === 'hospital' && (
                  <Building2 className="h-4 w-4 shrink-0 text-info" strokeWidth={1.8} />
                )}
                {selected?.kind === 'emergency' && (
                  <Navigation className="h-4 w-4 shrink-0 text-warn" strokeWidth={1.8} />
                )}
                <p className="text-xs font-semibold text-ink">{selectedDetails.title}</p>
              </div>
              <button
                type="button"
                onClick={() => setSelected(null)}
                className="rounded p-0.5 text-muted transition-colors hover:bg-hover hover:text-ink"
                aria-label="Close map inspector"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
            <p className="mt-1.5 text-xs text-muted">{selectedDetails.subtitle}</p>
            <p
              className={`mt-1.5 text-[11px] leading-relaxed ${
                selectedDetails.tone === 'critical' ? 'text-danger-ink' : 'text-accent-ink'
              }`}
            >
              {selectedDetails.meta}
            </p>
            {selectedDetails.caseId && (
              <button
                type="button"
                onClick={() => {
                  setSelectedCaseId(selectedDetails.caseId!);
                  setActiveSection('emergency-management');
                }}
                className="mt-2.5 inline-flex items-center gap-1 rounded-md border border-accent-line bg-accent-soft px-2 py-1 text-[11px] font-medium text-accent-ink transition-colors hover:bg-accent/15"
              >
                Inspect in Emergency Monitoring →
              </button>
            )}
          </div>
        )}
      </div>

      {/* Anomaly ribbon */}
      {flaggedUnits.length > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-danger/20 bg-danger-soft px-4 py-2.5 text-xs text-danger-ink">
          <div className="flex items-center gap-2">
            <AlertTriangle className="h-3.5 w-3.5 shrink-0" strokeWidth={1.8} />
            <span>
              <strong>GPS anomaly guard active:</strong> ghost ping on{' '}
              <span className="font-mono-tech font-semibold">{flaggedUnits[0].id}</span>
              {flaggedUnits[0].gpsAnomalyNote
                ? ` — ${flaggedUnits[0].gpsAnomalyNote}`
                : ' is visually isolated from dispatch.'}
            </span>
          </div>
          <button
            type="button"
            onClick={() => setActiveSection('system-alerts')}
            className="font-medium underline decoration-danger/40 underline-offset-2 hover:text-danger"
          >
            View telemetry alerts
          </button>
        </div>
      )}
    </div>
  );
};
