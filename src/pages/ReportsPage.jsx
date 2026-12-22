import { YearReview } from '@/components/YearReview';
import { ReportTrends } from '@/components/ReportTrends';
import { useState } from 'react';
import { useGet } from '@/api/hooks';
import { PageHeader } from '@/components/PageHeader';
import { Card, SectionTitle, Skeleton, ErrorState } from '@/components/ui/bits';
import { Segmented } from '@/components/ui/Field';
import { Button } from '@/components/ui/Button';
import { PeriodPicker } from '@/components/ui/PeriodPicker';
import { localDay, fmtDay } from '@/lib/dates';
import { zone } from '@/lib/calendar';
import { price } from '@/lib/expenses';
import { duration } from '@/lib/sleep';

const metrics = [
  ['tasks','Tasks done'], ['goals','Goals completed'], ['averageSleep','Average sleep',duration],
  ['consistency','Habit consistency',(v) => v + '%'], ['income','Income',price], ['expenses','Expenses',price],
  ['terms','New terms'], ['watched','Titles watched'], ['journal','Journal entries'], ['saved','Library saves'],
];
const span = (r) => fmtDay(r.from) + ' – ' + fmtDay(r.to);

function Comparison({ current, previous }) {
  return <Card className="p-4">
    <SectionTitle>Period comparison</SectionTitle>
    <p className="text-sm font-semibold text-accent-ink">{span(current)}</p>
    <p className="mb-3 text-xs text-muted">Compared with {span(previous)}</p>
    <table className="w-full table-fixed text-right text-[13px] tabular-nums sm:text-base">
      <thead><tr><th className="w-[38%] text-left">Metric</th><th>Selected</th><th>Earlier</th></tr></thead>
      <tbody>{metrics.map(([key, name, format = String]) =>
        <tr key={key} className="border-t border-line">
          <th className="py-3 text-left font-normal text-muted" scope="row">{name}</th>
          {[current, previous].map((r) => <td key={r.from} className="pl-1 first-of-type:font-bold">
            {r.totals[key] == null ? '—' : format(r.totals[key])}</td>)}
        </tr>)}</tbody>
    </table>
    <p className="mt-3 text-xs leading-relaxed text-muted">Sleep averages use logged wake dates only. Habit rates use current active schedules.
      Weekly targets are capped at the number of eligible days. Dashes mean no measurements.</p>
  </Card>;
}

export function ReportsPage() {
  const today = localDay();
  const [date, select] = useState(today);
  const [unit, set] = useState('month');
  const { data, error, isPending, refetch } = useGet('/reports', { unit, date, today, zone:zone() });
  const year = Number(date.slice(0,4));
  const current = Number(today.slice(0,4));
  return <div>
    <PageHeader title="Life Report" />
    <Segmented className="mb-4 max-w-md" value={unit} onChange={set}
      options={['week','month','year'].map((value) => ({ value, label:value[0].toUpperCase() + value.slice(1) }))} />
    {unit === 'year' ? <div className="mb-4 flex flex-wrap items-center gap-3">
      <Button variant="secondary" disabled={year <= 1001} aria-label="Previous year" onClick={() => select((year-1) + '-01-01')}>←</Button>
      <strong>{year}</strong>
      <Button variant="secondary" disabled={year >= current} aria-label="Next year" onClick={() => select((year+1) + '-01-01')}>→</Button>
      <Button variant="soft" onClick={() => select(today)}>This year</Button>
    </div> : <PeriodPicker key={unit} label="Report date" unit={unit} value={unit === 'month' ? date.slice(0,7) : date}
      max={unit === 'month' ? today.slice(0,7) : today}
      onChange={(v) => select(unit === 'month' ? v + '-01' : v)} />}
    {isPending ? <Skeleton className="h-72" /> : error ? <ErrorState error={error} onRetry={refetch} /> :
      <div className="space-y-4">
        {unit === 'year' && <YearReview current={data.current} previous={data.previous} />}
        <Comparison {...data} />
        <ReportTrends days={data.current.days} unit={unit} />
      </div>}
  </div>;
}
