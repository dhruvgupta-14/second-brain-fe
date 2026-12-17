import { ChevronLeft, ChevronRight, Copy, Pencil, Utensils } from 'lucide-react';
import { useState } from 'react';
import { useGet } from '@/api/hooks';
import { AddEntry, useEntryEditor } from '@/components/editors/EntrySheet';
import { FoodSheet, RepeatMealSheet } from '@/components/editors/FoodSheet';
import { PageHeader } from '@/components/PageHeader';
import { Stat } from '@/components/TrackerStats';
import { Button, IconButton } from '@/components/ui/Button';
import { Card, Empty, ErrorState, Progress, SectionTitle, Skeleton } from '@/components/ui/bits';
import { Input } from '@/components/ui/Field';
import { cn } from '@/lib/cn';
import { addDays, fmtDay, localDay, parseDay, toDay } from '@/lib/dates';
import { displayTime, minutes, weekStats } from '@/lib/food';
import { duration } from '@/lib/sleep';

export function FoodPage() {
  const editor = useEntryEditor('/food');
  const [repeat, setRepeat] = useState(false);
  const today = localDay();
  const date = editor.params.get('date');
  const day = /^[1-9]\d{3}-\d{2}-\d{2}$/.test(date) && date <= today && toDay(parseDay(date)) === date ? date : today;
  const select = (date) => editor.setParams({ date }, { replace: true });
  const monday = addDays(day, -((parseDay(day).getDay() + 6) % 7));
  const week = Array.from({ length: 7 }, (_, i) => addDays(monday, i));
  const { data = [], isPending, error, refetch } = useGet('/food', { from: monday, to: week[6] });
  const stats = weekStats(data);
  const entries = stats.byDay.get(day) ?? [];
  const add = () => editor.open({});

  return (
    <div>
      <PageHeader title="Food" actions={<AddEntry label="Log food" onClick={add} />} />
      <div className="mb-4 flex flex-wrap items-center gap-2">
        <IconButton label="Previous week" icon={ChevronLeft} variant="secondary" onClick={() => select(addDays(day, -7))} />
        <Input aria-label="Food log date" className="w-auto min-w-0 bg-card px-2" type="date" value={day}
          min="1000-01-01" max={today} onChange={(e) => e.target.value && select(e.target.value)} />
        <IconButton label="Next week" icon={ChevronRight} variant="secondary" disabled={week[6] >= today}
          onClick={() => select(addDays(day, 7) > today ? today : addDays(day, 7))} />
        {today !== day && <Button variant="soft" onClick={() => select(today)}>Today</Button>}
      </div>
      {isPending ? <Skeleton className="h-60" /> : error ? <ErrorState error={error} onRetry={refetch} /> : (
        <div className="space-y-4">
          <Card className="p-3 sm:p-5">
            <div className="mb-3 flex items-center justify-between gap-2 px-1 text-[13px] font-semibold text-muted">
              <span>{fmtDay(monday, 'month')} – {fmtDay(week[6], 'month')}</span>
              <span>{stats.byDay.size} of 7 days logged</span>
            </div>
            <div className="grid grid-cols-7 gap-1 sm:gap-2">
              {week.map((d) => {
                const count = stats.byDay.get(d)?.length ?? 0;
                return (
                  <button key={d} type="button" onClick={() => select(d)} aria-pressed={day === d} disabled={d > today}
                    aria-label={`${fmtDay(d)}, ${count} entries`}
                    className={cn('flex flex-col items-center gap-1 rounded-2xl py-2 text-xs font-semibold tabular-nums disabled:opacity-40',
                      day === d ? 'bg-accent text-on-accent' : 'bg-sunken text-muted enabled:hover:text-accent')}>
                    <span>{fmtDay(d, 'weekday')}</span>
                    <span className="text-lg font-bold">{Number(d.slice(-2))}</span>
                    <span className="flex items-center gap-1"><Utensils className="h-3 w-3" />{count || '–'}</span>
                  </button>
                );
              })}
            </div>
            {entries.length > 0 && <DailyStats entries={entries} />}
          </Card>

          <section>
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2 px-1">
              <h2 className="text-xl font-semibold">{day === today ? 'Today' : fmtDay(day, 'long')}</h2>
              <Button variant="secondary" size="sm" onClick={() => setRepeat(true)}><Copy className="h-4 w-4" /> Repeat meal</Button>
            </div>
            {entries.length ? <Timeline entries={entries} open={editor.open} /> : (
              <Empty title="No food logged for this day" icon={Utensils} action={<Button variant="soft" onClick={add}>Log a meal or snack</Button>} />
            )}
          </section>
          {data.length > 0 && <WeeklyStats stats={stats} />}
        </div>
      )}
      {repeat && <RepeatMealSheet day={day} onClose={() => setRepeat(false)} onPick={(item) => { setRepeat(false); editor.open(item); }} />}
      {editor.entry && <FoodSheet item={editor.entry} day={day} onClose={editor.close} onSaved={(item) => select(item.date)} />}
    </div>
  );
}

