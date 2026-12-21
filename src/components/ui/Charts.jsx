import { cn } from '@/lib/cn';
import { fmtDay } from '@/lib/dates';
import { Card, Progress, SectionTitle } from './bits';

export function ChartGrid({ children }) {
  return <div className="grid min-w-0 gap-4 lg:grid-cols-2 [&>*]:min-w-0">{children}</div>;
}

/** Omit max for relative comparisons, or supply a total or target for absolute shares. */
export function BarChart({ title, subtitle, rows, max, format = String, color, showShare = false }) {
  const ceiling = max ?? Math.max(0, ...rows.map((row) => row.value));
  return (
    <Card className="p-4 sm:p-5">
      <SectionTitle>{title}</SectionTitle>
      {subtitle && <p className="mb-3 text-[13px] text-muted">{subtitle}</p>}
      <ul className="space-y-3" aria-label={title}>
        {rows.map(({ label, value, highlighted }) => {
          const percent = ceiling > 0 ? value / ceiling * 100 : 0;
          return (
            <li key={label} className="space-y-1.5">
              <div className="flex flex-wrap items-baseline justify-between gap-x-2 text-[13px]">
                <span className={highlighted ? 'font-bold text-accent-ink' : 'text-muted'}>
                  {label}{showShare && ` · ${Math.round(percent)}%`}
                </span>
                <span className="font-semibold tabular-nums">{format(value)}</span>
              </div>
              <Progress label={label} value={percent} color={color} />
            </li>
          );
        })}
      </ul>
    </Card>
  );
}

/** Each bar doubles as a day selector. A missing observation is distinct from zero. */
export function WeekChart({ label, week, selected, onSelect, maxDate, valueFor, format = String, compact = format, minimumScale = 0 }) {
  const values = week.map((day) => valueFor(day));
  const peak = Math.max(1, minimumScale, ...values.map((value) => value ?? 0));
  return (
    <div role="group" aria-label={label} className="grid grid-cols-7 gap-0.5 sm:gap-2">
      {week.map((day, index) => {
        const value = values[index];
        const active = selected === day;
        const caption = `${fmtDay(day, 'weekday')}, ${fmtDay(day)}, ${value == null ? 'no entries' : format(value)}`;
        return (
          <button type="button" key={day} aria-pressed={active} title={caption} aria-label={caption}
            disabled={Boolean(maxDate && day > maxDate)} onClick={() => onSelect(day)}
            className={cn('flex min-w-0 flex-col items-center gap-1 rounded-xl py-2 text-xs font-semibold tabular-nums disabled:opacity-40',
              active ? 'bg-accent-soft text-accent-ink' : 'text-muted enabled:hover:bg-sunken')}>
            <span className="text-[10px] sm:text-xs">{value == null ? '—' : compact(value)}</span>
            <span className="my-1 flex h-14 w-3 items-end overflow-hidden rounded-full bg-line/70 sm:w-5">
              <span className={cn('w-full rounded-full', active ? 'bg-accent' : 'bg-accent/50')}
                style={{ height: value > 0 ? `${Math.max(4, value / peak * 100)}%` : 0 }} />
            </span>
            <span className="sm:hidden">{fmtDay(day, 'letter')}</span>
            <span className="hidden sm:block">{fmtDay(day, 'weekday')}</span>
            <span className="text-sm font-bold">{Number(day.slice(-2))}</span>
          </button>
        );
      })}
    </div>
  );
}
