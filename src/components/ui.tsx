import React from 'react';

type IconType = React.ComponentType<{ className?: string }>;

export type Tone = 'accent' | 'ok' | 'warn' | 'danger' | 'info' | 'neutral';

export const tonePill: Record<Tone, string> = {
  accent: 'border-accent/35 bg-accent/10 text-accent',
  ok: 'border-ok/35 bg-ok/10 text-ok',
  warn: 'border-warn/35 bg-warn/10 text-warn',
  danger: 'border-danger/35 bg-danger/10 text-danger',
  info: 'border-info/35 bg-info/10 text-info',
  neutral: 'border-line bg-elevated text-muted',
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
  accent: 'border-accent/30 bg-accent/10 text-accent',
  ok: 'border-ok/30 bg-ok/10 text-ok',
  warn: 'border-warn/30 bg-warn/10 text-warn',
  danger: 'border-danger/30 bg-danger/10 text-danger',
  info: 'border-info/30 bg-info/10 text-info',
  neutral: 'border-line bg-elevated text-muted',
};

export const Pill: React.FC<{
  tone?: Tone;
  dot?: boolean;
  children: React.ReactNode;
  className?: string;
}> = ({ tone = 'neutral', dot = false, children, className = '' }) => (
  <span
    className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-md border px-2 py-0.5 text-[11px] font-semibold leading-4 ${tonePill[tone]} ${className}`}
  >
    {dot && <span className={`h-1.5 w-1.5 rounded-full ${toneDot[tone]}`} />}
    {children}
  </span>
);

export const Panel: React.FC<{
  children: React.ReactNode;
  className?: string;
}> = ({ children, className = '' }) => (
  <section className={`rounded-xl border border-line bg-surface ${className}`}>{children}</section>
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
      <h3 className="flex items-center gap-2 text-sm font-semibold text-ink">
        {Icon && <Icon className="h-4 w-4 shrink-0 text-accent" />}
        {title}
      </h3>
      {description && <p className="mt-0.5 text-xs leading-relaxed text-muted">{description}</p>}
    </div>
    {action && <div className="flex shrink-0 flex-wrap items-center gap-2">{action}</div>}
  </header>
);

type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'success' | 'warning' | 'danger';
type ButtonSize = 'sm' | 'md' | 'lg';

const buttonVariants: Record<ButtonVariant, string> = {
  primary: 'bg-accent text-canvas hover:bg-accent/90',
  secondary: 'border border-line bg-elevated text-ink hover:border-accent/45 hover:text-accent',
  ghost: 'text-muted hover:bg-elevated hover:text-ink',
  success: 'bg-ok text-canvas hover:bg-ok/90',
  warning: 'bg-warn text-canvas hover:bg-warn/90',
  danger: 'border border-danger/40 bg-danger/10 text-danger hover:bg-danger/20',
};

const buttonSizes: Record<ButtonSize, string> = {
  sm: 'px-2.5 py-1.5 text-[11px]',
  md: 'px-3.5 py-2 text-xs',
  lg: 'px-4 py-2.5 text-sm',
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
    className={`inline-flex items-center justify-center gap-2 rounded-lg font-semibold transition disabled:cursor-not-allowed disabled:opacity-50 ${buttonVariants[variant]} ${buttonSizes[size]} ${className}`}
    {...rest}
  >
    {Icon && <Icon className={size === 'sm' ? 'h-3.5 w-3.5' : 'h-4 w-4'} />}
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
  <header className="flex flex-wrap items-end justify-between gap-4 rounded-xl border border-line bg-surface px-5 py-4">
    <div className="min-w-0 max-w-3xl">
      {eyebrow && (
        <div className="mb-1 text-[11px] font-semibold uppercase tracking-[0.18em] text-accent/90">
          {eyebrow}
        </div>
      )}
      <h2 className="flex items-center gap-2 font-display text-lg font-semibold tracking-tight text-ink sm:text-xl">
        {Icon && <Icon className="h-5 w-5 shrink-0 text-accent" />}
        {title}
      </h2>
      {description && (
        <p className="mt-1 text-xs leading-relaxed text-muted sm:text-sm">{description}</p>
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
  onClick?: () => void;
}> = ({ label, value, unit, hint, icon: Icon, tone = 'neutral', onClick }) => {
  const className = `w-full rounded-xl border border-line bg-surface p-4 text-left transition ${
    onClick ? 'hover:border-accent/40 hover:bg-elevated' : ''
  }`;
  const body = (
    <>
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-medium text-muted">{label}</span>
        {Icon && <Icon className={`h-4 w-4 shrink-0 ${toneText[tone]}`} />}
      </div>
      <div className="mt-2.5 flex items-baseline gap-1.5">
        <span className={`font-mono-tech text-2xl font-bold ${toneText[tone]}`}>{value}</span>
        {unit && <span className="text-xs text-muted">{unit}</span>}
      </div>
      {hint && <div className="mt-1 text-[11px] leading-relaxed text-faint">{hint}</div>}
    </>
  );

  if (onClick) {
    return (
      <button type="button" onClick={onClick} className={className}>
        {body}
      </button>
    );
  }
  return <div className={className}>{body}</div>;
};

export const Meter: React.FC<{
  value: number;
  tone?: Tone;
  className?: string;
}> = ({ value, tone = 'accent', className = '' }) => (
  <div className={`h-1.5 w-full overflow-hidden rounded-full bg-hover ${className}`}>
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
  <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-line-strong bg-surface/60 px-6 py-10 text-center">
    {Icon && <Icon className="h-6 w-6 text-accent" />}
    <p className="mt-3 text-sm font-medium text-ink">{title}</p>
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
