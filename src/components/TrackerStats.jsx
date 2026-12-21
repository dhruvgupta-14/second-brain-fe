import { cn } from '@/lib/cn';

export function StatGrid({ children, columns = 4 }) {
  return (
    <dl className={cn('mt-4 grid grid-cols-2 gap-x-3 gap-y-4 border-t border-line pt-4',
      columns === 5 ? 'sm:grid-cols-3 lg:grid-cols-5' : 'sm:grid-cols-4')}>
      {children}
    </dl>
  );
}

/** Compact figures for tracker summaries. */
export function Stat({ label, value, detail }) {
  return (
    <div className="min-w-0">
      <dt className="text-xs font-semibold text-muted">{label}</dt>
      <dd className="mt-1 text-base leading-snug font-bold tabular-nums sm:text-lg">{value}</dd>
      {detail && <dd className="mt-0.5 text-xs text-muted">{detail}</dd>}
    </div>
  );
}
