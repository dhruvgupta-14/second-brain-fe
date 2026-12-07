import { Trash2 } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';
import { api, errorText } from '@/api/client';
import { useAction } from '@/api/hooks';
import { addDays, localDay } from '@/lib/dates';
import { PRIORITY, TASK_STATUS } from '@/lib/labels';
import { AreaSelect, GoalSelect } from '../pickers';
import { Button } from '../ui/Button';
import { ConfirmButton } from '../ui/ConfirmButton';
import { Field, FormError, Input, Segmented, Select, Textarea } from '../ui/Field';
import { Sheet } from '../ui/Sheet';

const blank = { title: '', description: '', status: 'TODO', priority: 'MEDIUM', dueDate: '', goalId: null, lifeAreaId: null, estimatedMinutes: '' };

/** Create or edit a task. `task` is an existing task, or defaults for a new one. */
export function TaskSheet({ task, onClose }) {
  const editing = Boolean(task?.id);
  const [f, setF] = useState(() => ({ ...blank, ...task, dueDate: task?.dueDate ?? '', estimatedMinutes: task?.estimatedMinutes ?? '' }));
  const set = (k) => (v) => setF((s) => ({ ...s, [k]: v?.target ? v.target.value : v }));

  const save = useAction((body) => (editing ? api(`/tasks/${task.id}`, { method: 'PATCH', body }) : api('/tasks', { method: 'POST', body })));
  const remove = useAction(() => api(`/tasks/${task.id}`, { method: 'DELETE' }));

  const submit = (e) => {
    e.preventDefault();
    save.mutate(
      {
        title: f.title,
        description: f.description ?? '',
        status: f.status,
        priority: f.priority,
        dueDate: f.dueDate || null,
        goalId: f.goalId || null,
        lifeAreaId: f.lifeAreaId || null,
        estimatedMinutes: f.estimatedMinutes ? Number(f.estimatedMinutes) : null,
      },
      {
        onSuccess: () => {
          toast.success(editing ? 'Task saved' : 'Task added');
          onClose();
        },
      },
    );
  };

  const today = localDay();
  const quickDates = [
    { label: 'Today', value: today },
    { label: 'Tomorrow', value: addDays(today, 1) },
    { label: 'Next week', value: addDays(today, 7) },
    { label: 'None', value: '' },
  ];

  return (
    <Sheet
      open
      onClose={onClose}
      title={editing ? 'Edit task' : 'New task'}
      footer={
        <>
          {editing && (
            <ConfirmButton size="sm" onConfirm={() => remove.mutate(undefined, { onSuccess: () => (toast('Task deleted'), onClose()) })}>
              <Trash2 className="h-4 w-4" /> Delete
            </ConfirmButton>
          )}
          <div className="flex-1" />
          <Button variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" form="task-form" loading={save.isPending} disabled={!f.title.trim()}>
            {editing ? 'Save' : 'Add task'}
          </Button>
        </>
      }
    >
      <form id="task-form" onSubmit={submit} className="space-y-4 pt-1">
        <Input value={f.title} onChange={set('title')} placeholder="What needs doing?" className="text-base font-semibold" maxLength={200} aria-label="Title" />
        <Field label="Due">
          <div className="flex flex-wrap gap-1.5">
            {quickDates.map((d) => (
              <button
                key={d.label}
                type="button"
                onClick={() => set('dueDate')(d.value)}
                className={`h-8 rounded-full px-3 text-[13px] font-semibold transition ${f.dueDate === d.value ? 'bg-ink text-bg' : 'bg-sunken text-ink/80'}`}
              >
                {d.label}
              </button>
            ))}
            <input type="date" value={f.dueDate} onChange={set('dueDate')} className="h-8 rounded-full bg-sunken px-3 text-[13px] font-semibold outline-none" aria-label="Pick a date" />
          </div>
        </Field>
        <Field label="Priority">
          <Segmented value={f.priority} onChange={set('priority')} size="sm" options={['LOW', 'MEDIUM', 'HIGH'].map((p) => ({ value: p, label: PRIORITY[p] }))} />
        </Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Goal" htmlFor="task-goal">
            <GoalSelect id="task-goal" value={f.goalId} onChange={set('goalId')} />
          </Field>
          <Field label="Life area" htmlFor="task-area">
            <AreaSelect id="task-area" value={f.lifeAreaId} onChange={set('lifeAreaId')} />
          </Field>
        </div>
        <div className="grid grid-cols-2 gap-3">
          {editing && (
            <Field label="Status" htmlFor="task-status">
              <Select id="task-status" value={f.status} onChange={set('status')}>
                {Object.entries(TASK_STATUS).map(([k, v]) => (
                  <option key={k} value={k}>
                    {v}
                  </option>
                ))}
              </Select>
            </Field>
          )}
          <Field label="Minutes" htmlFor="task-mins">
            <Input id="task-mins" type="number" inputMode="numeric" min={1} value={f.estimatedMinutes} onChange={set('estimatedMinutes')} placeholder="e.g. 30" />
          </Field>
        </div>
        <Field label="Notes">
          <Textarea value={f.description ?? ''} onChange={set('description')} placeholder="Details, links, sub-steps…" minRows={2} />
        </Field>
        <FormError>{errorText(save.error ?? remove.error)}</FormError>
      </form>
    </Sheet>
  );
}
