import React, { useMemo } from 'react';
import { ArrowRight, HeartPulse } from 'lucide-react';
import { Button, Meter, Panel, PanelHeader, Pill, Tone } from '../ui';
import { useAveriq } from '../../context/AveriqContext';

export const HospitalAvailabilityModule: React.FC = () => {
  const { hospitals, setActiveSection } = useAveriq();

  const hospitalsAvailable = hospitals.filter((h) => h.availableBeds > 0).length;
  const totalIcuFree = hospitals.reduce((sum, h) => sum + h.availableIcuBeds, 0);
  const ordered = useMemo(
    () => [...hospitals].sort((a, b) => b.availableBeds - a.availableBeds),
    [hospitals]
  );

  return (
    <Panel>
      <PanelHeader
        title="Hospital Availability"
        icon={HeartPulse}
        action={
          <Pill tone={hospitalsAvailable === hospitals.length ? 'ok' : 'warn'}>
            {hospitalsAvailable}/{hospitals.length} open
          </Pill>
        }
      />
      <div className="divide-y divide-line">
        {ordered.slice(0, 4).map((h) => {
          const pct = Math.round((h.availableBeds / Math.max(1, h.totalBeds)) * 100);
          const tone: Tone = pct >= 30 ? 'ok' : pct >= 15 ? 'warn' : 'danger';
          return (
            <div key={h.id} className="px-5 py-3">
              <div className="flex items-center justify-between gap-2">
                <span className="truncate text-[13px] font-medium text-ink" title={h.name}>
                  {h.shortName}
                </span>
                <span className="shrink-0 font-mono text-[11px] text-muted">
                  {h.availableBeds}/{h.totalBeds} beds
                </span>
              </div>
              <Meter value={pct} tone={tone} className="mt-2" />
              <div className="mt-1.5 flex items-center justify-between gap-2 text-[11px] text-muted">
                <span>{h.availableIcuBeds} ICU free</span>
                <span className="truncate text-faint">{h.district}</span>
              </div>
            </div>
          );
        })}
      </div>
      <div className="flex items-center justify-between gap-2 border-t border-line px-5 py-2.5">
        <span className="font-mono text-[10.5px] text-faint">{totalIcuFree} ICU beds open</span>
        <Button
          variant="ghost"
          size="sm"
          icon={ArrowRight}
          onClick={() => setActiveSection('hospital-network')}
        >
          Network
        </Button>
      </div>
    </Panel>
  );
};
