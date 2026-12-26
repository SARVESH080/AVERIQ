import React from 'react';
import { UserCheck } from 'lucide-react';
import { useAveriq } from '../context/AveriqContext';
import { Pill, Tone } from './ui';

export function decisionTone(action: string): Tone {
  if (action === 'Approved' || action === 'Reassignment Approved') return 'ok';
  if (action === 'Overridden' || action === 'Reassignment Overridden') return 'warn';
  if (action === 'Rejected') return 'danger';
  return 'accent';
}

export const DecisionJournal: React.FC<{
  emergencyId?: string;
  limit?: number;
  showHeader?: boolean;
}> = ({ emergencyId, limit, showHeader = true }) => {
  const { dispatcherDecisions, hospitals } = useAveriq();

  const filtered = dispatcherDecisions.filter(
    (d) => !emergencyId || d.emergencyId === emergencyId
  );
  const entries = typeof limit === 'number' ? filtered.slice(0, limit) : filtered;

  const hospitalName = (id?: string) => {
    if (!id) return '—';
    return hospitals.find((h) => h.id === id)?.shortName ?? id;
  };

  return (
    <div>
      {showHeader && (
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <UserCheck className="h-4 w-4 text-accent" />
            <h3 className="text-sm font-semibold text-ink">Dispatcher decision journal</h3>
          </div>
          <span className="font-mono-tech text-[11px] text-faint">{filtered.length} entries</span>
        </div>
      )}

      {entries.length === 0 ? (
        <p className="mt-3 text-xs leading-relaxed text-muted">
          No dispatcher decisions recorded yet. Approve, override or reject a recommendation to add an
          entry here.
        </p>
      ) : (
        <ol className="mt-3 space-y-2.5">
          {entries.map((d) => {
            const deviated =
              d.aiRecommendedAmbulanceId &&
              d.ambulanceId &&
              d.aiRecommendedAmbulanceId !== d.ambulanceId;
            const deviatedHospital =
              d.aiRecommendedHospitalId && d.hospitalId && d.aiRecommendedHospitalId !== d.hospitalId;
            return (
              <li key={d.id} className="rounded-lg border border-line bg-rail p-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono-tech text-xs font-semibold text-accent">
                      {d.emergencyId}
                    </span>
                    <Pill tone={decisionTone(d.action)} dot>
                      {d.action}
                    </Pill>
                  </div>
                  <span className="font-mono-tech text-[11px] text-faint">
                    {d.timestamp} · {d.dispatcher}
                  </span>
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-muted">{d.summary}</p>
                {(deviated || deviatedHospital) && (
                  <p className="mt-1.5 text-[11px] leading-relaxed text-warn">
                    AI recommended{' '}
                    <span className="font-mono-tech">{d.aiRecommendedAmbulanceId ?? '—'}</span> →{' '}
                    {hospitalName(d.aiRecommendedHospitalId)}
                    {deviated || deviatedHospital ? ' · ' : ''}
                    Decision used <span className="font-mono-tech">{d.ambulanceId ?? '—'}</span> →{' '}
                    {hospitalName(d.hospitalId)}
                  </p>
                )}
                {d.reason && (
                  <p className="mt-1 text-[11px] leading-relaxed text-faint">
                    Recorded reason: {d.reason}
                  </p>
                )}
              </li>
            );
          })}
        </ol>
      )}
    </div>
  );
};
