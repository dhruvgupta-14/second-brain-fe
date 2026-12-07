import { Loader2 } from 'lucide-react';
import { cn } from '@/lib/cn';

const VARIANTS = {
  primary: 'bg-accent text-on-accent hover:brightness-110 active:brightness-95 shadow-sm',
  secondary: 'bg-card text-ink border border-line hover:bg-sunken',
  soft: 'bg-accent-soft text-accent-ink hover:brightness-95',
  ghost: 'text-muted hover:text-ink hover:bg-sunken',
  danger: 'bg-bad-soft text-bad hover:brightness-95',
};
const SIZES = {
  sm: 'h-8 px-3 text-[13px] gap-1.5 rounded-xl',
  md: 'h-10 px-4 text-sm gap-2 rounded-xl',
  lg: 'h-12 px-5 text-[15px] gap-2 rounded-2xl',
  icon: 'h-10 w-10 rounded-xl',
  iconSm: 'h-8 w-8 rounded-lg',
};

export function Button({ variant = 'primary', size = 'md', loading = false, className, children, disabled, type = 'button', ...props }) {
  return (
    <button
      type={type}
      disabled={disabled || loading}
      className={cn(
        'inline-flex shrink-0 items-center justify-center font-semibold transition select-none disabled:opacity-50',
        VARIANTS[variant],
        SIZES[size],
        className,
      )}
      {...props}
    >
      {loading ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> : null}
      {children}
    </button>
  );
}

/** Round icon-only button with an accessible label. */
export function IconButton({ label, icon: Icon, size = 'icon', variant = 'ghost', className, ...props }) {
  return (
    <Button variant={variant} size={size} aria-label={label} title={label} className={cn('px-0', className)} {...props}>
      <Icon className={size === 'iconSm' ? 'h-4 w-4' : 'h-5 w-5'} aria-hidden />
    </Button>
  );
}
