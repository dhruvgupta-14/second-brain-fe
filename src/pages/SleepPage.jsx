import { Moon, Pencil, Sun } from 'lucide-react';
import { SleepSheet } from '@/components/editors/SleepSheet';
import { useGet } from '@/api/hooks';
import { AddEntry, useEntryEditor } from '@/components/editors/EntrySheet';
import { PeriodPicker } from '@/components/ui/PeriodPicker';
import { PageHeader } from '@/components/PageHeader';
import { Button } from '@/components/ui/Button';
import { Card, Empty, ErrorState, Skeleton } from '@/components/ui/bits';
import { WeekChart } from '@/components/ui/Charts';
import { addDays, fmtDay, localDay, toDay } from '@/lib/dates';
import { sleepStats } from '@/lib/sleepStats';
import { validPeriod, weekDays } from '@/lib/periods';
import { duration } from '@/lib/sleep';

const time = (iso) => new Date(iso).toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' });

export function SleepPage() {
  const editor = useEntryEditor('/sleep');
  const today = localDay();
  const date = editor.params.get('date');
  const day = validPeriod(date, 'day') ? date : today;
  const select = (date) => editor.setParams({ date }, { replace: true });
  const week = weekDays(day);
  const previous = week.map((d) => addDays(d, -7));
  const { data = [], isPending, error, refetch } = useGet('/sleep', { from: previous[0], to: week.at(-1) });
  const days = week.filter((d) => d <= today);
  const stats = sleepStats(data, days);
  const before = sleepStats(data, previous.slice(0, days.length));
  const totals = new Map();
  for (const session of data) {
    totals.set(session.sleepDate, (totals.get(session.sleepDate) ?? 0) + session.durationMinutes);
  }
  const sessions = data.filter((session) => session.sleepDate === day);

  return (
    <div>
      <PageHeader title="Sleep" subtitle="Nights and naps count toward the day you wake up."
        actions={<AddEntry label="Log sleep" onClick={() => editor.open({})} />} />
      <PeriodPicker label="Wake date" value={day} onChange={select} />
      {isPending ? <Skeleton className="h-72" /> : error ? <ErrorState error={error} onRetry={refetch} /> : (
        <>
          <Card className="mb-5 p-4 sm:p-6">
            <div className="flex items-center gap-3">
              <span className="grid h-12 w-12 place-items-center rounded-2xl bg-accent-soft text-accent-ink"><Moon className="h-6 w-6" /></span>
              <div aria-live="polite">
                <p className="text-[13px] font-semibold text-muted">{day === today ? 'Today' : fmtDay(day, 'weekday')} · {fmtDay(day)}</p>
                <div className="flex flex-wrap items-baseline gap-x-3">
                  <span className="font-display text-3xl font-semibold tabular-nums">{duration(totals.get(day) ?? 0)}</span>
                  <span className="text-sm text-muted">{sessions.length} {sessions.length === 1 ? 'session' : 'sessions'}</span>
                </div>
              </div>
            </div>
            <div className="mt-5">
              <WeekChart label="Sleep this week" week={week} selected={day} onSelect={select}
                valueFor={(date) => totals.get(date)} format={duration} minimumScale={480}
                compact={(minutes) => `${Math.floor(minutes / 60)}:${String(minutes % 60).padStart(2, '0')}`} />
            </div>
          </Card>
          {!sessions.length ? (
            <Empty icon={Moon} title="No sleep logged for this day" action={<Button variant="soft" onClick={() => editor.open({})}>Log a session</Button>}>
              Add your main sleep and any naps separately.
            </Empty>
          ) : (
            <Card className="divide-y divide-line/70 px-4">
              {sessions.map((item) => {
                const overnight = toDay(new Date(item.startAt)) !== item.sleepDate;
                const nap = item.kind === 'nap' || stats.naps.includes(item);
                const Icon = nap ? Sun : Moon;
                return (
                  <button key={item.id} type="button" className="flex w-full items-center gap-3 py-4 text-left hover:text-accent" onClick={() => editor.open(item)}>
                    <Icon className="h-5 w-5 shrink-0 text-muted" />
                    <span className="min-w-0 flex-1">
                      <span className="block font-bold">{item.label || (nap ? 'Nap' : 'Main sleep')}</span>
                      <span className="block text-[13px] text-muted">
                        {overnight && `${fmtDay(toDay(new Date(item.startAt)), 'month')} · `}{time(item.startAt)} – {time(item.endAt)}
                      </span>
                    </span>
                    <span className="shrink-0 font-semibold tabular-nums">{duration(item.durationMinutes)}</span>
                    <Pencil className="h-4 w-4 shrink-0 text-muted" />
                  </button>
                );
              })}
            </Card>
          )}
          {!!days.length && <SleepTrends stats={stats} before={before} days={days} />}
        </>
      )}
      {editor.entry && <SleepSheet item={editor.entry} day={day} onClose={editor.close} onSaved={(item) => select(item.sleepDate)} />}
    </div>
  );
}

function bedtime(value) {
  return value === null ? '—' : [Math.floor(value / 60), value % 60].map((n) => String(n).padStart(2, '0')).join(':');
}

function SleepTrends({ stats, before, days }) {
  const span = fmtDay(days[0]) + ' – ' + fmtDay(days.at(-1));
  const rows = [
    ['Days logged', (s) => s.days],
    ['Daily average', (s) => s.average === null ? '—' : duration(s.average)],
    ['Mean bedtime', (s) => bedtime(s.center)],
    ['Variation', (s) => s.variation === null ? '—' : duration(s.variation)],
    ['Naps', (s) => s.naps.length ? s.naps.length + ' · ' + duration(s.napMinutes) : '—'],
  ];
  return <Card className="mt-4 p-4">
    <h2 className="text-lg font-semibold">Sleep trends</h2>
    <p className="text-sm text-muted">{span} and the same days a week earlier</p>
    <table className="my-3 w-full text-right text-sm tabular-nums">
      <thead><tr><th /><th scope="col">Selected</th><th scope="col">Earlier</th></tr></thead>
      <tbody>{rows.map(([label, value]) => <tr className="border-t border-line" key={label}>
        <th scope="row" className="py-2 text-left font-normal text-muted">{label}</th>
        <td className="font-semibold">{value(stats)}</td><td>{value(before)}</td>
      </tr>)}</tbody>
    </table>
    {!!stats.nights.length && <div className="mb-3 flex flex-wrap gap-2">{stats.nights.map(({ date, bedtime: at }) =>
      <div key={date} className="rounded-xl bg-accent-soft px-3 py-2 text-center text-xs text-accent-ink">
        {fmtDay(date, 'weekday')}<strong className="block text-sm">{bedtime(at)}</strong>
      </div>)}</div>}
    <p className="text-xs leading-relaxed text-muted">Averages use logged days. Bedtimes are grouped by wake date.
      Variation is the average distance from your mean bedtime across at least two nights.
      Automatic mode uses the longest sleep as main unless you choose one.</p>
  </Card>;
}
