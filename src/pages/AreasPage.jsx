import { Archive, BookOpen, CheckCircle2, Library, ListChecks, Plus, Repeat, Sparkles, Target } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { toast } from 'sonner';
import { api, errorText } from '@/api/client';
import { useAction, useGet } from '@/api/hooks';
import { PageHeader } from '@/components/PageHeader';
import { Button, IconButton } from '@/components/ui/Button';
import { Card, ErrorState, Progress, Ring, SectionTitle, Skeleton } from '@/components/ui/bits';
import { Field, FormError, Input } from '@/components/ui/Field';
import { Sheet } from '@/components/ui/Sheet';
import { areaIcon } from '@/lib/areaIcon';
import { localDay, startOfLocalDayISO, timeAgo } from '@/lib/dates';

const plural = (n, word) => (n ? `${n} ${word}${n === 1 ? '' : 's'}` : null);

const KIND_ICON = { goal: Target, task: CheckCircle2, habit: Repeat, journal: BookOpen, item: Library };

export function AreasPage() {
  const [showArchived, setShowArchived] = useState(false);
  const [adding, setAdding] = useState(false);
  const dash = useGet('/dashboard', { today: localDay(), since: startOfLocalDayISO() });
  const areas = useGet('/areas', { includeArchived: showArchived ? 'true' : undefined });

  if (dash.error) return <ErrorState error={dash.error} onRetry={dash.refetch} />;
  const d = dash.data;
  const glance = Object.fromEntries((d?.lifeAtAGlance ?? []).map((a) => [a.id, a]));
  const list = (areas.data ?? []).filter((a) => showArchived || !a.isArchived);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Life areas"
        subtitle="The big picture — how each part of your life is going."
        actions={<IconButton label={showArchived ? 'Hide archived' : 'Show archived'} icon={Archive} variant={showArchived ? 'soft' : 'secondary'} onClick={() => setShowArchived((s) => !s)} />}
      />

      {!d ? (
        <Skeleton className="h-28" />
      ) : (
        <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
          <Stat label="Tasks today" value={`${d.today.tasksDone}/${d.today.tasksDone + d.today.tasksDue}`} icon={ListChecks} />
          <Stat label="Habits today" value={`${d.today.habitsDone}/${d.today.habitsDue}`} icon={Repeat} />
          <Stat label="Active goals" value={d.activeGoals.length} icon={Target} />
          <Stat label="Saved this week" value={d.library.savedThisWeek} icon={Library} />
        </div>
      )}

      {d?.insights?.length > 0 && (
        <Card className="space-y-2 bg-gradient-to-br from-accent-soft to-card p-5">
          <p className="flex items-center gap-2 text-[13px] font-bold tracking-wide text-accent-ink uppercase">
            <Sparkles className="h-4 w-4" /> This week
          </p>
          {d.insights.map((s) => (
            <p key={s} className="font-display text-[17px] leading-snug">
              {s}
            </p>
          ))}
        </Card>
      )}

      <section>
        <SectionTitle action={<Button size="sm" variant="soft" onClick={() => setAdding(true)}><Plus className="h-4 w-4" /> Area</Button>}>Your areas</SectionTitle>
        {areas.isPending ? (
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-3">
            {Array.from({ length: 6 }, (_, i) => (
              <Skeleton key={i} className="h-36" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-3">
            {list.map((a) => {
              const g = glance[a.id];
              return (
                <Link key={a.id} to={`/areas/${a.id}`} className={a.isArchived ? 'opacity-60' : ''}>
                  <Card className="flex h-full flex-col p-4 transition hover:-translate-y-0.5 hover:shadow-lg">
                    <div className="flex items-start justify-between gap-2">
                      <span className="text-3xl" aria-hidden>
                        {areaIcon(a)}
                      </span>
                      {g?.progress != null && (
                        <Ring value={g.progress} size={40} stroke={5}>
                          <span className="text-[10px] font-bold">{g.progress}</span>
                        </Ring>
                      )}
                    </div>
                    <p className="mt-2 leading-snug font-bold">{a.name}</p>
                    <p className="mt-auto pt-2 text-[12px] text-muted">
                      {[plural(a.counts.goals, 'goal'), plural(a.counts.habits, 'habit'), plural(a.counts.tasks, 'task'), a.counts.items && `${a.counts.items} saved`]
                        .filter(Boolean)
                        .join(' · ') || 'Nothing here yet'}
                    </p>
                  </Card>
                </Link>
              );
            })}
          </div>
        )}
      </section>

      {d && (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
          <Card className="p-4">
            <SectionTitle icon={Target}>Active goals</SectionTitle>
            {d.activeGoals.length === 0 ? (
              <p className="text-sm text-muted">No active goals.</p>
            ) : (
              <div className="space-y-3">
                {d.activeGoals.map((g) => (
                  <Link key={g.id} to={`/goals/${g.id}`} className="block rounded-xl p-1 hover:bg-sunken">
                    <div className="flex justify-between gap-2 text-[14px] font-semibold">
                      <span className="truncate">{g.title}</span>
                      <span className="tabular-nums text-muted">{g.progress}%</span>
                    </div>
                    <Progress value={g.progress} className="mt-1.5" />
                  </Link>
                ))}
              </div>
            )}
          </Card>
          <Card className="p-4">
            <SectionTitle>Recent activity</SectionTitle>
            {d.recent.length === 0 ? (
              <p className="text-sm text-muted">Nothing yet.</p>
            ) : (
              <ul className="space-y-0.5">
                {d.recent.map((r, i) => {
                  const Icon = KIND_ICON[r.kind] ?? Sparkles;
                  return (
                    <li key={i}>
                      <Link to={r.href} className="flex items-center gap-3 rounded-xl px-1.5 py-2 hover:bg-sunken">
                        <Icon className="h-4 w-4 shrink-0 text-muted" />
                        <span className="min-w-0 flex-1 truncate text-[14px]">{r.text}</span>
                        <span className="shrink-0 text-[12px] text-muted">{timeAgo(r.at)}</span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            )}
          </Card>
        </div>
      )}

      {adding && <AddAreaSheet onClose={() => setAdding(false)} />}
    </div>
  );
}

function Stat({ label, value, icon: Icon }) {
  return (
    <Card className="p-4">
      <Icon className="h-5 w-5 text-accent" />
      <p className="mt-2 font-display text-2xl font-semibold tabular-nums">{value}</p>
      <p className="text-[12px] font-semibold text-muted">{label}</p>
    </Card>
  );
}

function AddAreaSheet({ onClose }) {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const add = useAction((body) => api('/areas', { method: 'POST', body }));
  const submit = (e) => {
    e.preventDefault();
    add.mutate({ name, description: description || null }, { onSuccess: () => (toast.success('Area added'), onClose()) });
  };
  return (
    <Sheet
      open
      onClose={onClose}
      title="New life area"
      size="sm"
      footer={
        <>
          <div className="flex-1" />
          <Button variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" form="area-form" loading={add.isPending} disabled={!name.trim()}>
            Add
          </Button>
        </>
      }
    >
      <form id="area-form" onSubmit={submit} className="space-y-4 pt-1">
        <Field label="Name">
          <Input value={name} onChange={(e) => setName(e.target.value)} maxLength={80} placeholder="e.g. Music" />
        </Field>
        <Field label="Description (optional)">
          <Input value={description} onChange={(e) => setDescription(e.target.value)} maxLength={500} />
        </Field>
        <FormError>{errorText(add.error)}</FormError>
      </form>
    </Sheet>
  );
}
