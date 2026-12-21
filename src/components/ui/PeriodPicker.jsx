import { CalendarCheck, ChevronLeft, ChevronRight } from 'lucide-react';
import { useEffect, useState } from 'react';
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
  // Keep partially typed dates local until they form a valid calendar selection.
  const [draft, setDraft] = useState(value);
  useEffect(() => setDraft(value), [value]);

  return (
    <div role="group" aria-label={label + ' navigation'} className="mb-4 flex flex-wrap items-center gap-2">
      <div className="flex min-w-0 flex-1 items-center rounded-2xl border border-line bg-card p-1 shadow-soft sm:max-w-xs"
        style={{ flexBasis: monthly ? '17rem' : '14rem' }}>
        <IconButton label={`Previous ${unit}`} icon={ChevronLeft} className="size-11" disabled={!previous} onClick={() => onChange(previous)} />
        <Input type={monthly ? 'month' : 'date'} aria-label={label} value={draft}
          placeholder={monthly ? 'YYYY-MM' : 'YYYY-MM-DD'}
          min={monthly ? '1000-01' : '1000-01-01'} max={max}
          className="h-11 min-w-0 flex-1 border-0 bg-transparent px-1 text-center font-semibold"
          onChange={(e) => {
            const candidate = e.target.value;
            setDraft(candidate);
            if (validPeriod(candidate, unit, max) && candidate !== value) onChange(candidate);
          }}
          onBlur={() => setDraft(value)} />
        <IconButton label={`Next ${unit}`} icon={ChevronRight} className="size-11" disabled={!next} onClick={() => onChange(next)} />
      </div>
      {value !== current && (!max || current <= max) && (
        <Button variant="soft" aria-label={reset} title={reset} className="h-11 px-3" onClick={() => onChange(current)}>
          <CalendarCheck size={18} aria-hidden /><span className={monthly ? 'min-[360px]:max-sm:hidden' : 'hidden sm:inline'}>{reset}</span>
        </Button>
      )}
    </div>
  );
}
