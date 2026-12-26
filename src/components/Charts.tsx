import React from 'react';
import { Tone, toneBar } from './ui';

export interface ChartDatum {
  label: string;
  value: number;
  tone?: Tone;
  display?: string;
}

const toneStroke: Record<Tone, string> = {
  accent: 'stroke-accent',
  ok: 'stroke-ok',
  warn: 'stroke-warn',
  danger: 'stroke-danger',
  info: 'stroke-info',
  neutral: 'stroke-faint',
};

const donutColors: Record<Tone, string> = {
  accent: '#0D9488',
  ok: '#16A34A',
  warn: '#D97706',
  danger: '#DC2626',
  info: '#2563EB',
  neutral: '#94A3B8',
};

export const BarList: React.FC<{
  data: ChartDatum[];
  unit?: string;
  className?: string;
}> = ({ data, unit = '', className = '' }) => {
  const max = Math.max(1, ...data.map((d) => d.value));
  return (
    <div className={`space-y-3.5 ${className}`}>
      {data.map((d) => (
        <div key={d.label}>
          <div className="flex items-baseline justify-between gap-3 text-xs">
            <span className="text-muted">{d.label}</span>
            <span className="font-mono-tech font-semibold text-ink tabular-nums">
              {d.display ?? `${d.value}${unit}`}
            </span>
          </div>
          <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-line">
            <div
              className={`h-full rounded-full transition-all duration-500 ${toneBar[d.tone ?? 'accent']}`}
              style={{ width: `${Math.max(d.value > 0 ? 4 : 0, (d.value / max) * 100)}%` }}
            />
          </div>
        </div>
      ))}
    </div>
  );
};

export const ColumnChart: React.FC<{
  data: ChartDatum[];
  height?: number;
  className?: string;
}> = ({ data, height = 140, className = '' }) => {
  const max = Math.max(1, ...data.map((d) => d.value));
  return (
    <div className={className}>
      <div className="flex items-end gap-2 sm:gap-3" style={{ height }}>
        {data.map((d) => {
          const pct = (d.value / max) * 100;
          return (
            <div key={d.label} className="flex h-full min-w-0 flex-1 flex-col items-center justify-end gap-1.5">
              <span className="font-mono-tech text-xs font-semibold text-ink tabular-nums">
                {d.display ?? d.value}
              </span>
              <div
                className={`w-full max-w-[44px] rounded-t-[6px] transition-all duration-500 ${
                  toneBar[d.tone ?? 'accent']
                } ${d.value > 0 ? 'opacity-90' : 'opacity-25'}`}
                style={{ height: `${Math.max(d.value > 0 ? 6 : 2, pct)}%` }}
              />
            </div>
          );
        })}
      </div>
      <div
        className="mt-2 grid gap-2 border-t border-line pt-2"
        style={{ gridTemplateColumns: `repeat(${Math.max(1, data.length)}, minmax(0, 1fr))` }}
      >
        {data.map((d) => (
          <span key={d.label} className="truncate text-center text-[11px] text-muted">
            {d.label}
          </span>
        ))}
      </div>
    </div>
  );
};

export const DonutChart: React.FC<{
  data: ChartDatum[];
  centerLabel?: string;
  centerValue?: React.ReactNode;
  className?: string;
}> = ({ data, centerLabel, centerValue, className = '' }) => {
  const total = data.reduce((sum, d) => sum + d.value, 0);
  const radius = 44;
  const circumference = 2 * Math.PI * radius;
  const strokeWidth = 12;
  let offset = 0;

  return (
    <div className={`flex flex-col items-center gap-5 sm:flex-row ${className}`}>
      <div className="relative h-[132px] w-[132px] shrink-0">
        <svg viewBox="0 0 120 120" className="h-full w-full -rotate-90" role="img" aria-label="Distribution chart">
          <circle cx="60" cy="60" r={radius} fill="none" className="stroke-line" strokeWidth={strokeWidth} />
          {total > 0 &&
            data.map((d) => {
              const fraction = d.value / total;
              const dash = fraction * circumference;
              const el = (
                <circle
                  key={d.label}
                  cx="60"
                  cy="60"
                  r={radius}
                  fill="none"
                  stroke={donutColors[d.tone ?? 'accent']}
                  strokeWidth={strokeWidth}
                  strokeDasharray={`${Math.max(0, dash - 2)} ${circumference - Math.max(0, dash - 2)}`}
                  strokeDashoffset={-offset}
                  strokeLinecap="butt"
                />
              );
              offset += dash;
              return el;
            })}
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-[24px] font-bold leading-none tracking-tight text-ink tabular-nums">
            {centerValue}
          </span>
          {centerLabel && (
            <span className="mt-1 text-[10.5px] font-medium uppercase tracking-[0.12em] text-faint">
              {centerLabel}
            </span>
          )}
        </div>
      </div>
      <ul className="w-full space-y-2.5">
        {data.map((d) => (
          <li key={d.label} className="flex items-center justify-between gap-3 text-xs">
            <span className="flex items-center gap-2 text-muted">
              <span
                className="h-2 w-2 rounded-full"
                style={{ backgroundColor: donutColors[d.tone ?? 'accent'] }}
              />
              {d.label}
            </span>
            <span className="font-mono-tech font-semibold text-ink tabular-nums">
              {d.value}
              <span className="ml-1.5 text-[11px] font-normal text-faint">
                {total > 0 ? `${Math.round((d.value / total) * 100)}%` : '0%'}
              </span>
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
};

export const DonutStroke: Record<Tone, string> = toneStroke;
