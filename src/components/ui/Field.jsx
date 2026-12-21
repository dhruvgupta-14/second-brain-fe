import { forwardRef, useEffect, useRef } from 'react';
import { cn } from '@/lib/cn';

const control =
  'min-w-0 w-full rounded-xl border border-line bg-bg px-3.5 py-2.5 text-base sm:text-[15px] text-ink placeholder:text-muted/70 transition outline-none focus:border-accent focus:ring-4 focus:ring-accent/15 disabled:opacity-60';

/** Label + control + hint/error, stacked. */
export function Field({ label, hint, error, children, className, htmlFor }) {
  return (
    <div className={cn('min-w-0 space-y-1.5', className)}>
      {label && (
        <label htmlFor={htmlFor} className="block text-[13px] font-semibold text-muted">
          {label}
        </label>
      )}
      {children}
      {error ? <p className="text-[13px] font-medium text-bad">{error}</p> : hint ? <p className="text-[13px] text-muted">{hint}</p> : null}
    </div>
  );
}

export const Input = forwardRef(function Input({ className, ...props }, ref) {
  return <input ref={ref} className={cn(control, className)} {...props} />;
});

/** Stack paired fields if their container is too narrow for native date/time controls. */
export function FieldRow({ children }) {
  return <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,10rem),1fr))] gap-3">{children}</div>;
}

export function DateField({ id, label, value, onChange, type = 'date', ...props }) {
  return (
    <Field label={label} htmlFor={id}>
      <Input id={id} type={type} className="min-h-11 px-2.5" value={value}
        onChange={(e) => onChange(e.target.value)} {...props} />
    </Field>
  );
}

/** Textarea that grows with its content. */
export function Textarea({ className, value, minRows = 3, ...props }) {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${el.scrollHeight + 2}px`;
  }, [value]);
  return <textarea ref={ref} rows={minRows} value={value} className={cn(control, 'resize-none leading-relaxed', className)} {...props} />;
}

export function Select({ className, children, style, ...props }) {
  return (
    <select className={cn(control, 'appearance-none bg-[length:16px] bg-[right_12px_center] bg-no-repeat pr-9', className)} style={{ backgroundImage: CHEVRON, ...style }} {...props}>
      {children}
    </select>
  );
}

const CHEVRON =
  "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23888' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='m6 9 6 6 6-6'/%3E%3C/svg%3E\")";

/** Pill-style toggle group. options: [{ value, label, icon? }] */
export function Segmented({ value, onChange, options, className, size = 'md' }) {
  return (
    <div role="radiogroup" className={cn('flex gap-1 rounded-2xl bg-sunken p-1', className)}>
      {options.map((o) => {
        const active = o.value === value;
        const Icon = o.icon;
        return (
          <button
            key={o.value}
            type="button"
            role="radio"
            aria-checked={active}
            onClick={() => onChange(o.value)}
            className={cn(
              'flex flex-1 items-center justify-center gap-1.5 rounded-xl font-semibold transition',
              size === 'sm' ? 'h-8 px-2 text-[13px]' : 'h-9 px-3 text-sm',
              active ? 'bg-card text-ink shadow-sm' : 'text-muted hover:text-ink',
            )}
          >
            {Icon && <Icon className="h-4 w-4" aria-hidden />}
            {o.label}
          </button>
        );
      })}
    </div>
  );
}

export function Toggle({ checked, onChange, label }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className="flex w-full items-center justify-between gap-3 py-1 text-left text-[15px]"
    >
      <span>{label}</span>
      <span className={cn('relative h-6 w-10 rounded-full transition', checked ? 'bg-accent' : 'bg-line')}>
        <span className={cn('absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-all', checked ? 'left-[18px]' : 'left-0.5')} />
      </span>
    </button>
  );
}

export function FormError({ children }) {
  if (!children) return null;
  return <p role="alert" className="rounded-xl bg-bad-soft px-3.5 py-2.5 text-sm font-medium text-bad">{children}</p>;
}
