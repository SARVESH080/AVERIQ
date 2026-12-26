import React from 'react';

export const BrandMark: React.FC<{ className?: string }> = ({ className = 'h-5 w-5' }) => (
  <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
    <path
      d="M12 2.5L4.5 5.75V11.4C4.5 16.4 7.7 20.7 12 22.2C16.3 20.7 19.5 16.4 19.5 11.4V5.75L12 2.5Z"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinejoin="round"
    />
    <path
      d="M7.75 12.1H10.1L11.45 9.4L13 14.9L14.4 12.1H16.25"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      opacity="0.72"
    />
  </svg>
);

export const BrandLockup: React.FC<{
  subtitle?: string;
  className?: string;
  compact?: boolean;
}> = ({ subtitle = 'Advanced Emergency Intelligence', className = '', compact = false }) => (
  <span className={`flex items-center gap-2.5 ${className}`}>
    <span
      className={`flex shrink-0 items-center justify-center rounded-[10px] border border-accent/25 bg-accent/10 text-accent ${
        compact ? 'h-8 w-8' : 'h-9 w-9'
      }`}
    >
      <BrandMark className={compact ? 'h-[18px] w-[18px]' : 'h-5 w-5'} />
    </span>
    <span className="text-left leading-tight">
      <span className="block text-[15px] font-bold tracking-[0.14em] text-ink">AVERIQ</span>
      <span className="mt-0.5 block text-[10.5px] font-medium tracking-[0.01em] text-muted">
        {subtitle}
      </span>
    </span>
  </span>
);
