import { useState } from 'react';
import { api, errorText } from '@/api/client';
import { useAction, useGet } from '@/api/hooks';
import { addDays, localDay } from '@/lib/dates';
import { validPeriod, weekDays } from '@/lib/periods';
import { clockTime } from '@/lib/sleep';
import { EntrySheet, useEntryEditor } from '../editors/EntrySheet';
import { PeriodPicker } from '../ui/PeriodPicker';
import { FormSheet } from '../ui/FormSheet';
import { Button } from '../ui/Button';
import { DateField, Field, FieldRow, Input } from '../ui/Field';
import { ErrorState, Skeleton } from '../ui/bits';

export function useDayLog(path, historyDays = 0) {
  const editor = useEntryEditor(path);
  const today = localDay();
  const selected = editor.params.get('date');
  const day = validPeriod(selected, 'day', today) ? selected : today;
  const week = weekDays(day);
  const select = (date) => editor.setParams({ date }, { replace: true });
  const query = useGet(path, { from: historyDays ? addDays(week[0], -historyDays) : week[0], to: week.at(-1) });
  const data = query.data || [];
  return { ...editor, path, day, today, week, select, query, data, entries: data.filter((r) => r.date === day) };
}

export function DayLog({ log, label, children }) {
  const { day, today, select, query } = log;
  return <>
    <PeriodPicker label={label + ' date'} value={day} onChange={select} max={today} />
    {query.isPending ? <Skeleton className="h-48" /> : query.error ? <ErrorState error={query.error} onRetry={query.refetch} /> :
      <div className="space-y-4">{children}</div>}
  </>;
}

export function LogSheet({ log, title, body, disabled, children }) {
  const [date, setDate] = useState(log.entry.date || log.day);
  const [time, setTime] = useState(log.entry.time || clockTime(new Date()));
  return <EntrySheet title={title} path={log.path} id={log.entry.id} onClose={log.close}
    onSaved={(row) => log.select(row.date)} disabled={disabled || !date || !time} body={{ ...body, date, time }}>
    {children}
    <FieldRow>
      <DateField id="log-date" label="Date" min="1000-01-01" max={log.today} value={date} onChange={setDate} required />
      <DateField id="log-time" label="Time" type="time" value={time} onChange={setTime} required />
    </FieldRow>
  </EntrySheet>;
}

export function useTarget(key) {
  const query = useGet('/targets');
  return { ...query, target: query.data?.find((item) => item.key === key) };
}

export function TargetControl({ setting, name, label, max, step = 1, noun = 'target' }) {
  const [value, set] = useState(null);
  const { target, error, refetch, isPending } = setting;
  const save = useAction('/targets', (remove) => remove ? api('/targets/' + target.id, { method: 'DELETE' })
    : api('/targets', { method: 'POST', body: { key: name, value: Number(value) } }));
  const close = () => set(null);
  const submit = (remove) => save.mutate(remove, { onSuccess: close });
  if (error) return <Button variant="ghost" onClick={() => refetch()}>Retry {noun}</Button>;
  return <>
    <Button variant="soft" disabled={isPending} onClick={() => { save.reset(); set(String(target?.value ?? '')); }}>
      {target ? 'Edit' : 'Set'} {noun}
    </Button>
    {value !== null && <FormSheet title={label} onClose={close} error={errorText(save.error)} busy={save.isPending}
      onDelete={target ? () => submit(true) : undefined} onSubmit={() => submit(false)} disabled={!Number(value)}>
      <Field label={label} htmlFor="health-target">
        <Input type="number" id="health-target" inputMode={step === 1 ? 'numeric' : 'decimal'} required value={value}
          min={step} max={max} step={step} onChange={(e) => set(e.target.value)} />
      </Field>
    </FormSheet>}
  </>;
}
