import React from 'react';

export const BrandMark: React.FC<{ className?: string }> = ({ className = 'h-5 w-5' }) => (
  <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
    <path
      d="M12 2L4 5.5V11.5C4 16.8 7.4 21.4 12 22.8C16.6 21.4 20 16.8 20 11.5V5.5L12 2Z"
      stroke="#22D3EE"
      strokeWidth="1.75"
    />
    <path
      d="M7.5 12H10L11.4 9.2L13 15L14.4 12H16.5"
      stroke="#34D399"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

export const BrandLockup: React.FC<{
  subtitle?: string;
  className?: string;
}> = ({ subtitle = 'Emergency Dispatch Intelligence', className = '' }) => (
  <span className={`flex items-center gap-3 ${className}`}>
    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-accent/40 bg-accent/10">
      <BrandMark />
    </span>
    <span className="text-left leading-tight">
      <span className="block font-display text-base font-bold tracking-wider text-ink">AVERIQ</span>
      <span className="block text-[11px] font-medium text-accent/90">{subtitle}</span>
    </span>
  </span>
);
