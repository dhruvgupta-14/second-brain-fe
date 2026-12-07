import { ChevronRight } from 'lucide-react';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { api, errorText } from '@/api/client';
import { useAction } from '@/api/hooks';
import { cn } from '@/lib/cn';
import { GOAL_HORIZON, GOAL_STATUS, GOAL_TYPE, PRIORITY } from '@/lib/labels';
import { AreaSelect, GoalSelect } from '../pickers';
import { Button } from '../ui/Button';
import { Field, FormError, Input, Segmented, Select, Textarea } from '../ui/Field';
import { Sheet } from '../ui/Sheet';

const blank = {
  title: '',
  description: '',
  whyItMatters: '',
  type: 'OTHER',
  status: 'NOT_STARTED',
  horizon: null,
  priority: 'MEDIUM',
  lifeAreaId: null,
  parentGoalId: null,
  targetDate: '',
  progress: 0,
  startValue: '',
  targetValue: '',
  currentValue: '',
  unit: '',
};

const numOrNull = (v) => (v === '' || v == null ? null : Number(v));

/** Create or edit a goal. Deleting lives on the goal page. */
export function GoalSheet({ goal, onClose }) {
  const editing = Boolean(goal?.id);
  const navigate = useNavigate();
  const [f, setF] = useState(() => {
    const merged = { ...blank, ...goal };
    for (const k of ['targetDate', 'startValue', 'targetValue', 'currentValue', 'unit']) merged[k] = merged[k] ?? '';
    return merged;
  });
  const [measurable, setMeasurable] = useState(goal?.targetValue != null);
  const [more, setMore] = useState(editing);
  const set = (k) => (v) => setF((s) => ({ ...s, [k]: v?.target ? v.target.value : v }));

  const save = useAction((body) => (editing ? api(`/goals/${goal.id}`, { method: 'PATCH', body }) : api('/goals', { method: 'POST', body })));

  const submit = (e) => {
    e.preventDefault();
    const body = {
      title: f.title,
      description: f.description ?? '',
      whyItMatters: f.whyItMatters ?? '',
      type: f.type,
      status: f.status,
      horizon: f.horizon || null,
      priority: f.priority,
      lifeAreaId: f.lifeAreaId || null,
      parentGoalId: f.parentGoalId || null,
      targetDate: f.targetDate || null,
      startValue: measurable ? numOrNull(f.startValue) : null,
      targetValue: measurable ? numOrNull(f.targetValue) : null,
      currentValue: measurable ? numOrNull(f.currentValue) : null,
      unit: measurable ? f.unit || null : null,
    };
    if (!measurable) body.progress = Number(f.progress) || 0;
    save.mutate(body, {
      onSuccess: (saved) => {
        toast.success(editing ? 'Goal saved' : 'Goal created');
        onClose();
        if (!editing) navigate(`/goals/${saved.id}`);
      },
    });
  };

  return (
    <Sheet
      open
      onClose={onClose}
      size="lg"
      title={editing ? 'Edit goal' : 'New goal'}
      footer={
        <>
          <div className="flex-1" />
          <Button variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" form="goal-form" loading={save.isPending} disabled={!f.title.trim()}>
            {editing ? 'Save' : 'Create goal'}
          </Button>
        </>
      }
    >
      <form id="goal-form" onSubmit={submit} className="space-y-4 pt-1">
        <Input value={f.title} onChange={set('title')} placeholder="e.g. Run a half marathon" className="text-base font-semibold" maxLength={200} aria-label="Title" />
        <Field label="Why does this matter to you?">
          <Textarea value={f.whyItMatters ?? ''} onChange={set('whyItMatters')} placeholder="The reason you'll read on hard days…" minRows={2} />
        </Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Life area" htmlFor="goal-area">
            <AreaSelect id="goal-area" value={f.lifeAreaId} onChange={set('lifeAreaId')} />
          </Field>
          <Field label="Target date" htmlFor="goal-date">
            <Input id="goal-date" type="date" value={f.targetDate} onChange={set('targetDate')} />
          </Field>
        </div>

        <Field label="How will you measure it?">
          <Segmented
            value={measurable ? 'number' : 'manual'}
            onChange={(v) => setMeasurable(v === 'number')}
            size="sm"
            options={[
              { value: 'manual', label: 'Progress %' },
              { value: 'number', label: 'A number' },
            ]}
          />
        </Field>
        {measurable ? (
          <div className="grid grid-cols-4 gap-2">
            <Field label="Start">
              <Input type="number" inputMode="decimal" step="any" value={f.startValue} onChange={set('startValue')} placeholder="82" />
            </Field>
            <Field label="Now">
              <Input type="number" inputMode="decimal" step="any" value={f.currentValue} onChange={set('currentValue')} placeholder="80" />
            </Field>
            <Field label="Target">
              <Input type="number" inputMode="decimal" step="any" value={f.targetValue} onChange={set('targetValue')} placeholder="75" />
            </Field>
            <Field label="Unit">
              <Input value={f.unit} onChange={set('unit')} placeholder="kg" maxLength={20} />
            </Field>
          </div>
        ) : (
          <Field label={`Progress · ${f.progress}%`}>
            <input type="range" min={0} max={100} step={5} value={f.progress} onChange={set('progress')} className="w-full accent-[var(--accent)]" />
          </Field>
        )}

        <button type="button" onClick={() => setMore((m) => !m)} className="flex items-center gap-1 text-[13px] font-semibold text-accent">
          <ChevronRight className={cn('h-4 w-4 transition', more && 'rotate-90')} /> More details
        </button>
        {more && (
          <div className="animate-fade space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <Field label="Status" htmlFor="goal-status">
                <Select id="goal-status" value={f.status} onChange={set('status')}>
                  {Object.entries(GOAL_STATUS).map(([k, v]) => (
                    <option key={k} value={k}>
                      {v}
                    </option>
                  ))}
                </Select>
              </Field>
              <Field label="Kind" htmlFor="goal-type">
                <Select id="goal-type" value={f.type} onChange={set('type')}>
                  {Object.entries(GOAL_TYPE).map(([k, v]) => (
                    <option key={k} value={k}>
                      {v}
                    </option>
                  ))}
                </Select>
              </Field>
              <Field label="Horizon" htmlFor="goal-horizon">
                <Select id="goal-horizon" value={f.horizon ?? ''} onChange={(e) => set('horizon')(e.target.value || null)}>
                  <option value="">—</option>
                  {Object.entries(GOAL_HORIZON).map(([k, v]) => (
                    <option key={k} value={k}>
                      {v}
                    </option>
                  ))}
                </Select>
              </Field>
              <Field label="Priority" htmlFor="goal-priority">
                <Select id="goal-priority" value={f.priority} onChange={set('priority')}>
                  {Object.entries(PRIORITY).map(([k, v]) => (
                    <option key={k} value={k}>
                      {v}
                    </option>
                  ))}
                </Select>
              </Field>
            </div>
            <Field label="Part of a bigger goal" htmlFor="goal-parent">
              <GoalSelect id="goal-parent" value={f.parentGoalId} onChange={set('parentGoalId')} exclude={goal?.id} emptyLabel="None (top-level goal)" />
            </Field>
            <Field label="Description">
              <Textarea value={f.description ?? ''} onChange={set('description')} placeholder="What does done look like?" minRows={2} />
            </Field>
          </div>
        )}
        <FormError>{errorText(save.error)}</FormError>
      </form>
    </Sheet>
  );
}
