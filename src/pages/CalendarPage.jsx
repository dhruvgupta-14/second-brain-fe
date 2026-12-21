import { ListFilter } from 'lucide-react';
import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useGet } from '@/api/hooks';
import { PageHeader } from '@/components/PageHeader';
import { Card, ErrorState, Skeleton } from '@/components/ui/bits';
import { Segmented } from '@/components/ui/Field';
import { PeriodPicker } from '@/components/ui/PeriodPicker';
import { fmtDay, localDay } from '@/lib/dates';
import { validPeriod } from '@/lib/periods';
import { calendarDays, categories, zone } from '@/lib/calendar';
import { cn } from '@/lib/cn';

export function Agenda({ events }) {
  if (!events.length) return <p className="py-6 text-center text-sm text-muted">No matching entries for this day.</p>;
  return <div className="divide-y divide-line">
    {events.map((entry, i) => {
      const [label, color] = categories[entry.type] || ['Other', '#888'];
      return <Link key={i} to={entry.href} className="flex items-center gap-3 rounded-xl px-2 py-3 hover:bg-sunken">
        <span className="w-12 shrink-0 text-xs font-semibold text-muted tabular-nums">{entry.time || 'All day'}</span>
        <span className="h-9 w-1 shrink-0 rounded-full" style={{ background: color }} />
        <span className="min-w-0">
          <span className="block text-xs text-muted">{label}{entry.detail && ' · ' + entry.detail}</span>
          <span className="line-clamp-2 text-sm font-semibold">{entry.title}</span>
        </span>
      </Link>;
    })}
  </div>;
}

export function CalendarPage() {
  const [params, set] = useSearchParams();
  const today = localDay();
  const date = validPeriod(params.get('date'), 'day') ? params.get('date') : today;
  const view = ['week', 'day'].includes(params.get('view')) ? params.get('view') : 'month';
  const [hidden, hide] = useState([]);
  const [filtering, showFilters] = useState(false);
  const days = calendarDays(date, view);
  const { data = [], isPending, error, refetch } = useGet('/calendar', { from: days[0], to: days.at(-1), zone: zone() });
  const byDate = new Map();
  for (const event of data) {
    if (hidden.includes(event.type)) continue;
    if (!byDate.has(event.date)) byDate.set(event.date, []);
    byDate.get(event.date).push(event);
  }
  const pick = (date) => set({ date, view }, { replace: true });
  return <div>
    <PageHeader title="Calendar" />
    <Segmented value={view} options={['Month', 'Week', 'Day'].map((label) => ({ value: label.toLowerCase(), label }))}
      onChange={(view) => set({ date, view }, { replace: true })} className="mb-3 max-w-sm" />
    <PeriodPicker label="Calendar date" unit={view} value={view === 'month' ? date.slice(0, 7) : date}
      onChange={(next) => pick(view === 'month' ? next === today.slice(0, 7) ? today : next + '-01' : next)} />
    <button type="button" className="mb-2 flex min-h-10 items-center gap-2 rounded-xl px-2 text-sm font-bold text-accent-ink hover:bg-accent-soft sm:hidden"
      onClick={() => showFilters(!filtering)} aria-expanded={filtering} aria-controls="categories">
      <ListFilter size={17} />{hidden.length ? (Object.keys(categories).length - hidden.length) + ' categories shown' : 'All categories'}
    </button>
    <div id="categories" className={cn('mb-3 flex-wrap gap-1 sm:flex', filtering ? 'flex' : 'hidden')}>
      {Object.entries(categories).map(([key, [label, color]]) => <button key={key} type="button" aria-pressed={!hidden.includes(key)}
        className="flex min-h-9 items-center gap-1.5 rounded-xl border border-line px-2 text-xs font-semibold aria-pressed:bg-card aria-[pressed=false]:opacity-50 aria-[pressed=false]:line-through"
        onClick={() => hide(hidden.includes(key) ? hidden.filter((k) => k !== key) : [...hidden, key])}>
        <span className="size-2 rounded-full" style={{ background: color }} />{label}
      </button>)}
      <button type="button" className="min-h-9 px-2 text-sm font-semibold text-accent-ink"
        onClick={() => hide(hidden.length ? [] : Object.keys(categories))}>{hidden.length ? 'Show all' : 'Clear all'}</button>
    </div>
    {error ? <ErrorState error={error} onRetry={refetch} /> : isPending ? <Skeleton className="h-64" /> :
      <Card className="p-2 sm:p-5">
        {view !== 'day' && <div className="mb-4 grid grid-cols-7 gap-1 border-b border-line pb-3">
          {days.slice(0, 7).map((day) => <span key={day} className="py-2 text-center text-xs font-semibold text-muted">{fmtDay(day, 'weekday')}</span>)}
          {days.map((day) => {
            const entries = byDate.get(day) || [];
            const types = [...new Set(entries.map((e) => e.type))];
            return <button type="button" key={day} aria-label={fmtDay(day) + ', ' + entries.length + ' entries'} aria-pressed={date === day}
              aria-current={today === day ? 'date' : undefined} onClick={() => set({ date: day, view: 'day' })}
              className={cn('flex min-h-12 flex-col items-center justify-center gap-1 rounded-xl text-sm font-bold sm:min-h-16',
                view === 'month' && !day.startsWith(date.slice(0, 7)) && 'text-muted',
                day === today && 'ring-1 ring-accent', day === date ? 'bg-accent text-on-accent' : 'hover:bg-sunken')}>
              {Number(day.slice(-2))}
              <span className="flex h-2 items-center gap-0.5">
                {types.slice(0, 3).map((type) => <span key={type} className="size-1.5 rounded-full" style={{ background: day === date ? 'currentColor' : categories[type]?.[1] }} />)}
                {types.length > 3 && '+'}
              </span>
            </button>;
          })}
        </div>}
        <div className="flex flex-wrap items-center justify-between gap-1 px-2">
          <h2 className="text-lg font-bold">{fmtDay(date, 'long')}</h2>
          <Link className="py-2 text-sm font-semibold text-accent-ink" to={'/timeline?date=' + date}>Full timeline →</Link>
        </div>
        <Agenda events={byDate.get(date) || []} />
      </Card>}
  </div>;
}
