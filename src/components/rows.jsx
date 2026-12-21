import { affectedQueries } from '@/api/affectedQueries';
import { useQueryClient } from '@tanstack/react-query';
import { CalendarDays, Clock, Flame, Target } from 'lucide-react';
import { toast } from 'sonner';
import { api } from '@/api/client';
import { useAction } from '@/api/hooks';
import { cn } from '@/lib/cn';
import { addDays, fmtDay, localDay, relativeDay } from '@/lib/dates';
import { habitFrequency, PRIORITY_COLOR } from '@/lib/labels';
import { useEditors } from './editors/EditorsProvider';
import { CheckCircle } from './ui/bits';

/** Tick a task done / undone (instantly on screen), with an Undo toast. */
export function useToggleTask() {
  const qc = useQueryClient();
  const toggle = useAction('/tasks', ({ id, done }) => api(`/tasks/${id}`, { method: 'PATCH', body: { status: done ? 'DONE' : 'TODO' } }));
  const run = (task, done) => {
    qc.setQueriesData(affectedQueries('/tasks'), (old) => mapById(old, task.id, (t) => ({ ...t, status: done ? 'DONE' : 'TODO' })));
    toggle.mutate({ id: task.id, done }, { onError: () => qc.invalidateQueries(affectedQueries('/tasks')) });
  };
  return (task, done) => {
    run(task, done);
    if (done) toast.success('Nice — done!', { description: task.title, action: { label: 'Undo', onClick: () => run(task, false) } });
  };
}

/** Return `node` with every object whose id matches replaced by fn(object). Untouched branches keep their identity. */
export function mapById(node, id, fn) {
  if (Array.isArray(node)) {
    let changed = false;
    const out = node.map((n) => {
      const m = mapById(n, id, fn);
      if (m !== n) changed = true;
      return m;
    });
    return changed ? out : node;
  }
  if (!node || typeof node !== 'object') return node;
  if (node.id === id) return fn(node);
  let changed = false;
  const out = {};
  for (const [k, v] of Object.entries(node)) {
    out[k] = v && typeof v === 'object' ? mapById(v, id, fn) : v;
    if (out[k] !== v) changed = true;
  }
  return changed ? out : node;
}

export function TaskRow({ task, showMeta = true, showDueDate = true, onToggle }) {
  const editors = useEditors();
  const toggleTask = useToggleTask();
  const done = task.status === 'DONE';
  const today = localDay();
  const overdue = !done && task.dueDate && task.dueDate < today;

  return (
    <div className="group flex items-start gap-3 rounded-2xl px-2 py-2.5 transition hover:bg-sunken/70">
      <div className="pt-0.5">
        <CheckCircle checked={done} label={done ? 'Mark not done' : 'Mark done'} onChange={(v) => (onToggle ? onToggle(task, v) : toggleTask(task, v))} />
      </div>
      <button type="button" onClick={() => editors.task(task)} className="min-w-0 flex-1 text-left">
        <p className={cn('text-[15px] leading-snug font-medium', done && 'text-muted line-through decoration-muted/60')}>
          {task.priority === 'HIGH' && !done && <span className="mr-1.5 inline-block h-2 w-2 rounded-full align-middle" style={{ background: PRIORITY_COLOR.HIGH }} aria-label="High priority" />}
          {task.title}
        </p>
        {showMeta && ((showDueDate && task.dueDate) || task.goalTitle || task.estimatedMinutes || task.areaName) && (
          <div className="mt-0.5 flex flex-wrap items-center gap-x-3 gap-y-0.5 text-[12px] text-muted">
            {showDueDate && task.dueDate && (
              <span className={cn('inline-flex items-center gap-1', overdue && 'font-semibold text-bad')}>
                <CalendarDays className="h-3 w-3" /> {relativeDay(task.dueDate, today)}
              </span>
            )}
            {task.estimatedMinutes && (
              <span className="inline-flex items-center gap-1">
                <Clock className="h-3 w-3" /> {task.estimatedMinutes}m
              </span>
            )}
            {task.goalTitle && (
              <span className="inline-flex min-w-0 items-center gap-1">
                <Target className="h-3 w-3 shrink-0" /> <span className="truncate">{task.goalTitle}</span>
              </span>
            )}
            {!task.goalTitle && task.areaName && <span className="truncate">{task.areaName}</span>}
          </div>
        )}
      </button>
    </div>
  );
}

