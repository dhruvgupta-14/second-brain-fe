import { Archive, ArchiveRestore } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';
import { api, errorText } from '@/api/client';
import { useAction } from '@/api/hooks';
import { cn } from '@/lib/cn';
import { WEEKDAYS } from '@/lib/labels';
import { AreaSelect, GoalSelect } from '../pickers';
import { Button } from '../ui/Button';
import { Field, FieldRow, Input, Segmented, Textarea } from '../ui/Field';
import { FormSheet } from '../ui/FormSheet';

const blank = { name: '', description: '', frequencyType: 'DAILY', targetPerWeek: 3, daysOfWeek: [1, 3, 5], goalId: null, lifeAreaId: null };

export function HabitSheet({ habit, onClose }) {
  const editing = Boolean(habit?.id);
  const [f, setF] = useState(() => ({
    ...blank,
    ...habit,
    targetPerWeek: habit?.targetPerWeek ?? 3,
    daysOfWeek: habit?.daysOfWeek?.length ? habit.daysOfWeek : blank.daysOfWeek,
  }));
  const set = (k) => (v) => setF((s) => ({ ...s, [k]: v?.target ? v.target.value : v }));

  const save = useAction('/habits', (body) => (editing ? api(`/habits/${habit.id}`, { method: 'PATCH', body }) : api('/habits', { method: 'POST', body })));
  const remove = useAction('/habits', () => api(`/habits/${habit.id}`, { method: 'DELETE' }));

  const submit = () => {
    const body = {
      name: f.name,
      description: f.description ?? '',
      frequencyType: f.frequencyType,
      goalId: f.goalId || null,
      lifeAreaId: f.lifeAreaId || null,
    };
    if (f.frequencyType === 'WEEKLY') body.targetPerWeek = Number(f.targetPerWeek);
    if (f.frequencyType === 'SPECIFIC_DAYS') body.daysOfWeek = f.daysOfWeek;
    save.mutate(body, {
      onSuccess: () => {
        toast.success(editing ? 'Habit saved' : 'Habit added — small steps!');
        onClose();
      },
    });
  };

  const toggleDay = (d) => set('daysOfWeek')(f.daysOfWeek.includes(d) ? f.daysOfWeek.filter((x) => x !== d) : [...f.daysOfWeek, d]);

  return (
    <FormSheet
      title={editing ? 'Edit habit' : 'New habit'}
      description={editing ? null : 'Start tiny. "Read 1 page" beats "Read an hour".'}
      onClose={onClose}
      onSubmit={submit}
      submitLabel={editing ? 'Save' : 'Add habit'}
      disabled={!f.name.trim()}
      busy={save.isPending || remove.isPending}
      error={errorText(save.error ?? remove.error)}
      onDelete={editing ? () => remove.mutate(undefined, { onSuccess: () => (toast('Habit deleted'), onClose()) }) : undefined}
    >
      <Input value={f.name} onChange={set('name')} placeholder="e.g. Walk 20 minutes" className="text-base font-semibold" maxLength={120} aria-label="Name" />
      <Field label="How often">
        <Segmented
          value={f.frequencyType}
          onChange={set('frequencyType')}
          size="sm"
          options={[
            { value: 'DAILY', label: 'Every day' },
            { value: 'WEEKLY', label: 'X a week' },
            { value: 'SPECIFIC_DAYS', label: 'Some days' },
          ]}
        />
      </Field>
      {f.frequencyType === 'WEEKLY' && (
        <Field label="Times per week">
          <div className="flex gap-1.5">
            {[1, 2, 3, 4, 5, 6, 7].map((n) => (
              <button
                key={n}
                type="button"
                onClick={() => set('targetPerWeek')(n)}
                className={cn('h-10 flex-1 rounded-xl text-sm font-bold transition', Number(f.targetPerWeek) === n ? 'bg-accent text-on-accent' : 'bg-sunken')}
              >
                {n}
              </button>
            ))}
          </div>
        </Field>
      )}
      {f.frequencyType === 'SPECIFIC_DAYS' && (
        <Field label="On these days">
          <div className="flex gap-1.5">
            {[1, 2, 3, 4, 5, 6, 0].map((d) => (
              <button
                key={d}
                type="button"
                aria-pressed={f.daysOfWeek.includes(d)}
                onClick={() => toggleDay(d)}
                className={cn('h-10 flex-1 rounded-xl text-[13px] font-bold transition', f.daysOfWeek.includes(d) ? 'bg-accent text-on-accent' : 'bg-sunken')}
              >
                {WEEKDAYS[d].slice(0, 2)}
              </button>
            ))}
          </div>
        </Field>
      )}
      <FieldRow>
        <Field label="Goal" htmlFor="habit-goal">
          <GoalSelect id="habit-goal" value={f.goalId} onChange={set('goalId')} />
        </Field>
        <Field label="Life area" htmlFor="habit-area">
          <AreaSelect id="habit-area" value={f.lifeAreaId} onChange={set('lifeAreaId')} />
        </Field>
      </FieldRow>
      <Field label="Why / cue (optional)">
        <Textarea value={f.description ?? ''} onChange={set('description')} placeholder="After my morning coffee, I will…" minRows={2} />
      </Field>
      {editing && (
        <Button
          variant="ghost"
          size="sm" className="min-h-11"
          onClick={() =>
            save.mutate({ isArchived: !habit.isArchived }, { onSuccess: () => (toast(habit.isArchived ? 'Habit restored' : 'Habit archived'), onClose()) })
          }
        >
          {habit.isArchived ? <ArchiveRestore className="h-4 w-4" /> : <Archive className="h-4 w-4" />}
          {habit.isArchived ? 'Restore' : 'Archive'}
        </Button>
      )}
    </FormSheet>
  );
}
