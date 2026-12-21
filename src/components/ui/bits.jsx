import { Check, Loader2 } from 'lucide-react';
import { useState } from 'react';
import { cn } from '@/lib/cn';

export function Card({ className, children, ...props }) {
  return (
    <div className={cn('rounded-3xl border border-line/70 bg-card shadow-soft', className)} {...props}>
      {children}
    </div>
  );
}

/** Section heading with an optional action on the right. */
export function SectionTitle({ children, action, icon: Icon, className }) {
  return (
    <div className={cn('mb-3 flex items-center gap-2', className)}>
      {Icon && <Icon className="h-[18px] w-[18px] text-muted" aria-hidden />}
      <h2 className="flex-1 font-sans text-[15px] font-bold tracking-normal">{children}</h2>
      {action}
    </div>
  );
}

export function Chip({ children, active, onClick, className, color, icon: Icon, count }) {
  const Tag = onClick ? 'button' : 'span';
  return (
    <Tag
      type={onClick ? 'button' : undefined}
      onClick={onClick}
      aria-pressed={onClick ? Boolean(active) : undefined}
      className={cn(
        'inline-flex h-8 shrink-0 items-center gap-1.5 rounded-full px-3 text-[13px] font-semibold whitespace-nowrap transition',
        active ? 'bg-ink text-bg' : 'bg-sunken text-ink/80 hover:text-ink',
        className,
      )}
    >
      {Icon && <Icon className="h-3.5 w-3.5" style={!active && color ? { color } : undefined} aria-hidden />}
      {children}
      {count != null && <span className={cn('tabular-nums', active ? 'opacity-70' : 'text-muted')}>{count}</span>}
    </Tag>
  );
}

export function Tag({ children }) {
  return <span className="inline-flex items-center rounded-md bg-sunken px-1.5 py-0.5 text-[12px] font-medium text-muted">#{children}</span>;
}

export function Progress({ value = 0, label, className, color = 'var(--accent)' }) {
  const percent = Number.isFinite(value) ? Math.max(0, Math.min(100, value)) : 0;
  return (
    <div className={cn('h-2 overflow-hidden rounded-full bg-sunken', className)} role="progressbar" aria-label={label} aria-valuenow={Math.round(percent)} aria-valuemin={0} aria-valuemax={100}>
      <div className="h-full rounded-full transition-[width] duration-500" style={{ width: `${percent}%`, background: color }} />
    </div>
  );
}

export function Ring({ value = 0, size = 64, stroke = 7, children }) {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  return (
    <div className="relative grid place-items-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90" aria-hidden>
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="var(--sunken)" strokeWidth={stroke} />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke="var(--accent)"
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={c * (1 - Math.max(0, Math.min(100, value)) / 100)}
          className="transition-[stroke-dashoffset] duration-700"
        />
      </svg>
      <div className="absolute inset-0 grid place-items-center">{children}</div>
    </div>
  );
}

/** Round checkbox with a satisfying pop when ticked. */
export function CheckCircle({ checked, onChange, label, size = 'md', disabled }) {
  const [popped, setPopped] = useState(false);
  return (
    <button
      type="button"
      role="checkbox"
      aria-checked={checked}
      aria-label={label}
      disabled={disabled}
      onClick={(e) => {
        e.stopPropagation();
        if (!checked) setPopped(true);
        onChange(!checked);
      }}
      onAnimationEnd={() => setPopped(false)}
      className={cn(
        // The ::before box enlarges the touch target (~42px) without changing the look.
        "relative grid shrink-0 place-items-center rounded-full border-2 transition before:absolute before:content-['']",
        size === 'lg' ? 'h-7 w-7 before:-inset-2' : 'h-[22px] w-[22px] before:-inset-2.5',
        checked ? 'border-good bg-good text-white' : 'border-line hover:border-good',
        popped && 'animate-pop',
      )}
    >
      {checked && <Check className={size === 'lg' ? 'h-4 w-4' : 'h-3.5 w-3.5'} strokeWidth={3} aria-hidden />}
    </button>
  );
}

export function Spinner({ className }) {
  return <Loader2 className={cn('h-5 w-5 animate-spin text-muted', className)} aria-label="Loading" />;
}

export function Skeleton({ className, style }) {
  return <div className={cn('animate-pulse rounded-2xl bg-sunken', className)} style={style} aria-hidden />;
}

export function Empty({ icon: Icon, title, children, action, className }) {
  return (
    <div className={cn('flex flex-col items-center px-6 py-10 text-center', className)}>
      {Icon && (
        <div className="mb-3 grid h-14 w-14 place-items-center rounded-2xl bg-accent-soft text-accent">
          <Icon className="h-7 w-7" aria-hidden />
        </div>
      )}
      <p className="font-display text-lg font-semibold">{title}</p>
      {children && <p className="mt-1 max-w-sm text-sm text-muted">{children}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

export function ErrorState({ error, onRetry }) {
  return (
    <div className="rounded-2xl bg-bad-soft px-4 py-3 text-sm text-bad">
      <p className="font-semibold">Couldn’t load this.</p>
      <p className="mt-0.5 opacity-90">{error?.message}</p>
      {onRetry && (
        <button type="button" onClick={onRetry} className="mt-2 font-semibold underline underline-offset-2">
          Try again
        </button>
      )}
    </div>
  );
}
