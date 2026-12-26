import React from 'react';
import { Ambulance, Building2, CheckCircle2, HeartPulse } from 'lucide-react';
import { Meter, PageIntro, Panel, Pill, Tone } from '../components/ui';
import { useAveriq } from '../context/AveriqContext';

export const HospitalNetworkPage: React.FC = () => {
  const { hospitals, ambulances } = useAveriq();

  const totalBedsFree = hospitals.reduce((acc, h) => acc + h.availableBeds, 0);
  const totalIcuFree = hospitals.reduce((acc, h) => acc + h.availableIcuBeds, 0);

  return (
    <div className="space-y-5">
      <PageIntro
        eyebrow="Receiving network"
        title="Hospital Coordination Network"
        description="Live bed telemetry, ICU capacity and specialised trauma and cardiac capabilities evaluated by Agent 03."
        icon={Building2}
        actions={
          <>
            <Pill tone="accent">{totalBedsFree} emergency beds free</Pill>
            <Pill tone="ok">{totalIcuFree} ICU beds open</Pill>
          </>
        }
      />

      <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
        {hospitals.map((h) => {
          const bedPct = Math.round((h.availableBeds / Math.max(1, h.totalBeds)) * 100);
          const icuPct = Math.round((h.availableIcuBeds / Math.max(1, h.totalIcuBeds)) * 100);
          const bedTone: Tone = bedPct >= 30 ? 'ok' : bedPct >= 15 ? 'warn' : 'danger';
          const icuTone: Tone = h.availableIcuBeds <= 3 ? 'warn' : 'ok';
          const inboundUnits = ambulances.filter(
            (a) => a.destinationHospitalId === h.id && a.status === 'Busy'
          );

          return (
            <Panel key={h.id} className="flex flex-col p-5 transition-colors hover:border-line-strong">
              <div className="flex items-start gap-3">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] border border-info/25 bg-info/10 text-info">
                  <Building2 className="h-[18px] w-[18px]" strokeWidth={1.8} />
                </span>
                <div className="min-w-0">
                  <h3 className="text-sm font-semibold text-ink">{h.name}</h3>
                  <p className="mt-0.5 text-xs text-muted">{h.district}</p>
                </div>
              </div>

              <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                <Pill tone="accent">{h.capabilityTier}</Pill>
                <span className="font-mono-tech text-[11px] text-faint">
                  Channel {h.contactChannel}
                </span>
              </div>

              <div className="mt-4 space-y-3 rounded-[10px] border border-line bg-rail p-3.5">
                <div>
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-muted">Available emergency beds</span>
                    <span className="font-mono-tech font-semibold text-ink">
                      {h.availableBeds} / {h.totalBeds}
                    </span>
                  </div>
                  <Meter value={bedPct} tone={bedTone} className="mt-2" />
                </div>

                <div>
                  <div className="flex items-center justify-between text-xs">
                    <span className="flex items-center gap-1.5 text-muted">
                      <HeartPulse className="h-3.5 w-3.5 text-ok" strokeWidth={1.8} />
                      ICU availability
                    </span>
                    <span className="font-mono-tech font-semibold text-ink">
                      {h.availableIcuBeds} / {h.totalIcuBeds}
                    </span>
                  </div>
                  <Meter value={icuPct} tone={icuTone} className="mt-2" />
                </div>
              </div>

              <div className="mt-4">
                <div className="text-[10.5px] font-semibold uppercase tracking-[0.12em] text-faint">
                  Specialised facilities
                </div>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {h.specialisedFacilities.map((fac) => (
                    <span
                      key={fac}
                      className="inline-flex items-center gap-1 rounded-md border border-line bg-elevated px-2 py-0.5 text-[11px] text-muted"
                    >
                      <CheckCircle2 className="h-3 w-3 text-accent" strokeWidth={1.8} />
                      {fac}
                    </span>
                  ))}
                </div>
              </div>

              <div className="mt-4 flex-1 border-t border-line pt-3 text-xs">
                {inboundUnits.length > 0 ? (
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="flex items-center gap-1.5 text-[11px] text-muted">
                      <Ambulance className="h-3.5 w-3.5 text-info" strokeWidth={1.8} />
                      Inbound
                    </span>
                    {inboundUnits.map((u) => (
                      <Pill key={u.id} tone="info">
                        {u.id} · {u.assignedEmergencyId}
                      </Pill>
                    ))}
                  </div>
                ) : (
                  <span className="text-[11px] text-faint">
                    No inbound emergency units currently en route
                  </span>
                )}
              </div>
            </Panel>
          );
        })}
      </div>
    </div>
  );
};
