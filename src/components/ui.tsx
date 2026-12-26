import React from 'react';
import type { LucideIcon } from 'lucide-react';

type IconType = LucideIcon;

export type Tone = 'accent' | 'ok' | 'warn' | 'danger' | 'info' | 'neutral';

export const tonePill: Record<Tone, string> = {
  accent: 'border-accent-line bg-accent-soft text-accent-ink',
  ok: 'border-ok/20 bg-ok-soft text-ok-ink',
  warn: 'border-warn/20 bg-warn-soft text-warn-ink',
  danger: 'border-danger/20 bg-danger-soft text-danger-ink',
  info: 'border-info/20 bg-info-soft text-info-ink',
  neutral: 'border-line bg-rail text-muted',
};

export const toneText: Record<Tone, string> = {
  accent: 'text-accent',
  ok: 'text-ok',
  warn: 'text-warn',
  danger: 'text-danger',
  info: 'text-info',
  neutral: 'text-ink',
};

export const toneBar: Record<Tone, string> = {
  accent: 'bg-accent',
  ok: 'bg-ok',
  warn: 'bg-warn',
  danger: 'bg-danger',
  info: 'bg-info',
  neutral: 'bg-faint',
};

const toneDot: Record<Tone, string> = {
  accent: 'bg-accent',
  ok: 'bg-ok',
  warn: 'bg-warn',
  danger: 'bg-danger',
  info: 'bg-info',
  neutral: 'bg-faint',
};

export const toneIconBox: Record<Tone, string> = {
  accent: 'bg-accent-soft text-accent-ink',
  ok: 'bg-ok-soft text-ok-ink',
  warn: 'bg-warn-soft text-warn-ink',
  danger: 'bg-danger-soft text-danger-ink',
  info: 'bg-info-soft text-info-ink',
  neutral: 'bg-rail text-muted',
};

