import { useNavigate } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { api, errorText } from '@/api/client';
import { useAction, useGet } from '@/api/hooks';
import { PushSettings } from '@/components/PushSettings';
import { PageHeader } from '@/components/PageHeader';
import { AddEntry, EntrySheet, useEntryEditor } from '@/components/editors/EntrySheet';
import { Button } from '@/components/ui/Button';
import { Card, SectionTitle, Skeleton, ErrorState } from '@/components/ui/bits';
import { DateField, FieldRow, Input, Field, Select } from '@/components/ui/Field';
import { zone } from '@/lib/calendar';
import { toDay } from '@/lib/dates';
import { clockTime } from '@/lib/sleep';

export function RemindersPage() {
  const navigate = useNavigate();
  const { entry: editing, open: edit } = useEntryEditor('/reminders');
  const { data = [], isPending, error, refetch } = useGet('/reminders');
  const respond = useAction('/reminders', ({ id, pendingAt, action }) =>
    api('/reminders/' + id + '/respond', { method: 'POST', body: { pendingAt, action } }));
  function act(r, action) {
    respond.mutate({ ...r, action }, { onError: (e) => { toast.error(errorText(e)); refetch(); } });
  }
  const [now, tick] = useState(Date.now);
  useEffect(() => {
    const timer = setInterval(() => tick(Date.now()), 5000);
    return () => clearInterval(timer);
  }, []);
  const groups = { Due: [], Upcoming: [], Completed: [] };
  for (const r of data) {
    const at = r.pendingAt || r.dueAt;
    const group = !at ? 'Completed' : Date.parse(at) <= now ? 'Due' : 'Upcoming';
    groups[group].push({ ...r, at: at || r.doneAt });
  }
  return <div className="space-y-4">
    <PageHeader title="Reminders" subtitle="Notification centre" actions={<AddEntry compact label="New reminder" onClick={() => edit({})} />} />
    <PushSettings />
    {isPending ? <Skeleton className="h-48" /> : error ? <ErrorState error={error} onRetry={refetch} /> :
      Object.entries(groups).map(([title, items]) => items.length || title === 'Due' ?
        <Card key={title} className="p-4">
          <SectionTitle>{title} · {items.length}</SectionTitle>
          {!items.length && <p className="text-sm text-muted">No reminders due right now.</p>}
          <div className="divide-y divide-line">{items.sort((a, b) => a.at.localeCompare(b.at)).map((r) =>
            <div key={r.id} className="py-2">
              <button className="block w-full py-2 text-left" onClick={() => {
                if (r.source) navigate('/' + r.source.replace('/', '?edit='));
                else if (r.medicine) navigate('/medicines?date=' + (r.pendingAt && r.pendingDay || toDay(new Date(r.at))));
                else edit(r);
              }}>
                <span className="block font-semibold">{r.title}</span>
                <span className="text-sm text-muted">{new Date(r.at).toLocaleString()} · {r.frequency}</span>
              </button>
              {title === 'Due' && r.pendingAt && <div className="flex flex-wrap gap-2">
                <Button variant="soft" disabled={respond.isPending} onClick={() => act(r, 'done')}>{r.medicine ? 'Dismiss' : 'Done'}</Button>
                <Button variant="secondary" disabled={respond.isPending} onClick={() => act(r, 'snooze')}>Snooze 10 min</Button>
              </div>}
            </div>)}</div>
        </Card> : null)}
    {editing && <ReminderForm row={editing} close={() => edit(null)} />}
  </div>;
}

export function ReminderForm({ row, close }) {
  const initial = new Date(Date.now() + 3600000);
  const [title, setTitle] = useState(row.title || '');
  const [start, setDate] = useState(row.start || toDay(initial));
  const [time, setTime] = useState(row.time || clockTime(initial));
  const [frequency, repeat] = useState(row.frequency || 'once');
  const timezone = row.zone || zone();
  return <EntrySheet title={row.id ? 'Edit reminder' : 'New reminder'} path="/reminders" id={row.id} onClose={close}
    disabled={!title.trim() || !start || !time} body={{ title, start, time, frequency, zone: timezone }}>
    <Field label="Remind me to" htmlFor="reminder-title"><Input id="reminder-title" maxLength={200} required value={title} onChange={(e) => setTitle(e.target.value)} /></Field>
    <FieldRow>
      <DateField id="start" label="First date" value={start} onChange={setDate} required />
      <DateField id="time" label="Time" type="time" value={time} onChange={setTime} required />
    </FieldRow>
    <Field label="Repeat" htmlFor="reminder-frequency" hint={'Scheduled in ' + timezone}>
      <Select id="reminder-frequency" value={frequency} onChange={(e) => repeat(e.target.value)}>
        {['Once', 'Daily', 'Weekly', 'Monthly'].map((f) => <option key={f} value={f.toLowerCase()}>{f}</option>)}
      </Select>
    </Field>
  </EntrySheet>;
}