/** Check a habit for a given day. Optimistically flips stats so the tap feels instant. */
export function useLogHabit() {
  const qc = useQueryClient();
  const log = useAction('/habits', ({ id, date, completed }) => api(`/habits/${id}/log`, { method: 'POST', body: { date, completed, today: localDay() } }));
  return (habit, date, completed) => {
    // Instant feedback on every cached list that contains this habit.
    qc.setQueriesData(affectedQueries('/habits'), (old) => flipHabit(old, habit.id, date, completed));
    log.mutate({ id: habit.id, date, completed }, { onError: () => qc.invalidateQueries(affectedQueries('/habits')) });
  };
}

function flipHabit(node, id, date, completed) {
  return mapById(node, id, (h) => {
    if (!h.stats) return h;
    const recent = new Set(h.stats.recentDone);
    completed ? recent.add(date) : recent.delete(date);
    return { ...h, stats: { ...h.stats, recentDone: [...recent].sort(), doneToday: date === localDay() ? completed : h.stats.doneToday } };
  });
}

export function Streak({ streak, className }) {
  if (!streak?.count) return null;
  return (
    <span className={cn('inline-flex items-center gap-0.5 text-[12px] font-bold text-warn', className)} title={`${streak.count} ${streak.unit} streak`}>
      <Flame className="h-3.5 w-3.5 fill-current" />
      {streak.count}
      {streak.unit === 'week' ? 'w' : ''}
    </span>
  );
}

/** Habit with a big check for today. */
export function HabitRow({ habit }) {
  const editors = useEditors();
  const logHabit = useLogHabit();
  const today = localDay();
  const s = habit.stats ?? {};
  return (
    <div className="flex items-center gap-3 rounded-2xl px-2 py-2.5 transition hover:bg-sunken/70">
      <CheckCircle size="lg" checked={Boolean(s.doneToday)} label={s.doneToday ? `Undo ${habit.name}` : `Done: ${habit.name}`} onChange={(v) => logHabit(habit, today, v)} />
      <button type="button" onClick={() => editors.habit(habit)} className="min-w-0 flex-1 text-left">
        <p className={cn('truncate text-[15px] font-medium', s.doneToday && 'text-muted')}>{habit.name}</p>
        <p className="flex items-center gap-2 text-[12px] text-muted">
          {habitFrequency(habit)}
          {habit.frequencyType === 'WEEKLY' && s.week && (
            <span>
              · {s.week.done}/{s.week.target} this week
            </span>
          )}
        </p>
      </button>
      <Streak streak={s.streak} />
    </div>
  );
}

/** Seven tappable day dots ending today, for the Habits page. */
export function WeekDots({ habit }) {
  const logHabit = useLogHabit();
  const today = localDay();
  const done = new Set(habit.stats?.recentDone ?? []);
  const days = Array.from({ length: 7 }, (_, i) => addDays(today, i - 6));
  return (
    <div className="flex gap-1.5">
      {days.map((d) => {
        const on = done.has(d);
        return (
          <button
            key={d}
            type="button"
            aria-pressed={on}
            aria-label={`${fmtDay(d, 'long')}: ${on ? 'done' : 'not done'}`}
            onClick={() => logHabit(habit, d, !on)}
            className="flex flex-col items-center gap-1"
          >
            <span className={cn('text-[10px] font-bold uppercase', d === today ? 'text-accent' : 'text-muted')}>{fmtDay(d, 'letter')}</span>
            <span
              className={cn(
                'grid h-8 w-8 place-items-center rounded-xl text-[12px] font-bold transition sm:h-9 sm:w-9',
                on ? 'bg-good text-white shadow-sm' : 'bg-sunken text-muted hover:bg-line',
                d === today && !on && 'ring-2 ring-accent/40',
              )}
            >
              {Number(d.slice(8))}
            </span>
          </button>
        );
      })}
    </div>
  );
}