export const Pill: React.FC<{
  tone?: Tone;
  dot?: boolean;
  children: React.ReactNode;
  className?: string;
}> = ({ tone = 'neutral', dot = false, children, className = '' }) => (
  <span
    className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-md border px-2 py-0.5 text-[11px] font-medium leading-4 ${tonePill[tone]} ${className}`}
  >
    {dot && <span className={`h-1.5 w-1.5 rounded-full ${toneDot[tone]}`} />}
    {children}
  </span>
);

export const Panel: React.FC<{
  children: React.ReactNode;
  className?: string;
}> = ({ children, className = '' }) => (
  <section className={`rounded-[12px] border border-line bg-surface shadow-card ${className}`}>
    {children}
  </section>
);

export const PanelHeader: React.FC<{
  title: React.ReactNode;
  description?: React.ReactNode;
  icon?: IconType;
  action?: React.ReactNode;
  className?: string;
}> = ({ title, description, icon: Icon, action, className = '' }) => (
  <header
    className={`flex flex-wrap items-start justify-between gap-3 border-b border-line px-5 py-4 ${className}`}
  >
    <div className="min-w-0">
      <h3 className="flex items-center gap-2 text-[15px] font-semibold leading-6 text-ink">
        {Icon && <Icon className="h-[18px] w-[18px] shrink-0 text-accent" strokeWidth={1.8} />}
        {title}
      </h3>
      {description && <p className="mt-1 max-w-2xl text-[13px] leading-relaxed text-muted">{description}</p>}
    </div>
    {action && <div className="flex shrink-0 flex-wrap items-center gap-2">{action}</div>}
  </header>
);

type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'success' | 'warning' | 'danger';
type ButtonSize = 'sm' | 'md' | 'lg';

const buttonVariants: Record<ButtonVariant, string> = {
  primary: 'bg-accent text-accent-foreground shadow-xs hover:bg-accent-strong',
  secondary:
    'border border-line bg-surface text-ink shadow-xs hover:border-accent-line hover:bg-hover',
  ghost: 'text-muted hover:bg-hover hover:text-ink',
  success: 'bg-ok text-white shadow-xs hover:bg-ok/90',
  warning: 'bg-warn-strong text-white shadow-xs hover:bg-warn-strong/90',
  danger: 'border border-danger/25 bg-danger-soft text-danger-ink hover:border-danger/40 hover:bg-danger/15',
};

const buttonSizes: Record<ButtonSize, string> = {
  sm: 'h-8 px-3 text-xs',
  md: 'h-9 px-3.5 text-[13px]',
  lg: 'h-10 px-4 text-sm',
};

export const Button: React.FC<
  React.ButtonHTMLAttributes<HTMLButtonElement> & {
    variant?: ButtonVariant;
    size?: ButtonSize;
    icon?: IconType;
  }
> = ({ variant = 'secondary', size = 'md', icon: Icon, className = '', children, ...rest }) => (
  <button
    type="button"
    className={`inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-[10px] font-medium transition-colors duration-150 disabled:cursor-not-allowed disabled:opacity-50 ${buttonVariants[variant]} ${buttonSizes[size]} ${className}`}
    {...rest}
  >
    {Icon && <Icon className={size === 'sm' ? 'h-4 w-4' : 'h-[17px] w-[17px]'} strokeWidth={1.8} />}
    {children}
  </button>
);

export const PageIntro: React.FC<{
  eyebrow?: string;
  title: string;
  description?: React.ReactNode;
  icon?: IconType;
  actions?: React.ReactNode;
}> = ({ eyebrow, title, description, icon: Icon, actions }) => (
  <header className="flex flex-wrap items-end justify-between gap-4">
    <div className="min-w-0 max-w-3xl">
      {eyebrow && (
        <div className="mb-1.5 flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-accent">
          {Icon && <Icon className="h-3.5 w-3.5" strokeWidth={1.8} />}
          {eyebrow}
        </div>
      )}
      <h2 className="text-[26px] font-semibold leading-tight tracking-tight text-ink sm:text-[28px]">
        {title}
      </h2>
      {description && (
        <p className="mt-2 text-sm leading-relaxed text-muted">{description}</p>
      )}
    </div>
    {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
  </header>
);

export const StatCard: React.FC<{
  label: string;
  value: React.ReactNode;
  unit?: string;
  hint?: React.ReactNode;
  icon?: IconType;
  tone?: Tone;
  trend?: React.ReactNode;
  onClick?: () => void;
  className?: string;
}> = ({ label, value, unit, hint, icon: Icon, tone = 'neutral', trend, onClick, className = '' }) => {
  const classes = `group w-full rounded-[12px] border border-line bg-surface p-5 text-left shadow-card transition-all duration-150 ${
    onClick ? 'hover:-translate-y-px hover:border-accent-line hover:shadow-pop' : ''
  } ${className}`;
  const body = (
    <>
      <div className="flex items-start justify-between gap-3">
        <span className="text-[13px] font-medium text-muted">{label}</span>
        {Icon && (
          <span
            className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-[10px] ${toneIconBox[tone]}`}
          >
            <Icon className="h-[21px] w-[21px]" strokeWidth={1.8} />
          </span>
        )}
      </div>
      <div className="mt-2 flex items-baseline gap-1.5">
        <span className="text-[32px] font-bold leading-none tracking-tight text-ink tabular-nums">
          {value}
        </span>
        {unit && <span className="text-sm font-medium text-muted">{unit}</span>}
      </div>
      {hint && <div className="mt-2.5 text-xs leading-relaxed text-muted">{hint}</div>}
      {trend && <div className="mt-2">{trend}</div>}
    </>
  );

  if (onClick) {
    return (
      <button type="button" onClick={onClick} className={classes}>
        {body}
      </button>
    );
  }
  return <div className={classes}>{body}</div>;
};

export const Meter: React.FC<{
  value: number;
  tone?: Tone;
  className?: string;
}> = ({ value, tone = 'accent', className = '' }) => (
  <div className={`h-1.5 w-full overflow-hidden rounded-full bg-line ${className}`}>
    <div
      className={`h-full rounded-full transition-all duration-500 ${toneBar[tone]}`}
      style={{ width: `${Math.max(0, Math.min(100, value))}%` }}
    />
  </div>
);

export const EmptyState: React.FC<{
  icon?: IconType;
  title: string;
  description?: React.ReactNode;
  action?: React.ReactNode;
}> = ({ icon: Icon, title, description, action }) => (
  <div className="flex flex-col items-center justify-center rounded-[12px] border border-dashed border-line-strong bg-rail px-6 py-10 text-center">
    {Icon && (
      <span className="flex h-11 w-11 items-center justify-center rounded-full bg-accent-soft text-accent-ink">
        <Icon className="h-5 w-5" strokeWidth={1.8} />
      </span>
    )}
    <p className="mt-3 text-sm font-semibold text-ink">{title}</p>
    {description && <p className="mt-1 max-w-md text-xs leading-relaxed text-muted">{description}</p>}
    {action && <div className="mt-4">{action}</div>}
  </div>
);

export const StepBadge: React.FC<{ children: React.ReactNode; tone?: Tone }> = ({
  children,
  tone = 'accent',
}) => (
  <span
    className={`inline-flex h-6 min-w-6 items-center justify-center rounded-md border px-1.5 font-mono-tech text-[11px] font-bold ${tonePill[tone]}`}
  >
    {children}
  </span>
);

export const Skeleton: React.FC<{ className?: string }> = ({ className = '' }) => (
  <div className={`animate-pulse rounded-md bg-line ${className}`} aria-hidden="true" />
);
