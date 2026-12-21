import { CalendarCheck, ChevronLeft, ChevronRight } from 'lucide-react';
import { localDay } from '@/lib/dates';
import { stepPeriod, validPeriod } from '@/lib/periods';
import { Button, IconButton } from './Button';
import { Input } from './Field';

/** Week steps retain the selected weekday. The picker still selects a specific date. */
export function PeriodPicker({ label, value, onChange, unit = 'day', max }) {
  const monthly = unit === 'month';
  const current = monthly ? localDay().slice(0, 7) : localDay();
  const reset = monthly ? 'This month' : 'Today';
  const previous = stepPeriod(value, unit, -1, max);
  const next = stepPeriod(value, unit, 1, max);

  return (
    <div role="group" aria-label={label + ' navigation'} className="mb-4 flex flex-wrap items-center gap-2">
      <div className="flex min-w-0 flex-1 items-center rounded-2xl border border-line bg-card p-1 shadow-soft sm:max-w-xs">
        <IconButton label={`Previous ${unit}`} icon={ChevronLeft} className="size-11" disabled={!previous} onClick={() => onChange(previous)} />
        <Input key={value} type={monthly ? 'month' : 'date'} aria-label={label} defaultValue={value}
          min={monthly ? '1000-01' : '1000-01-01'} max={max}
          className="h-11 min-w-0 flex-1 border-0 bg-transparent px-1 text-center font-semibold"
          onChange={(e) => {
            if (validPeriod(e.target.value, unit, max) && e.target.value !== value) onChange(e.target.value);
          }}
          onBlur={(e) => { e.target.value = value; }} />
        <IconButton label={`Next ${unit}`} icon={ChevronRight} className="size-11" disabled={!next} onClick={() => onChange(next)} />
      </div>
      {value !== current && (!max || current <= max) && (
        <Button variant="soft" aria-label={reset} title={reset} className="h-11 px-3" onClick={() => onChange(current)}>
          <CalendarCheck size={18} aria-hidden /><span className="hidden sm:inline">{reset}</span>
        </Button>
      )}
    </div>
  );
}
