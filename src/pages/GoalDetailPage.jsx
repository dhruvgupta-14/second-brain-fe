import { Archive, ArchiveRestore, CalendarDays, Compass, Heart, Library, ListChecks, Pencil, Plus, Repeat, Target, Trash2, TrendingUp, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { toast } from 'sonner';
import { api, errorText } from '@/api/client';
import { useAction, useGet } from '@/api/hooks';
import { useEditors } from '@/components/editors/EditorsProvider';
import { ItemRow } from '@/components/library/ItemCard';
import { PageHeader } from '@/components/PageHeader';
import { useAreas } from '@/components/pickers';
import { HabitRow, TaskRow } from '@/components/rows';
import { Button } from '@/components/ui/Button';
import { Card, ErrorState, Progress, SectionTitle, Skeleton } from '@/components/ui/bits';
import { ConfirmButton } from '@/components/ui/ConfirmButton';
import { FormError, Input, Select } from '@/components/ui/Field';
import { LineChart } from '@/components/ui/LineChart';
import { daysFrom, fmtDay, localDay, timeAgo } from '@/lib/dates';
import { GOAL_STATUS, STATUS_COLOR } from '@/lib/labels';
import { GoalCard } from './GoalsPage';
import { QuickTask } from '@/components/QuickTask';

export function GoalDetailPage() {
  const { id } = useParams();
  const today = localDay();
  const { data: g, isPending, error, refetch } = useGet(`/goals/${id}`, { today });
  const { data: areas = [] } = useAreas();
  const editors = useEditors();
  const navigate = useNavigate();
  const patch = useAction('/goals', (body) => api(`/goals/${id}`, { method: 'PATCH', body }));
  const remove = useAction('/goals', () => api(`/goals/${id}`, { method: 'DELETE' }));

  if (isPending)
    return (
      <div className="space-y-4">
        <Skeleton className="h-20" />
        <Skeleton className="h-40" />
        <Skeleton className="h-60" />
      </div>
    );
  if (error) return <ErrorState error={error} onRetry={refetch} />;

  const area = areas.find((a) => a.id === g.lifeAreaId);
  const measurable = g.targetValue != null;

  return (
    <div className="space-y-5">
      <PageHeader
        back="/goals"
        eyebrow={g.parent ? `Part of: ${g.parent.title}` : area?.name ?? 'Goal'}
        title={g.title}
        actions={<Button variant="secondary" size="icon" aria-label="Edit goal" onClick={() => editors.goal(g)}><Pencil className="h-5 w-5" /></Button>}
      />

      <div className="flex flex-wrap items-center gap-2">
        <Select
          value={g.status}
          onChange={(e) => patch.mutate({ status: e.target.value }, { onSuccess: (r) => r.status === 'COMPLETED' && toast.success('Goal completed! 🎉') })}
          className="h-9 w-auto rounded-full py-0 text-[13px] font-bold"
          style={{ color: STATUS_COLOR[g.status] }}
          aria-label="Status"
        >
          {Object.entries(GOAL_STATUS).map(([k, v]) => (
            <option key={k} value={k}>
              {v}
            </option>
          ))}
        </Select>
        {area && (
          <Link to={`/areas/${area.id}`} className="inline-flex h-9 items-center gap-1.5 rounded-full bg-sunken px-3 text-[13px] font-semibold">
            <Compass className="h-4 w-4 text-muted" /> {area.name}
          </Link>
        )}
        {g.targetDate && (
          <span className="inline-flex h-9 items-center gap-1.5 rounded-full bg-sunken px-3 text-[13px] font-semibold">
            <CalendarDays className="h-4 w-4 text-muted" /> {fmtDay(g.targetDate)} · {daysFrom(g.targetDate, today)}
          </span>
        )}
      </div>

      {g.whyItMatters && (
        <Card className="flex gap-3 bg-accent-soft/50 p-4">
          <Heart className="mt-0.5 h-5 w-5 shrink-0 text-accent" />
          <div>
            <p className="text-[12px] font-bold tracking-wide text-accent-ink uppercase">Why it matters</p>
            <p className="font-display text-[17px] whitespace-pre-line">{g.whyItMatters}</p>
          </div>
        </Card>
      )}

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-5">
        <div className="space-y-5 lg:col-span-3">
          {measurable ? <Measurements goal={g} /> : <ManualProgress goal={g} onSave={(progress) => patch.mutate({ progress })} />}

          <Card className="p-4">
            <SectionTitle icon={ListChecks} action={g.doneTaskCount > 0 && <span className="text-[12px] text-muted">{g.doneTaskCount} done</span>}>
              Next steps
            </SectionTitle>
            <QuickTask today={null} extra={{ goalId: g.id }} placeholder="Add a next step…" />
            <div className="-mx-2">
              {g.tasks.map((t) => (
                <TaskRow key={t.id} task={t} />
              ))}
            </div>
            {g.tasks.length === 0 && <p className="px-1 pt-2 text-sm text-muted">What’s the very next action that moves this forward?</p>}
          </Card>

          {g.description && (
            <Card className="p-4">
              <SectionTitle>Notes</SectionTitle>
              <p className="whitespace-pre-line text-[15px]">{g.description}</p>
            </Card>
          )}
        </div>

        <div className="space-y-5 lg:col-span-2">
          <Card className="p-4">
            <SectionTitle icon={Repeat} action={<button type="button" onClick={() => editors.habit({ goalId: g.id, lifeAreaId: g.lifeAreaId })} className="text-[13px] font-semibold text-accent">Add</button>}>
              Habits
            </SectionTitle>
            {g.habits.length ? (
              <div className="-mx-2">
                {g.habits.map((h) => (
                  <HabitRow key={h.id} habit={h} />
                ))}
              </div>
            ) : (
              <p className="text-sm text-muted">A habit is the engine of a goal. Add one?</p>
            )}
          </Card>

          <Card className="p-4">
            <SectionTitle icon={Target} action={<button type="button" onClick={() => editors.goal({ parentGoalId: g.id, lifeAreaId: g.lifeAreaId })} className="text-[13px] font-semibold text-accent">Add</button>}>
              Milestones
            </SectionTitle>
            {g.children.length ? (
              <div className="space-y-2">
                {g.children.map((c) => (
                  <GoalCard key={c.id} goal={c} />
                ))}
              </div>
            ) : (
              <p className="text-sm text-muted">Break big goals into smaller sub-goals.</p>
            )}
          </Card>

          <Card className="p-4">
            <SectionTitle icon={Library} action={<button type="button" onClick={() => editors.add({ tab: 'link', goalId: g.id, lifeAreaId: g.lifeAreaId })} className="text-[13px] font-semibold text-accent">Save</button>}>
              Saved for this goal
            </SectionTitle>
            {g.items.length ? (
              <div className="-mx-2">
                {g.items.map((it) => (
                  <ItemRow key={it.id} item={it} onOpen={() => editors.item(it.id)} />
                ))}
              </div>
            ) : (
              <p className="text-sm text-muted">Videos, articles and notes that help with this goal.</p>
            )}
          </Card>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2 border-t border-line pt-4">
        <Button variant="ghost" size="sm" onClick={() => patch.mutate({ isArchived: !g.isArchived }, { onSuccess: () => toast(g.isArchived ? 'Goal restored' : 'Goal archived') })}>
          {g.isArchived ? <ArchiveRestore className="h-4 w-4" /> : <Archive className="h-4 w-4" />}
          {g.isArchived ? 'Unarchive' : 'Archive'}
        </Button>
        <ConfirmButton size="sm" onConfirm={() => remove.mutate(undefined, { onSuccess: () => (toast('Goal deleted'), navigate('/goals', { replace: true })) })}>
          <Trash2 className="h-4 w-4" /> Delete goal
        </ConfirmButton>
        <span className="flex-1" />
        <span className="text-[12px] text-muted">Updated {timeAgo(g.updatedAt)}</span>
      </div>
    </div>
  );
}

/** For goals without a number: a slider saved when you let go. */
function ManualProgress({ goal, onSave }) {
  const [value, setValue] = useState(goal.progress);
  useEffect(() => {
    setValue(goal.progress);
  }, [goal.progress]);
  const commit = () => value !== goal.progress && onSave(Number(value));
  return (
    <Card className="p-5">
      <SectionTitle icon={TrendingUp}>Progress</SectionTitle>
      <div className="flex items-end gap-3">
        <span className="font-display text-5xl font-semibold tabular-nums">{value}</span>
        <span className="pb-1.5 text-xl text-muted">%</span>
      </div>
      <input
        type="range"
        min={0}
        max={100}
        step={5}
        value={value}
        onChange={(e) => setValue(Number(e.target.value))}
        onPointerUp={commit}
        onKeyUp={commit}
        onBlur={commit}
        className="mt-4 w-full accent-[var(--accent)]"
        aria-label="Progress"
      />
    </Card>
  );
}

/** For goals with a target number: log values, see the chart. */
function Measurements({ goal: g }) {
  const [value, setValue] = useState('');
  const [note, setNote] = useState('');
  const log = useAction('/goals', (body) => api(`/goals/${g.id}/progress`, { method: 'POST', body, query: { today: localDay() } }));
  const removeEntry = useAction('/goals', (entryId) => api(`/goals/${g.id}/progress/${entryId}`, { method: 'DELETE' }));
  const current = g.currentValue ?? g.startValue;
  const entries = g.progressEntries ?? [];

  const submit = (e) => {
    e.preventDefault();
    if (value === '' || Number.isNaN(Number(value))) return;
    log.mutate({ value: Number(value), note: note.trim() || null }, { onSuccess: () => (setValue(''), setNote(''), toast.success('Logged')) });
  };

  return (
    <Card className="p-5">
      <SectionTitle icon={TrendingUp}>Progress</SectionTitle>
      <div className="flex flex-wrap items-end gap-x-6 gap-y-2">
        <div>
          <p className="text-[12px] font-semibold text-muted">Now</p>
          <p className="font-display text-4xl font-semibold tabular-nums">
            {current ?? '—'} <span className="text-lg text-muted">{g.unit}</span>
          </p>
        </div>
        <div>
          <p className="text-[12px] font-semibold text-muted">Target</p>
          <p className="font-display text-2xl font-semibold text-good tabular-nums">
            {g.targetValue} <span className="text-base">{g.unit}</span>
          </p>
        </div>
        {g.startValue != null && (
          <div>
            <p className="text-[12px] font-semibold text-muted">Started at</p>
            <p className="font-display text-2xl text-muted tabular-nums">{g.startValue}</p>
          </div>
        )}
      </div>
      <div className="mt-4 flex items-center gap-3">
        <Progress value={g.progress} className="h-3 flex-1" />
        <span className="text-sm font-bold tabular-nums">{g.progress}%</span>
      </div>

      {entries.length > 1 && (
        <div className="mt-4">
          <LineChart points={entries} target={g.targetValue} unit={g.unit ?? ''} />
        </div>
      )}

      <form onSubmit={submit} className="mt-4 grid grid-cols-[1fr_auto] gap-2 sm:grid-cols-[9rem_1fr_auto]">
        <Input type="number" step="any" inputMode="decimal" value={value} onChange={(e) => setValue(e.target.value)} placeholder={`New value${g.unit ? ` (${g.unit})` : ''}`} aria-label="New value" />
        <Input value={note} onChange={(e) => setNote(e.target.value)} placeholder="Note (optional)" maxLength={300} aria-label="Note" className="col-span-2 row-start-2 sm:col-span-1 sm:row-start-auto" />
        <Button type="submit" loading={log.isPending} disabled={value === ''} className="h-full">
          <Plus className="h-4 w-4" /> Log
        </Button>
      </form>
      <FormError>{errorText(log.error)}</FormError>

      {entries.length > 0 && (
        <details className="mt-3">
          <summary className="cursor-pointer text-[13px] font-semibold text-muted">History ({entries.length})</summary>
          <ul className="mt-2 divide-y divide-line">
            {[...entries].reverse().map((e) => (
              <li key={e.id} className="flex items-center gap-3 py-2 text-sm">
                <span className="w-20 font-bold tabular-nums">
                  {e.value} {g.unit}
                </span>
                <span className="min-w-0 flex-1 truncate text-muted">{e.note}</span>
                <span className="text-[12px] text-muted">{timeAgo(e.recordedAt)}</span>
                <button type="button" aria-label="Delete entry" onClick={() => removeEntry.mutate(e.id)} className="rounded p-1 text-muted hover:bg-bad-soft hover:text-bad">
                  <X className="h-3.5 w-3.5" />
                </button>
              </li>
            ))}
          </ul>
        </details>
      )}
    </Card>
  );
}
