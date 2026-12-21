import { useState } from 'react';
import { Link } from 'react-router-dom';
import { api, errorText } from '@/api/client';
import { useAction, useGet } from '@/api/hooks';
import { PageHeader } from '@/components/PageHeader';
import { AddEntry, EntrySheet, useEntryEditor } from '@/components/editors/EntrySheet';
import { Button } from '@/components/ui/Button';
import { Card, ErrorState, SectionTitle, Skeleton } from '@/components/ui/bits';
import { DateField, Field, FieldRow, Input, Select } from '@/components/ui/Field';
import { PeriodPicker } from '@/components/ui/PeriodPicker';
import { zone } from '@/lib/calendar';
import { fmtDay, localDay } from '@/lib/dates';
import { validPeriod } from '@/lib/periods';
import { clockTime } from '@/lib/sleep';

export function MedicinesPage() {
  const { params, setParams, entry, open, close } = useEntryEditor('/medicines');
  const today = localDay();
  const date = validPeriod(params.get('date'), 'day') ? params.get('date') : today;
  const { data, error, isPending, refetch } = useGet('/medicines', { date });
  const log = useAction('/medicines', ({ id, status, date }) =>
    api('/medicines/' + id + '/log', { method: 'POST', body: { date, status } }));
  const due = data?.rows.filter((r) => r.scheduled) || [];
  const history = data?.history || [];
  const records = history.filter((r) => r.date === date);
  return <div className="space-y-4">
    <PageHeader title="Medicines" actions={<AddEntry compact label="New schedule" onClick={() => open({})} />} />
    <PeriodPicker label="Medicine date" value={date} onChange={(date) => setParams({ date })} />
    {log.error && <p role="alert">{errorText(log.error)}</p>}
    {isPending ? <Skeleton className="h-48" /> : error ? <ErrorState error={error} onRetry={refetch} /> : <>
      <Card className="p-4">
        <SectionTitle>Scheduled · {due.length}</SectionTitle>
        {!due.length && <p className="text-sm text-muted">Nothing scheduled for this day. Add a schedule for each time you want to track.</p>}
        {due.map((r) => {
          const record = records.find((h) => h.scheduleId === r.id);
          return <div key={r.id} className="space-y-2 border-t border-line py-3">
            <button className="block w-full text-left" onClick={() => open(r)}>
              <strong className="text-accent-ink">{r.time}</strong> · {r.title}
              <span className="block text-sm text-muted">{r.instructions}</span>
            </button>
            {date <= today && <div className="flex flex-wrap items-center gap-2">
              {record ? <><strong className="capitalize">{record.status}</strong>
                <Button variant="ghost" disabled={log.isPending} onClick={() => log.mutate({ id: r.id, date, status: 'clear' })}>Undo</Button></> :
                ['taken', 'skipped'].map((status) => <Button key={status} className="capitalize" variant={status === 'taken' ? 'soft' : 'secondary'}
                  disabled={log.isPending} onClick={() => log.mutate({ id: r.id, date, status })}>{status === 'taken' ? 'Taken' : 'Skipped'}</Button>)}
            </div>}
          </div>;
        })}
      </Card>
      <Card className="p-4">
        <SectionTitle>Manage schedules</SectionTitle>
        {data.rows.map((r) => <button key={r.id} onClick={() => open(r)} className="block w-full border-t border-line py-3 text-left">
          <strong>{r.title}</strong> · {r.time} · {r.frequency}
          <span className="block text-sm text-muted">{r.start} – {r.end || 'ongoing'} · Alerts {r.notify ? 'on' : 'off'}</span>
        </button>)}
        <Button variant="soft" onClick={() => open({})}>Add schedule</Button>
        <p className="mt-3 text-sm text-muted"><Link to="/reminders" className="underline">Enable notifications</Link> on this device.
          Alerts may arrive late or be missed. Keep an independent alarm for time-critical schedules.</p>
      </Card>
      <Card className="p-4">
        <SectionTitle>30 days ending {fmtDay(date)}</SectionTitle>
        {!history.length && <p className="text-sm text-muted">No doses logged in this period.</p>}
        {history.map((h) => <div key={h.id} className="flex items-center gap-2 border-t border-line py-2 text-sm">
          <div className="min-w-0 flex-1">{h.title} · <strong>{h.status}</strong>
            <span className="block text-muted">{fmtDay(h.date)} · {h.time}</span></div>
          <Button variant="ghost" disabled={log.isPending} onClick={() => log.mutate({ id: h.scheduleId, date: h.date, status: 'clear' })}>Undo</Button>
        </div>)}
      </Card>
    </>}
    {entry && <Schedule row={entry} close={close} date={date} />}
  </div>;
}

function Schedule({ row, close, date }) {
  const [form, set] = useState(() => ({ title: '', start: date, time: clockTime(new Date()), instructions: '',
    end: null, frequency: 'daily', zone: zone(), notify: false, ...row }));
  const field = (key) => (value) => set((prev) => ({ ...prev, [key]: value }));
  return <EntrySheet path="/medicines" title={row.id ? 'Edit schedule' : 'New schedule'} id={row.id}
    body={form} onClose={close} disabled={!form.title.trim() || !form.time || !form.start}>
    <Field label="Medicine" htmlFor="med"><Input id="med" maxLength={200} required value={form.title} onChange={(e) => field('title')(e.target.value)} /></Field>
    <Field label="Your instructions (optional)" htmlFor="notes"><Input id="notes" maxLength={500} value={form.instructions} onChange={(e) => field('instructions')(e.target.value)} /></Field>
    <FieldRow>
      <DateField id="first" label="First date" required value={form.start} onChange={field('start')} />
      <DateField id="last" label="Last date (optional)" min={form.start} value={form.end || ''} onChange={(v) => field('end')(v || null)} />
    </FieldRow>
    <FieldRow>
      <DateField id="time" label="Time" type="time" required value={form.time} onChange={field('time')} />
      <Field label="Repeat" htmlFor="repeat"><Select id="repeat" value={form.frequency} onChange={(e) => field('frequency')(e.target.value)}>
        <option value="daily">Daily</option><option value="weekly">Weekly</option>
      </Select></Field>
    </FieldRow>
    <label className="flex items-center gap-3 py-2 text-sm"><input type="checkbox" checked={form.notify} onChange={(e) => field('notify')(e.target.checked)} />
      Remind me at this time ({form.zone})</label>
    <p className="text-sm text-muted">Use a separate schedule for each dose time. Logged doses stay in history if you remove the schedule.</p>
  </EntrySheet>;
}
