import React from 'react';
import { AmbulanceStatus, GpsHealthStatus, PriorityLevel } from '../types/averiq';
import { Tone, tonePill } from './ui';

const PRIORITY_TONE: Record<PriorityLevel, Tone> = {
  Critical: 'danger',
  High: 'warn',
  Medium: 'accent',
  Low: 'ok',
};

const PRIORITY_DOT: Record<PriorityLevel, string> = {
  Critical: 'bg-danger',
  High: 'bg-warn',
  Medium: 'bg-accent',
  Low: 'bg-ok',
};

export const PriorityBadge: React.FC<{ priority: PriorityLevel }> = ({ priority }) => (
  <span
    className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-md border px-2 py-0.5 text-[11px] font-medium leading-4 ${tonePill[PRIORITY_TONE[priority]]}`}
  >
    <span className={`h-1.5 w-1.5 rounded-full ${PRIORITY_DOT[priority]}`} />
    {priority}
  </span>
);

const STATUS_TONE: Record<AmbulanceStatus, Tone> = {
  Available: 'ok',
  Busy: 'info',
  Delayed: 'warn',
};

export const AmbulanceStatusBadge: React.FC<{
  status: AmbulanceStatus;
  gpsStatus?: GpsHealthStatus;
}> = ({ status, gpsStatus }) => {
  if (gpsStatus && gpsStatus !== 'Verified' && status === 'Available') {
    return (
      <span
        className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-md border px-2 py-0.5 text-[11px] font-medium leading-4 ${tonePill.danger}`}
      >
        <span className="h-1.5 w-1.5 rounded-full bg-danger" />
        GPS Flagged
      </span>
    );
  }
  return (
    <span
      className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-md border px-2 py-0.5 text-[11px] font-medium leading-4 ${tonePill[STATUS_TONE[status]]}`}
    >
      <span
        className={`h-1.5 w-1.5 rounded-full ${
          status === 'Available' ? 'bg-ok' : status === 'Busy' ? 'bg-info' : 'bg-warn'
        }`}
      />
      {status}
    </span>
  );
};

export const GpsTrustMeter: React.FC<{
  score: number;
  gpsStatus: GpsHealthStatus;
  compact?: boolean;
}> = ({ score, gpsStatus, compact = false }) => {
  const tone: Tone = score >= 85 ? 'ok' : score >= 70 ? 'accent' : score >= 45 ? 'warn' : 'danger';
  const barColor =
    tone === 'ok' ? 'bg-ok' : tone === 'accent' ? 'bg-accent' : tone === 'warn' ? 'bg-warn' : 'bg-danger';
  const textColor =
    tone === 'ok'
      ? 'text-ok-ink'
      : tone === 'accent'
      ? 'text-accent-ink'
      : tone === 'warn'
      ? 'text-warn-ink'
      : 'text-danger-ink';

  return (
    <div className="flex items-center gap-2">
      <div className={`${compact ? 'w-14' : 'w-20'} h-1.5 overflow-hidden rounded-full bg-line`}>
        <div
          className={`h-full rounded-full transition-all duration-300 ${barColor}`}
          style={{ width: `${score}%` }}
        />
      </div>
      <span className={`font-mono-tech text-xs font-semibold ${textColor}`}>{score}%</span>
      {!compact && gpsStatus !== 'Verified' && (
        <span className="text-[11px] font-medium text-danger-ink">({gpsStatus})</span>
      )}
    </div>
  );
};
