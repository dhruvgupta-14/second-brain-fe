import { CheckCircle2, ListChecks, Plus } from 'lucide-react';
import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useGet } from '@/api/hooks';
import { useEditors } from '@/components/editors/EditorsProvider';
import { PageHeader } from '@/components/PageHeader';
import { TaskRow } from '@/components/rows';
import { Button } from '@/components/ui/Button';
import { Card, Empty, ErrorState, Skeleton } from '@/components/ui/bits';
import { Segmented } from '@/components/ui/Field';
import { addDays, fmtDay, localDay, toDay } from '@/lib/dates';
import { useEditParam } from '@/lib/useEditParam';
import { Routines } from '@/components/Routines';
import { QuickTask } from '@/components/QuickTask';

const PRIORITY_RANK = { HIGH: 0, MEDIUM: 1, LOW: 2 };

export function TasksPage() {
  const [params] = useSearchParams();
  const [tab, setTab] = useState(params.get('tab') === 'repeat' ? 'repeat' : 'open');
  const editors = useEditors();
  const today = localDay();
  useEditParam('tasks', editors.task);

  return (
    <div>
      <PageHeader
        title="Tasks"
        actions={
          <Button onClick={() => editors.task({ dueDate: today })} className="hidden sm:inline-flex">
            <Plus className="h-4 w-4" /> New task
          </Button>
        }
      />
      <Segmented
        className="mb-4 max-w-xs"
        value={tab}
        onChange={setTab}
        options={[
          { value: 'open', label: 'To do', icon: ListChecks },
          { value: 'done', label: 'Done', icon: CheckCircle2 },
          { value: 'repeat', label: 'Repeat' },
        ]}
      />
      {tab === 'open' ? <OpenTasks today={today} /> : tab === 'repeat' ? <Routines /> : <DoneTasks />}
    </div>
  );
}

function OpenTasks({ today }) {
  const { data = [], isPending, error, refetch } = useGet('/tasks', { open: 'true', today });
  const editors = useEditors();
  if (isPending) return <Skeleton className="h-72" />;
  if (error) return <ErrorState error={error} onRetry={refetch} />;

  const byPriority = (a, b) => (PRIORITY_RANK[a.priority] ?? 1) - (PRIORITY_RANK[b.priority] ?? 1);
  const weekEnd = addDays(today, 7);
  const groups = [
    { key: 'overdue', title: 'Overdue', tone: 'text-bad', tasks: data.filter((t) => t.dueDate && t.dueDate < today) },
    { key: 'today', title: 'Today', tone: 'text-accent', tasks: data.filter((t) => t.dueDate === today).sort(byPriority) },
    { key: 'week', title: 'Next 7 days', tasks: data.filter((t) => t.dueDate > today && t.dueDate <= weekEnd) },
    { key: 'later', title: 'Later', tasks: data.filter((t) => t.dueDate > weekEnd) },
    { key: 'none', title: 'Someday', tasks: data.filter((t) => !t.dueDate).sort(byPriority) },
  ].filter((g) => g.tasks.length);

  return (
    <div className="space-y-4">
      <QuickTask today={null} placeholder="Add a task… (no date)" />
      {data.length === 0 && (
        <Empty icon={ListChecks} title="Nothing to do" action={<Button variant="soft" onClick={() => editors.task({ dueDate: today })}><Plus className="h-4 w-4" /> Add a task</Button>}>
          A clear list. Add what's on your mind so it stops living in your head.
        </Empty>
      )}
      {groups.map((g) => (
        <Card key={g.key} className="p-4">
          <h2 className={`mb-1 px-1 font-sans text-[13px] font-bold tracking-wide uppercase ${g.tone ?? 'text-muted'}`}>
            {g.title} <span className="font-semibold text-muted">· {g.tasks.length}</span>
          </h2>
          <div className="-mx-2">
            {g.tasks.map((t) => (
              <TaskRow key={t.id} task={t} />
            ))}
          </div>
        </Card>
      ))}
    </div>
  );
}

function DoneTasks() {
  const [limit, setLimit] = useState(100);
  const { data = [], isPending, error, refetch, isFetching } = useGet('/tasks', { status: 'DONE', limit }, { keepPrevious: true });
  if (isPending) return <Skeleton className="h-72" />;
  if (error) return <ErrorState error={error} onRetry={refetch} />;
  if (!data.length) return <Empty icon={CheckCircle2} title="Nothing finished yet">Ticked-off tasks will collect here.</Empty>;
  const today = localDay();
  const yesterday = addDays(today, -1);
  // The API returns newest completions first. Use the device's calendar day.
  const groups = new Map();
  for (const task of data) {
    const date = task.completedAt ? new Date(task.completedAt) : null;
    const day = date && Number.isFinite(date.getTime()) ? toDay(date) : '';
    if (!groups.has(day)) groups.set(day, []);
    groups.get(day).push(task);
  }
  return (
    <div className="space-y-4">
      {[...groups].map(([day, tasks]) => (
        <Card key={day} className="p-4">
          <h2 className="mb-1 px-1 font-sans text-[13px] font-bold tracking-wide text-muted uppercase">
            {day === today ? 'Today' : day === yesterday ? 'Yesterday' : day ? fmtDay(day) : 'Completion date unknown'}
            <span className="font-semibold"> · {tasks.length}</span>
          </h2>
          <div className="-mx-2">
            {tasks.map((task) => <TaskRow key={task.id} task={task} showDueDate={false} />)}
          </div>
        </Card>
      ))}
      {data.length === limit && limit < 2000 && (
        <Button variant="secondary" loading={isFetching} onClick={() => setLimit(limit + 100)}>Show older tasks</Button>
      )}
    </div>
  );
}
