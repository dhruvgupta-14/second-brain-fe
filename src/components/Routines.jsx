import { useState } from 'react';
import { toast } from 'sonner';
import { api, errorText } from '@/api/client';
import { useAction, useGet } from '@/api/hooks';
import { fmtDay, localDay } from '@/lib/dates';
import { zone } from '@/lib/calendar';
import { Button } from './ui/Button';
import { ConfirmButton } from './ui/ConfirmButton';
import { Card, ErrorState, Skeleton } from './ui/bits';
import { Input, DateField, Field, Select } from './ui/Field';
import { FormSheet } from './ui/FormSheet';

const names = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export function Routines() {
  const { data = [], isPending, error, refetch } = useGet('/routines');
  const update = useAction('/routines', ({ id, next, action }) => api('/routines/' + id,
    action === 'delete' ? { method: 'DELETE' } : { method: 'PATCH', body: { next, action } }));
  const [adding, setAdding] = useState(false);
  function act(row, action) {
    update.mutate({ ...row, action }, { onError: (e) => { toast.error(errorText(e)); refetch(); } });
  }
  return <div className="space-y-3">
    <Button onClick={() => setAdding(true)}>New repeating task</Button>
    <p className="text-sm text-muted">Each occurrence appears in To do on its due date. Pausing or deleting a schedule keeps tasks already created.</p>
    {isPending ? <Skeleton className="h-24" /> : error ? <ErrorState error={error} onRetry={refetch} /> : data.map((r) =>
      <Card key={r.id} className="p-4">
        <h2 className="font-sans text-base font-bold">{r.title}</h2>
        <p className="my-2 text-sm text-muted">{r.frequency === 'custom' ? r.days.map((i) => names[i]).join(', ') : r.frequency} · {r.paused ? 'Paused' : 'Next ' + fmtDay(r.next)} · {r.zone}</p>
        <div className="flex flex-wrap gap-2">
          <Button variant="soft" disabled={update.isPending} onClick={() => act(r, r.paused ? 'resume' : 'pause')}>{r.paused ? 'Resume' : 'Pause'}</Button>
          {!r.paused && <Button variant="secondary" disabled={update.isPending} onClick={() => act(r, 'skip')}>Skip next</Button>}
          <ConfirmButton disabled={update.isPending} confirmText="Stop repeating" onConfirm={() => act(r, 'delete')}>Delete</ConfirmButton>
        </div>
      </Card>)}
    {adding && <NewRoutine close={() => setAdding(false)} />}
  </div>;
}

function NewRoutine({ close }) {
  const [title, setTitle] = useState('');
  const [frequency, setFrequency] = useState('daily');
  const [days, setDays] = useState([]);
  const [start, setStart] = useState(localDay);
  const save = useAction('/routines', () => api('/routines', { method: 'POST', body: { title, frequency, days, start, zone: zone() } }));
  return <FormSheet title="New repeating task" onClose={close} busy={save.isPending} error={errorText(save.error)}
    disabled={!title.trim() || !start || (frequency === 'custom' && !days.length)}
    onSubmit={() => save.mutate(null, { onSuccess: close })}>
    <Field label="Task" htmlFor="routine-title"><Input id="routine-title" required maxLength={200} value={title} onChange={(e) => setTitle(e.target.value)} /></Field>
    <DateField label="Starts" id="routine-start" min={localDay()} value={start} onChange={setStart} required />
    <Field label="Repeat" htmlFor="frequency">
      <Select id="frequency" value={frequency} onChange={(e) => setFrequency(e.target.value)}>
        <option value="daily">Daily</option><option value="weekly">Weekly</option>
        <option value="monthly">Monthly</option><option value="custom">Custom weekdays</option>
      </Select>
    </Field>
    {frequency === 'custom' && <div className="flex flex-wrap gap-2">{names.map((name, i) =>
      <Button key={name} aria-pressed={days.includes(i)} variant={days.includes(i) ? 'primary' : 'secondary'}
        onClick={() => setDays(days.includes(i) ? days.filter((d) => d !== i) : [...days, i].sort())}>{name}</Button>)}</div>}
    <p className="text-sm text-muted">Schedule uses {zone()}. {frequency === 'monthly' && 'Short months use their last day.'}</p>
  </FormSheet>;
}
