import { Archive, ArchiveRestore, Library, ListChecks, Pencil, Repeat, Target, Trash2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { toast } from 'sonner';
import { api, errorText } from '@/api/client';
import { useAction, useGet } from '@/api/hooks';
import { useEditors } from '@/components/editors/EditorsProvider';
import { ItemRow } from '@/components/library/ItemCard';
import { PageHeader } from '@/components/PageHeader';
import { HabitRow, TaskRow } from '@/components/rows';
import { Button } from '@/components/ui/Button';
import { Card, ErrorState, SectionTitle, Skeleton } from '@/components/ui/bits';
import { ConfirmButton } from '@/components/ui/ConfirmButton';
import { Field, FormError, Input, Textarea } from '@/components/ui/Field';
import { Sheet } from '@/components/ui/Sheet';
import { AREA_EMOJIS, areaIcon } from '@/lib/areaIcon';
import { cn } from '@/lib/cn';
import { localDay } from '@/lib/dates';
import { GoalCard } from './GoalsPage';
import { QuickTask } from '@/components/QuickTask';

export function AreaDetailPage() {
  const { id } = useParams();
  const { data: a, isPending, error, refetch } = useGet(`/areas/${id}`, { today: localDay() });
  const editors = useEditors();
  const navigate = useNavigate();
  const [editing, setEditing] = useState(false);
  const patch = useAction('/areas', (body) => api(`/areas/${id}`, { method: 'PATCH', body }));
  const remove = useAction('/areas', () => api(`/areas/${id}`, { method: 'DELETE' }));

  if (isPending) return <Skeleton className="h-96" />;
  if (error) return <ErrorState error={error} onRetry={refetch} />;

  const openGoals = a.goals.filter((g) => !['COMPLETED', 'ABANDONED'].includes(g.status));
  const closedGoals = a.goals.filter((g) => ['COMPLETED', 'ABANDONED'].includes(g.status));

  return (
    <div className="space-y-5">
      <PageHeader
        back="/areas"
        eyebrow={<span className="text-2xl normal-case">{areaIcon(a)}</span>}
        title={a.name}
        subtitle={a.description}
        actions={<Button variant="secondary" size="icon" aria-label="Edit area" onClick={() => setEditing(true)}><Pencil className="h-5 w-5" /></Button>}
      />

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <StateCard label="Where I am now" value={a.currentState} onSave={(v) => patch.mutate({ currentState: v })} tone="bg-warn-soft/60" placeholder="Be honest — how is this part of life today?" />
        <StateCard label="Where I want to be" value={a.desiredState} onSave={(v) => patch.mutate({ desiredState: v })} tone="bg-good-soft/60" placeholder="What would great look like?" />
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <Card className="p-4">
          <SectionTitle icon={Target} action={<button type="button" onClick={() => editors.goal({ lifeAreaId: a.id })} className="text-[13px] font-semibold text-accent">Add</button>}>
            Goals
          </SectionTitle>
          {openGoals.length === 0 && <p className="text-sm text-muted">No active goals here.</p>}
          <div className="space-y-2">
            {openGoals.map((g) => (
              <GoalCard key={g.id} goal={g} />
            ))}
          </div>
          {closedGoals.length > 0 && <p className="mt-3 text-[12px] text-muted">{closedGoals.length} finished</p>}
        </Card>

        <div className="space-y-5">
          <Card className="p-4">
            <SectionTitle icon={Repeat} action={<button type="button" onClick={() => editors.habit({ lifeAreaId: a.id })} className="text-[13px] font-semibold text-accent">Add</button>}>
              Habits
            </SectionTitle>
            {a.habits.length === 0 ? (
              <p className="text-sm text-muted">No habits here.</p>
            ) : (
              <div className="-mx-2">
                {a.habits.map((h) => (
                  <HabitRow key={h.id} habit={h} />
                ))}
              </div>
            )}
          </Card>
          <Card className="p-4">
            <SectionTitle icon={ListChecks}>Tasks</SectionTitle>
            <QuickTask today={null} extra={{ lifeAreaId: a.id }} placeholder="Add a task…" />
            <div className="-mx-2">
              {a.tasks.map((t) => (
                <TaskRow key={t.id} task={t} />
              ))}
            </div>
          </Card>
          <Card className="p-4">
            <SectionTitle icon={Library} action={<button type="button" onClick={() => editors.add({ tab: 'link', lifeAreaId: a.id })} className="text-[13px] font-semibold text-accent">Save</button>}>
              Saved
            </SectionTitle>
            {a.items.length === 0 ? (
              <p className="text-sm text-muted">Nothing saved here yet.</p>
            ) : (
              <div className="-mx-2">
                {a.items.map((it) => (
                  <ItemRow key={it.id} item={it} onOpen={() => editors.item(it.id)} />
                ))}
              </div>
            )}
          </Card>
        </div>
      </div>

      <div className="flex flex-wrap gap-2 border-t border-line pt-4">
        <Button variant="ghost" size="sm" onClick={() => patch.mutate({ isArchived: !a.isArchived }, { onSuccess: () => toast(a.isArchived ? 'Area restored' : 'Area archived') })}>
          {a.isArchived ? <ArchiveRestore className="h-4 w-4" /> : <Archive className="h-4 w-4" />} {a.isArchived ? 'Unarchive' : 'Archive'}
        </Button>
        <ConfirmButton
          size="sm"
          onConfirm={() =>
            remove.mutate(undefined, {
              onSuccess: () => (toast('Area deleted'), navigate('/areas', { replace: true })),
              onError: (e) => toast.error(errorText(e)),
            })
          }
        >
          <Trash2 className="h-4 w-4" /> Delete area
        </ConfirmButton>
      </div>

      {editing && <EditAreaSheet area={a} onClose={() => setEditing(false)} />}
    </div>
  );
}

/** A tap-to-edit text block for "now" and "want". */
function StateCard({ label, value, onSave, tone, placeholder }) {
  const [editing, setEditing] = useState(false);
  const [text, setText] = useState(value ?? '');
  useEffect(() => {
    setText(value ?? '');
  }, [value]);
  return (
    <Card className={cn('p-4', tone)}>
      <p className="mb-1 text-[12px] font-bold tracking-wide text-muted uppercase">{label}</p>
      {editing ? (
        <div className="space-y-2">
          <Textarea autoFocus value={text} onChange={(e) => setText(e.target.value)} minRows={3} placeholder={placeholder} />
          <div className="flex justify-end gap-2">
            <Button size="sm" variant="ghost" onClick={() => (setText(value ?? ''), setEditing(false))}>
              Cancel
            </Button>
            <Button size="sm" onClick={() => (onSave(text.trim() || null), setEditing(false))}>
              Save
            </Button>
          </div>
        </div>
      ) : (
        <button type="button" onClick={() => setEditing(true)} className="w-full text-left">
          {value ? <p className="font-display text-[16px] whitespace-pre-line">{value}</p> : <p className="text-sm text-muted italic">{placeholder}</p>}
        </button>
      )}
    </Card>
  );
}

function EditAreaSheet({ area, onClose }) {
  const [name, setName] = useState(area.name);
  const [description, setDescription] = useState(area.description ?? '');
  const [icon, setIcon] = useState(areaIcon(area));
  const save = useAction('/areas', (body) => api(`/areas/${area.id}`, { method: 'PATCH', body }));
  const submit = (e) => {
    e.preventDefault();
    save.mutate({ name, description: description || null, icon }, { onSuccess: () => (toast.success('Saved'), onClose()) });
  };
  return (
    <Sheet
      open
      onClose={onClose}
      title="Edit area"
      footer={
        <>
          <div className="flex-1" />
          <Button variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" form="edit-area" loading={save.isPending} disabled={!name.trim()}>
            Save
          </Button>
        </>
      }
    >
      <form id="edit-area" onSubmit={submit} className="space-y-4 pt-1">
        <Field label="Icon">
          <div className="flex flex-wrap gap-1.5">
            {AREA_EMOJIS.map((e) => (
              <button key={e} type="button" onClick={() => setIcon(e)} aria-pressed={icon === e} className={cn('grid h-10 w-10 place-items-center rounded-xl text-xl transition', icon === e ? 'bg-accent-soft ring-2 ring-accent' : 'bg-sunken hover:bg-line')}>
                {e}
              </button>
            ))}
          </div>
        </Field>
        <Field label="Name">
          <Input value={name} onChange={(e) => setName(e.target.value)} maxLength={80} />
        </Field>
        <Field label="Description">
          <Input value={description} onChange={(e) => setDescription(e.target.value)} maxLength={500} />
        </Field>
        <FormError>{errorText(save.error)}</FormError>
      </form>
    </Sheet>
  );
}
