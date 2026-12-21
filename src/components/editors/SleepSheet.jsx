import { useState } from 'react';
import { DateField, Field, FieldRow, FormError, Input } from '@/components/ui/Field';
import { fmtDay } from '@/lib/dates';
import { clockTime, duration, sleepInterval } from '@/lib/sleep';
import { EntrySheet } from './EntrySheet';

export function SleepSheet({ item, day, onClose, onSaved }) {
  const [date, setDate] = useState(item.sleepDate ?? day);
  const [from, setFrom] = useState(item.startAt ? clockTime(new Date(item.startAt)) : '');
  const [to, setTo] = useState(item.endAt ? clockTime(new Date(item.endAt)) : '');
  const [label, setLabel] = useState(item.label ?? '');
  const { startAt, endAt, startDay, minutes, error } = sleepInterval(date, from, to);

  return (
    <EntrySheet title={item.id ? 'Edit sleep' : 'Log sleep'} path="/sleep" id={item.id} onClose={onClose}
      body={{ startAt, endAt, label }} disabled={!minutes} onSaved={onSaved}>
      <DateField label="Date you woke up" id="sleep-date" required value={date} onChange={setDate} />
      <FieldRow>
        <DateField label="Fell asleep" id="sleep-start" type="time" required value={from} onChange={setFrom} />
        <DateField label="Woke up" id="sleep-end" type="time" required value={to} onChange={setTo} />
      </FieldRow>
      <div aria-live="polite">
        {error ? <FormError>{error}</FormError> : minutes ? (
          <p className="rounded-xl bg-accent-soft px-4 py-3 text-sm text-accent-ink">
            <b>{duration(minutes)}</b> · {startDay === date ? fmtDay(date) : `${fmtDay(startDay, 'month')} overnight to ${fmtDay(date, 'month')}`}
          </p>
        ) : <p className="text-sm text-muted">If the start time is later on the clock, sleep starts the previous evening.</p>}
      </div>
      <Field label="Label (optional)" htmlFor="sleep-label">
        <Input id="sleep-label" value={label} onChange={(e) => setLabel(e.target.value)} maxLength={120} placeholder="e.g. Afternoon nap" />
      </Field>
    </EntrySheet>
  );
}
