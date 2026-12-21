import { Moon, Pencil, Sun } from 'lucide-react';
import { SleepSheet } from '@/components/editors/SleepSheet';
import { useGet } from '@/api/hooks';
import { AddEntry, useEntryEditor } from '@/components/editors/EntrySheet';
import { PeriodPicker } from '@/components/ui/PeriodPicker';
import { PageHeader } from '@/components/PageHeader';
import { Button } from '@/components/ui/Button';
import { Card, Empty, ErrorState, Skeleton } from '@/components/ui/bits';
import { WeekChart } from '@/components/ui/Charts';
import { fmtDay, localDay, toDay } from '@/lib/dates';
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
  const { data = [], isPending, error, refetch } = useGet('/sleep', { from: week[0], to: week.at(-1) });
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
                const Icon = overnight ? Moon : Sun;
                return (
                  <button key={item.id} type="button" className="flex w-full items-center gap-3 py-4 text-left hover:text-accent" onClick={() => editor.open(item)}>
                    <Icon className="h-5 w-5 shrink-0 text-muted" />
                    <span className="min-w-0 flex-1">
                      <span className="block font-bold">{item.label || (overnight ? 'Overnight sleep' : 'Sleep')}</span>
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
        </>
      )}
      {editor.entry && <SleepSheet item={editor.entry} day={day} onClose={editor.close} onSaved={(item) => select(item.sleepDate)} />}
    </div>
  );
}
