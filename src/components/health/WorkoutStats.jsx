import { useGet } from '@/api/hooks';
import { fmtDay } from '@/lib/dates';
import { duration } from '@/lib/sleep';
import { StatGrid, Stat } from '../TrackerStats';
import { Card, ErrorState, SectionTitle, Skeleton } from '../ui/bits';
import { BarChart, ChartGrid } from '../ui/Charts';
import { PeriodPicker } from '../ui/PeriodPicker';

const volume = (kg) => kg.toLocaleString(undefined, { maximumFractionDigits: 2 }) + ' kg';

export function WorkoutStats({ log }) {
  const through = log.week.at(-1) < log.today ? log.week.at(-1) : log.today;
  const { data, error, isPending, refetch } = useGet('/workout-stats', { through });
  const week = data?.weeks.at(-1);
  return <div>
    <PeriodPicker label="Training week" unit="week" value={log.day} onChange={log.select} max={log.today} />
    {isPending ? <Skeleton className="h-48" /> : error ? <ErrorState error={error} onRetry={refetch} /> :
      <div className="space-y-4">
        <Card className="p-4">
          <SectionTitle>{fmtDay(week.start, 'month')} – {fmtDay(through)}</SectionTitle>
          <p className="text-sm text-muted">{week.sessions} {week.sessions === 1 ? 'workout' : 'workouts'} · {duration(week.minutes)}</p>
          <StatGrid>
            <Stat label="Sets" value={week.sets} />
            <Stat label="Reps" value={week.reps} />
            <Stat label="Volume" value={volume(week.volume)} />
            <Stat label="Previous week" value={volume(data.weeks.at(-2).volume)} />
          </StatGrid>
        </Card>
        <ChartGrid>
          <BarChart title="Training volume" subtitle="Reps × entered kg per set. Bodyweight sets contribute 0 kg."
            rows={data.weeks.map((w) => ({ label: fmtDay(w.start, 'month'), value: w.volume, highlighted: w === week }))} format={volume} />
          {week.muscles.length ? <BarChart title="Sets by muscle group" subtitle="Selected week"
            rows={week.muscles.map((m) => ({ label: m.name, value: m.sets })).sort((a, b) => b.value - a.value)} /> :
            <Card className="p-4 text-sm text-muted">No muscle groups logged this week.</Card>}
        </ChartGrid>
        <Card className="p-4">
          <SectionTitle>Personal records</SectionTitle>
          <p className="mb-3 text-sm text-muted">Heaviest set per exercise through {fmtDay(through)}. For equal loads, the most reps win.</p>
          {!data.records.length && <p className="text-sm">Complete a workout to see your records.</p>}
          {data.records.map((r) => <div key={r.name} className="flex flex-wrap items-center justify-between gap-2 border-t border-line py-3">
            <span><strong className="block text-sm">{r.name}</strong><span className="text-xs text-muted">{fmtDay(r.date)}</span></span>
            <strong className="text-sm text-accent-ink">{r.kg ? volume(r.kg) : 'Bodyweight'} × {r.reps}</strong>
          </div>)}
        </Card>
        <Card className="p-4">
          <SectionTitle>Muscle group history</SectionTitle>
          {data.weeks.slice().reverse().map((w) => <details key={w.start} className="border-t border-line py-2 text-sm">
            <summary className="cursor-pointer py-1.5 font-semibold">Week of {fmtDay(w.start)} · {w.sets} sets</summary>
            {!w.sets && <p className="text-muted">No workouts recorded.</p>}
            {w.muscles.map((m) => <p className="py-1 text-muted" key={m.name}>{m.name} · {m.sets} sets · {m.reps} reps · {volume(m.volume)}</p>)}
          </details>)}
        </Card>
      </div>}
  </div>;
}
