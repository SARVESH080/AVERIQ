import React, { useMemo } from 'react';
import { Ambulance, ArrowRight } from 'lucide-react';
import { AmbulanceStatusBadge } from '../Badges';
import { Button, Panel, PanelHeader } from '../ui';
import { useAveriq } from '../../context/AveriqContext';

const STATUS_ORDER = { Delayed: 0, Busy: 1, Available: 2 } as const;

export const FleetStatusModule: React.FC = () => {
  const { ambulances, setActiveSection } = useAveriq();

  const fleetOrdered = useMemo(
    () => [...ambulances].sort((a, b) => STATUS_ORDER[a.status] - STATUS_ORDER[b.status]),
    [ambulances]
  );

  const available = ambulances.filter((a) => a.status === 'Available');
  const availableVerified = available.filter((a) => a.gpsScore >= 70);
  const assigned = ambulances.filter((a) => a.status === 'Busy');
  const delayed = ambulances.filter((a) => a.status === 'Delayed');
  const total = Math.max(1, ambulances.length);
  const readyPct = Math.round((availableVerified.length / total) * 100);

  return (
    <Panel>
      <PanelHeader
        title="Ambulance Fleet Status"
        icon={Ambulance}
        action={
          <Button
            variant="ghost"
            size="sm"
            icon={ArrowRight}
            onClick={() => setActiveSection('ambulance-fleet')}
          >
            Fleet
          </Button>
        }
      />
      <div className="p-5">
        <div className="flex items-center justify-between gap-2 text-xs">
          <span className="text-muted">Fleet readiness</span>
          <span className="font-mono text-[12px] font-semibold text-ink">
            {availableVerified.length}/{ambulances.length} ready
          </span>
        </div>
        <div
          className="mt-2 flex h-2 w-full overflow-hidden rounded-full bg-line"
          role="img"
          aria-label={`${available.length} available, ${assigned.length} assigned, ${delayed.length} delayed`}
        >
          <div className="bg-ok" style={{ width: `${(available.length / total) * 100}%` }} />
          <div className="bg-info" style={{ width: `${(assigned.length / total) * 100}%` }} />
          <div className="bg-warn" style={{ width: `${(delayed.length / total) * 100}%` }} />
        </div>
        <div className="mt-2.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] text-muted">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-1.5 w-1.5 rounded-full bg-ok" />
            Available {available.length}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-1.5 w-1.5 rounded-full bg-info" />
            Assigned {assigned.length}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-1.5 w-1.5 rounded-full bg-warn" />
            Delayed {delayed.length}
          </span>
        </div>

        <div className="mt-4 divide-y divide-line border-t border-line">
          {fleetOrdered.slice(0, 5).map((a) => (
            <div key={a.id} className="flex items-center justify-between gap-2 py-2.5">
              <div className="min-w-0">
                <div className="font-mono text-[12px] font-semibold text-ink">{a.id}</div>
                <div className="truncate text-[11px] text-muted">
                  {a.unitTier} · {a.zone}
                </div>
              </div>
              <div className="flex shrink-0 flex-col items-end gap-1">
                <AmbulanceStatusBadge status={a.status} gpsStatus={a.gpsStatus} />
                <span className="font-mono text-[10.5px] text-faint">GPS trust {a.gpsScore}%</span>
              </div>
            </div>
          ))}
        </div>

        <p className="mt-3 rounded-[10px] bg-rail px-3 py-2 text-[11px] leading-relaxed text-muted">
          {readyPct}% of the fleet is verified and dispatch-ready. Units with GPS trust below 70% are
          excluded from allocation.
        </p>
      </div>
    </Panel>
  );
};
