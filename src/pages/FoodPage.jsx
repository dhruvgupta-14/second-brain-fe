import { Copy, Pencil, Utensils } from 'lucide-react';
import { useState } from 'react';
import { useGet } from '@/api/hooks';
import { AddEntry, useEntryEditor } from '@/components/editors/EntrySheet';
import { FoodSheet, RepeatMealSheet } from '@/components/editors/FoodSheet';
import { PeriodPicker } from '@/components/ui/PeriodPicker';
import { PageHeader } from '@/components/PageHeader';
import { Stat, StatGrid } from '@/components/TrackerStats';
import { Button } from '@/components/ui/Button';
import { Card, Empty, ErrorState, SectionTitle, Skeleton } from '@/components/ui/bits';
import { BarChart, ChartGrid, WeekChart } from '@/components/ui/Charts';
import { fmtDay, localDay } from '@/lib/dates';
import { validPeriod, weekDays } from '@/lib/periods';
import { displayTime, minutes, weekStats } from '@/lib/food';
import { duration } from '@/lib/sleep';

export function FoodPage() {
  const editor = useEntryEditor('/food');
  const [repeat, setRepeat] = useState(false);
  const today = localDay();
  const date = editor.params.get('date');
  const day = validPeriod(date, 'day', today) ? date : today;
  const select = (date) => editor.setParams({ date }, { replace: true });
  const week = weekDays(day);
  const monday = week[0];
  const { data = [], isPending, error, refetch } = useGet('/food', { from: monday, to: week.at(-1) });
  const stats = weekStats(data);
  const entries = stats.byDay.get(day) ?? [];
  const add = () => editor.open({});

  return (
    <div>
      <PageHeader title="Food" actions={<AddEntry label="Log food" onClick={add} />} />
      <PeriodPicker label="Food log date" unit="week" value={day} onChange={select} max={today} />
      {isPending ? <Skeleton className="h-60" /> : error ? <ErrorState error={error} onRetry={refetch} /> : (
        <div className="space-y-4">
          <Card className="p-3 sm:p-5">
            <div className="mb-3 flex items-center justify-between gap-2 px-1 text-[13px] font-semibold text-muted">
              <span>{fmtDay(monday, 'month')} – {fmtDay(week.at(-1), 'month')}</span>
              <span>{stats.byDay.size} of {week.length} days logged</span>
            </div>
            <WeekChart label="Food entries this week" week={week} selected={day} onSelect={select} maxDate={today}
              valueFor={(date) => stats.byDay.get(date)?.length} compact={String}
              format={(count) => `${count} ${count === 1 ? 'entry' : 'entries'}`} />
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
    <StatGrid columns={5}>
      <Stat label="Meals & snacks" value={entries.length} />
      <Stat label="First meal" value={displayTime(first)} />
      <Stat label="Last meal" value={displayTime(last)} />
      <Stat label="Eating window" value={entries.length > 1 ? duration(minutes(last) - minutes(first)) : '—'} />
      <Stat label="Calories logged" value={recorded.length ? `${kcal.toLocaleString()} kcal` : '—'}
        detail={recorded.length < entries.length ? `${recorded.length} of ${entries.length} entries` : null} />
    </StatGrid>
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
    <ChartGrid>
      <BarChart title="Meal consistency" subtitle="Days each meal was logged this week" max={7}
        rows={stats.mealDays.map(([label, days]) => ({ label, value: days.size }))}
        format={(days) => `${days} / 7`} />
      <Card className="p-4 sm:p-5">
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
    </ChartGrid>
  );
}