function DailyStats({ entries }) {
  const first = entries[0].time;
  const last = entries.at(-1).time;
  const recorded = entries.filter((item) => item.calories != null);
  const kcal = recorded.reduce((sum, entry) => sum + entry.calories, 0);
  return (
    <dl className="mt-4 grid grid-cols-2 gap-4 border-t border-line px-1 pt-4 sm:grid-cols-3 lg:grid-cols-5">
      <Stat label="Meals & snacks" value={entries.length} />
      <Stat label="First meal" value={displayTime(first)} />
      <Stat label="Last meal" value={displayTime(last)} />
      <Stat label="Eating window" value={entries.length > 1 ? duration(minutes(last) - minutes(first)) : '—'} />
      <Stat label="Calories logged" value={recorded.length ? `${kcal.toLocaleString()} kcal` : '—'}
        detail={recorded.length < entries.length ? `${recorded.length} of ${entries.length} entries` : null} />
    </dl>
  );
}

function Timeline({ entries, open }) {
  return (
    <Card className="divide-y divide-line px-4">
      {entries.map((item) => (
        <button key={item.id} type="button" className="group flex w-full items-start gap-3 py-4 text-left sm:gap-5" onClick={() => open(item)}>
          <time className="w-16 shrink-0 pt-0.5 text-xs font-bold text-muted tabular-nums sm:w-20 sm:text-sm">{displayTime(item.time)}</time>
          <span className="min-w-0 flex-1 border-l-2 border-accent/40 pl-3">
            <span className="flex flex-wrap items-baseline gap-x-2">
              <span className="font-bold group-hover:text-accent">{item.meal}</span>
              {item.calories != null && <span className="text-xs font-semibold text-accent-ink">{item.calories} kcal</span>}
            </span>
            <span className="mt-0.5 block whitespace-pre-wrap">{item.food}</span>
            {item.notes && <span className="mt-1 block text-sm whitespace-pre-wrap text-muted">{item.notes}</span>}
          </span>
          <Pencil className="mt-1 h-4 w-4 shrink-0 text-muted" />
        </button>
      ))}
    </Card>
  );
}

function WeeklyStats({ stats }) {
  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <Card className="p-5">
        <SectionTitle>Meal consistency</SectionTitle>
        <p className="mb-3 text-[13px] text-muted">Days each meal was logged this week</p>
        <div className="space-y-3">
          {stats.mealDays.map(([name, days]) => (
            <div key={name} className="grid grid-cols-[1fr_1fr_auto] items-center gap-3 text-[13px]">
              <span>{name}</span>
              <Progress value={days.size / 7 * 100} />
              <span className="font-semibold tabular-nums">{days.size} / 7</span>
            </div>
          ))}
        </div>
      </Card>
      <Card className="p-5">
        <SectionTitle>Frequent foods</SectionTitle>
        {stats.frequent.length ? (
          <ul className="divide-y divide-line">
            {stats.frequent.map(([food, count]) => (
              <li key={food} className="flex items-start justify-between gap-3 py-2 text-sm">
                <span className="line-clamp-2 first-letter:uppercase">{food}</span>
                <span className="shrink-0 font-semibold text-muted">{count} times</span>
              </li>
            ))}
          </ul>
        ) : <p className="text-sm text-muted">Foods you log more than once this week will appear here. Separate foods with commas to track each one.</p>}
      </Card>
    </div>
  );
}
