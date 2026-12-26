import React, { useEffect, useRef } from 'react';
import { Search, X } from 'lucide-react';

export const Tooltip: React.FC<{
  label: React.ReactNode;
  children: React.ReactNode;
  align?: 'center' | 'end';
  className?: string;
}> = ({ label, children, align = 'center', className = '' }) => (
  <span className={`group/tt relative inline-flex ${className}`}>
    {children}
    <span
      role="tooltip"
      className={`pointer-events-none invisible absolute bottom-full z-50 mb-2 w-60 rounded-[10px] bg-ink px-3 py-2 text-left text-[11px] font-normal leading-relaxed text-white opacity-0 shadow-pop transition-opacity duration-150 group-hover/tt:visible group-hover/tt:opacity-100 group-focus-within/tt:visible group-focus-within/tt:opacity-100 ${
        align === 'end' ? 'right-0' : 'left-1/2 -translate-x-1/2'
      }`}
    >
      {label}
    </span>
  </span>
);

export const ConfirmDialog: React.FC<{
  open: boolean;
  title: string;
  description: React.ReactNode;
  confirmLabel?: string;
  cancelLabel?: string;
  tone?: 'danger' | 'primary';
  onConfirm: () => void;
  onClose: () => void;
}> = ({
  open,
  title,
  description,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  tone = 'danger',
  onConfirm,
  onClose,
}) => {
  const confirmRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    confirmRef.current?.focus();
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[70] flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-dialog-title"
    >
      <div
        className="absolute inset-0 bg-slate-900/35 backdrop-blur-sm"
        onClick={onClose}
        aria-hidden="true"
      />
      <div className="animate-enter relative w-full max-w-md rounded-[12px] border border-line bg-surface p-6 shadow-pop">
        <h2 id="confirm-dialog-title" className="text-[17px] font-semibold text-ink">
          {title}
        </h2>
        <div className="mt-2 text-[13px] leading-relaxed text-muted">{description}</div>
        <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <button
            type="button"
            onClick={onClose}
            className="inline-flex h-9 items-center justify-center rounded-[10px] border border-line bg-surface px-3.5 text-[13px] font-medium text-ink transition-colors hover:bg-hover"
          >
            {cancelLabel}
          </button>
          <button
            ref={confirmRef}
            type="button"
            onClick={() => {
              onConfirm();
              onClose();
            }}
            className={`inline-flex h-9 items-center justify-center rounded-[10px] px-3.5 text-[13px] font-semibold text-white shadow-xs transition-colors ${
              tone === 'danger' ? 'bg-danger hover:bg-danger/90' : 'bg-accent hover:bg-accent-strong'
            }`}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
};

export const SearchInput: React.FC<{
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  ariaLabel: string;
  className?: string;
}> = ({ value, onChange, placeholder = 'Search', ariaLabel, className = '' }) => (
  <div className={`relative ${className}`}>
    <Search
      className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-faint"
      strokeWidth={1.8}
      aria-hidden="true"
    />
    <input
      type="search"
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      aria-label={ariaLabel}
      className="h-9 w-full rounded-[10px] border border-line bg-surface pl-9 pr-9 text-[13px] text-ink placeholder:text-faint transition-colors focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/15"
    />
    {value && (
      <button
        type="button"
        onClick={() => onChange('')}
        aria-label="Clear search"
        className="absolute right-2 top-1/2 flex h-6 w-6 -translate-y-1/2 items-center justify-center rounded-md text-faint transition-colors hover:bg-hover hover:text-ink"
      >
        <X className="h-3.5 w-3.5" strokeWidth={1.8} />
      </button>
    )}
  </div>
);
