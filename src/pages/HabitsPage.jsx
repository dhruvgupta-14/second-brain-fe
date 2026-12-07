import { Archive, Pencil, Plus, Repeat } from 'lucide-react';
import { useState } from 'react';
import { useGet } from '@/api/hooks';
import { useEditors } from '@/components/editors/EditorsProvider';
import { PageHeader } from '@/components/PageHeader';
import { Streak, WeekDots } from '@/components/rows';
import { Button, IconButton } from '@/components/ui/Button';
import { Card, Empty, ErrorState, Progress, Skeleton } from '@/components/ui/bits';
import { localDay } from '@/lib/dates';
import { habitFrequency } from '@/lib/labels';
import { useEditParam } from '@/lib/useEditParam';

export function HabitsPage() {
  const editors = useEditors();
  const [archived, setArchived] = useState(false);
  const { data = [], isPending, error, refetch } = useGet('/habits', { today: localDay(), archived: archived ? 'true' : 'false' });
  useEditParam('habits', editors.habit);

  const doneToday = data.filter((h) => h.stats?.doneToday).length;
  const due = data.filter((h) => h.stats?.dueToday).length;

  return (
    <div>
      <PageHeader
        title={archived ? 'Archived habits' : 'Habits'}
        subtitle={!archived && data.length ? `${doneToday} of ${due} done today` : 'Small things, done often.'}
        actions={
          <>
            <IconButton label={archived ? 'Show active habits' : 'Show archived habits'} icon={archived ? Repeat : Archive} variant="secondary" onClick={() => setArchived((a) => !a)} />
            <Button onClick={() => editors.habit()} className="hidden sm:inline-flex">
              <Plus className="h-4 w-4" /> New habit
            </Button>
          </>
        }
      />
      {error && <ErrorState error={error} onRetry={refetch} />}
      {isPending ? (
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          <Skeleton className="h-36" />
          <Skeleton className="h-36" />
        </div>
      ) : data.length === 0 ? (
        archived ? (
          <Empty icon={Archive} title="No archived habits" />
        ) : (
          <Empty icon={Repeat} title="No habits yet" action={<Button onClick={() => editors.habit()}><Plus className="h-4 w-4" /> Add your first habit</Button>}>
            Pick one tiny thing you want to do most days. Tap the days to check it off.
          </Empty>
        )
      ) : (
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          {data.map((h) => (
            <HabitCard key={h.id} habit={h} />
          ))}
          <button
            type="button"
            onClick={() => editors.habit()}
            className="flex min-h-36 items-center justify-center gap-2 rounded-3xl border-2 border-dashed border-line font-semibold text-muted transition hover:border-accent/50 hover:text-accent sm:hidden"
          >
            <Plus className="h-5 w-5" /> New habit
          </button>
        </div>
      )}
    </div>
  );
}

function HabitCard({ habit }) {
  const editors = useEditors();
  const s = habit.stats ?? {};
  const weekPct = s.week?.target ? Math.min(100, (s.week.done / s.week.target) * 100) : 0;
  return (
    <Card className="space-y-4 p-4">
      <div className="flex items-start gap-2">
        <div className="min-w-0 flex-1">
          <p className="truncate text-[16px] font-bold">{habit.name}</p>
          <p className="text-[13px] text-muted">{habitFrequency(habit)}</p>
        </div>
        <Streak streak={s.streak} className="mt-1 text-[14px]" />
        <IconButton label="Edit habit" icon={Pencil} size="iconSm" onClick={() => editors.habit(habit)} />
      </div>
      <WeekDots habit={habit} />
      <div className="space-y-1.5">
        <div className="flex justify-between text-[12px] font-semibold text-muted">
          <span>
            This week {s.week?.done ?? 0}/{s.week?.target ?? 0}
          </span>
          {s.rate30 != null && <span>30-day {s.rate30}%</span>}
        </div>
        <Progress value={weekPct} color="var(--good)" />
      </div>
    </Card>
  );
}
