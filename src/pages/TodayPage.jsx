import { AlertCircle, ChevronRight, Inbox, Lightbulb, ListChecks, Pencil, Plus, Repeat, SlidersHorizontal, Sparkles, Target } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { toast } from 'sonner';
import { api } from '@/api/client';
import { useAction, useGet } from '@/api/hooks';
import { useEditors } from '@/components/editors/EditorsProvider';
import { ItemRow } from '@/components/library/ItemCard';
import { PageHeader } from '@/components/PageHeader';
import { HabitRow, TaskRow } from '@/components/rows';
import { QuickLog, WidgetEditor } from '@/components/TodayWidgets';
import { readLayout } from '@/lib/widgets';
import { Button, IconButton } from '@/components/ui/Button';
import { Card, Empty, ErrorState, Ring, SectionTitle, Skeleton } from '@/components/ui/bits';
import { Textarea } from '@/components/ui/Field';
import { fmtDay, greeting, localDay, startOfLocalDayISO } from '@/lib/dates';
import { usePref } from '@/lib/prefs';
import { promptOfTheDay } from '@/lib/prompts';

export function TodayPage() {
  const today = localDay();
  const [name] = usePref('sb:name', '');
  const { data, isPending, error, refetch } = useGet('/today', { today, since: startOfLocalDayISO() });
  const editors = useEditors();
  const [saved, save] = usePref('sb:today:layout', '');
  const [customising, customise] = useState(false);
  const layout = readLayout(saved);
  const visible = layout.filter((widget) => widget.visible);

  const title = `${greeting()}${name ? `, ${name}` : ''}`;

  if (isPending) return <TodaySkeleton title={title} />;
  if (error) return <ErrorState error={error} onRetry={refetch} />;

  const habitsDone = data.habits.filter((h) => h.stats.doneToday).length;
  const total = data.tasks.length + data.doneTasks.length + data.habits.length;
  const done = data.doneTasks.length + habitsDone;
  const pct = total ? Math.round((done / total) * 100) : 0;

  const content = {
    progress: (
      <Card className="relative overflow-hidden p-5">
        <div className="pointer-events-none absolute -top-16 -right-10 h-48 w-48 rounded-full bg-accent/15 blur-2xl" aria-hidden />
        <div className="relative flex items-center gap-5">
          <Ring value={pct} size={84} stroke={9}>
            <span className="font-display text-xl font-semibold">{pct}%</span>
          </Ring>
          <div className="min-w-0">
            <p className="font-display text-xl font-semibold">
              {total === 0 ? 'A clear day' : done === total ? 'All done. Lovely.' : `${total - done} thing${total - done === 1 ? '' : 's'} left`}
            </p>
            <p className="text-sm text-muted">
              {data.doneTasks.length} task{data.doneTasks.length === 1 ? '' : 's'} done · {habitsDone}/{data.habits.length} habits
            </p>
          </div>
        </div>
      </Card>
    ),
    log: (
      <QuickLog today={today} />
    ),
    intention: (
      <Intention key={today} intention={data.intention} today={today} />
    ),
    habits: (
      <Card className="p-4">
        <SectionTitle icon={Repeat} action={<Link to="/habits" className="text-[13px] font-semibold text-accent">All</Link>}>
          Habits
        </SectionTitle>
        {data.habits.length === 0 ? (
          <Empty className="py-4" title="No habits today" action={<Button size="sm" variant="soft" onClick={() => editors.habit()}><Plus className="h-4 w-4" /> Add a habit</Button>} />
        ) : (
          <div className="-mx-2">
            {data.habits.map((h) => (
              <HabitRow key={h.id} habit={h} />
            ))}
          </div>
        )}
      </Card>
    ),
    tasks: (
      <Card className="p-4">
        <SectionTitle icon={ListChecks} action={<Link to="/tasks" className="text-[13px] font-semibold text-accent">All</Link>}>
          Tasks
        </SectionTitle>
        <QuickTask today={today} />
        {data.tasks.length === 0 && data.doneTasks.length === 0 && <p className="px-2 py-3 text-sm text-muted">Nothing due. Add one above, or enjoy the space.</p>}
        <div className="-mx-2">
          {data.tasks.map((t) => (
            <TaskRow key={t.id} task={t} />
          ))}
          {data.doneTasks.map((t) => (
            <TaskRow key={t.id} task={t} showMeta={false} />
          ))}
        </div>
      </Card>
    ),
    library: (
      <Card className="p-4">
        <SectionTitle icon={Inbox} action={<Link to="/library?status=inbox" className="text-[13px] font-semibold text-accent">Open</Link>}>
          Library inbox {data.library.inbox > 0 && <span className="ml-1 rounded-full bg-accent px-2 py-0.5 text-[11px] text-on-accent">{data.library.inbox}</span>}
        </SectionTitle>
        {data.library.items.length === 0 ? (
          <p className="px-1 pb-1 text-sm text-muted">Inbox zero. Save links with the + button.</p>
        ) : (
          <div className="-mx-2">
            {data.library.items.map((it) => (
              <ItemRow key={it.id} item={it} onOpen={() => editors.item(it.id)} />
            ))}
          </div>
        )}
      </Card>
    ),
    goals: (
      <Card className="p-4">
        <SectionTitle icon={AlertCircle}>Goals that need a look</SectionTitle>
        {!data.goalsNeedingAttention.length && <Link to="/goals" className="text-sm text-muted">All caught up. View goals →</Link>}
        <div className="-mx-2">
          {data.goalsNeedingAttention.map((g) => (
            <Link key={g.id} to={`/goals/${g.id}`} className="flex items-center gap-3 rounded-2xl p-2 transition hover:bg-sunken">
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-warn-soft text-warn">
                <Target className="h-5 w-5" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate font-semibold">{g.title}</p>
                <p className="text-[12px] text-muted">{g.reason}</p>
              </div>
              <ChevronRight className="h-4 w-4 text-muted" />
            </Link>
          ))}
        </div>
      </Card>
    ),
    prompt: (
      <Card className="flex items-start gap-3 bg-accent-soft/60 p-4">
        <Lightbulb className="mt-0.5 h-5 w-5 shrink-0 text-accent" />
        <div>
          <p className="text-[13px] font-semibold text-accent-ink">Today’s journal prompt</p>
          <p className="font-display text-[17px]">{promptOfTheDay()}</p>
          <Link to={`/journal/new?prompt=${encodeURIComponent(promptOfTheDay())}`} className="mt-1 inline-block text-[13px] font-semibold text-accent">
            Write about it →
          </Link>
        </div>
      </Card>
    ),
  };

  return (
    <div className="space-y-5">
      <PageHeader eyebrow={fmtDay(today, 'long')} title={title}
        actions={<IconButton label="Customise Today" variant="secondary" icon={SlidersHorizontal} onClick={() => customise(true)} />} />
      <div className="grid min-w-0 items-start gap-4 lg:grid-cols-2">
        {visible.map(({ id }) => (
          <div key={id} className={id === 'intention' || id === 'prompt' ? 'min-w-0 lg:col-span-2' : 'min-w-0'}>
            {content[id]}
          </div>
        ))}
      </div>
      {!visible.length && <Button variant="soft" onClick={() => customise(true)}>Choose widgets</Button>}
      {customising && <WidgetEditor layout={layout} save={save} close={() => customise(false)} />}
    </div>
  );
}

