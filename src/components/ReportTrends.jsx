import { activity, trends } from '@/lib/analytics';
import { fmtDay, parseDay } from '@/lib/dates';
import { price } from '@/lib/expenses';
import { BarChart, ChartGrid } from './ui/Charts';
import { Card, SectionTitle } from './ui/bits';

export function ReportTrends({ days, unit }) {
  const { ranked, groups, coefficient } = trends(days, unit);
  const max = Math.max(1, ...days.map(activity));
  const label = (r) => fmtDay(r.date, unit === 'year' ? 'monthYear' : 'month');
  const offset = (parseDay(days[0].date).getDay() + 6) % 7;
  return <>
    <Card className="p-4">
      <SectionTitle>Activity by day</SectionTitle>
      <p className="mb-3 text-xs text-muted">Monday at the top. Darker squares mean more completed tasks, goals, habit logs, new terms, saves, journal entries and watched titles.</p>
      <div className="overflow-x-auto pb-2">
        <div className="grid w-max grid-flow-col grid-rows-7 gap-1">
          {Array.from({length:offset}, (_,i) => <span key={i} />)}
          {days.map((d) => <a key={d.date} href={'/timeline?date=' + d.date}
            title={fmtDay(d.date) + ' · ' + activity(d)} aria-label={fmtDay(d.date) + ', ' + activity(d) + ' activities'}
            className={'size-4 rounded-sm ' + (activity(d) ? 'bg-accent' : 'bg-line')}
            style={{ opacity:activity(d) ? 0.3 + 0.7 * activity(d) / max : 1 }} />)}
        </div>
      </div>
      <p className="mt-2 text-xs text-muted">Tap a day to open its timeline.</p>
    </Card>
    <ChartGrid>
      <BarChart title="Spending" subtitle={unit === 'year' ? 'Monthly totals' : unit === 'month' ? 'Weekly totals from the first included date' : 'Daily totals'}
        rows={groups.map((r) => ({ label:label(r), value:r.expenses }))} format={price} />
      <BarChart title="Habit consistency" subtitle="Weekly targets count on the last included day of the week. Empty periods are omitted."
        rows={groups.filter((g) => g.target).map((r) => ({ label:label(r), value:Math.round(100 * r.met / r.target) }))}
        max={100} format={(v) => v + '%'} />
      <BarChart title="Tasks per weekday" subtitle={ranked[0]?.value ? 'Highest average · ' + ranked[0].label : 'No completed tasks'}
        rows={ranked} format={(v) => v.toFixed(1)} />
      <Card className="space-y-3 p-4">
        <SectionTitle>Sleep and tasks</SectionTitle>
        <strong className="text-2xl">{coefficient == null ? '—' : coefficient.toFixed(2)}</strong>
        <p className="text-sm text-muted">{days.filter((r) => r.sleep).length} days with sleep logged.
          Pearson correlation compares sleep duration with completed tasks on the wake date.
          It requires at least seven days and variation in both measures. Correlation alone cannot show cause.</p>
      </Card>
    </ChartGrid>
  </>;
}