/** The one thing that would make today a good day. Saved as a journal entry tagged "intention". */
function Intention({ intention, today }) {
  const [editing, setEditing] = useState(false);
  const [text, setText] = useState(intention?.body ?? '');
  const save = useAction((body) =>
    intention
      ? api(`/journal/${intention.id}`, { method: 'PATCH', body: { body } })
      : api('/journal', { method: 'POST', body: { date: today, title: 'Intention', body, tags: ['intention'] } }),
  );

  const submit = (e) => {
    e.preventDefault();
    if (!text.trim()) return setEditing(false);
    save.mutate(text.trim(), { onSuccess: () => (setEditing(false), toast.success('Intention set')) });
  };

  if (!editing && intention) {
    return (
      <button type="button" onClick={() => (setText(intention.body), setEditing(true))} className="group flex w-full items-start gap-3 rounded-3xl bg-gradient-to-br from-accent to-[#7c6cff] p-5 text-left text-white shadow-lg shadow-accent/20">
        <Sparkles className="mt-1 h-5 w-5 shrink-0 opacity-80" />
        <div className="min-w-0 flex-1">
          <p className="text-[12px] font-semibold tracking-wide uppercase opacity-80">Today I want to</p>
          <p className="font-display text-xl leading-snug">{intention.body}</p>
        </div>
        <Pencil className="h-4 w-4 opacity-0 transition group-hover:opacity-70" />
      </button>
    );
  }

  if (!editing) {
    return (
      <button
        type="button"
        onClick={() => setEditing(true)}
        className="flex w-full items-center gap-3 rounded-3xl border-2 border-dashed border-accent/30 px-5 py-4 text-left text-accent-ink transition hover:border-accent/60 hover:bg-accent-soft/50"
      >
        <Sparkles className="h-5 w-5" />
        <span className="font-semibold">Set an intention for today</span>
      </button>
    );
  }

  return (
    <Card className="p-4">
      <form onSubmit={submit} className="space-y-3">
        <p className="text-[13px] font-semibold text-muted">What would make today a good day?</p>
        <Textarea
          autoFocus
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && !e.shiftKey && submit(e)}
          minRows={2}
          placeholder="Finish the draft and go for a walk."
        />
        <div className="flex justify-end gap-2">
          <Button variant="ghost" size="sm" onClick={() => setEditing(false)}>
            Cancel
          </Button>
          <Button type="submit" size="sm" loading={save.isPending}>
            Save
          </Button>
        </div>
      </form>
    </Card>
  );
}

/** Type and press Enter: a task due today. */
export function QuickTask({ today, extra = {}, placeholder = 'Add a task for today…' }) {
  const [title, setTitle] = useState('');
  const add = useAction((body) => api('/tasks', { method: 'POST', body }));
  const submit = (e) => {
    e.preventDefault();
    if (!title.trim()) return;
    add.mutate({ title: title.trim(), dueDate: today ?? null, ...extra }, { onSuccess: () => setTitle('') });
  };
  return (
    <form onSubmit={submit} className="mb-1 flex items-center gap-2 rounded-2xl bg-sunken/70 px-3 py-1.5 focus-within:ring-2 focus-within:ring-accent/30">
      <Plus className="h-5 w-5 text-muted" />
      <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder={placeholder} maxLength={200} className="min-w-0 flex-1 bg-transparent py-1.5 text-[15px] outline-none placeholder:text-muted/80" aria-label="New task" />
      {title.trim() && (
        <Button type="submit" size="sm" loading={add.isPending}>
          Add
        </Button>
      )}
    </form>
  );
}

function TodaySkeleton({ title }) {
  return (
    <div className="space-y-5">
      <PageHeader eyebrow={fmtDay(localDay(), 'long')} title={title} />
      <Skeleton className="h-32" />
      <Skeleton className="h-16" />
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <Skeleton className="h-64" />
        <Skeleton className="h-64" />
      </div>
    </div>
  );
}
