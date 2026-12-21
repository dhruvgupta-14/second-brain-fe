import { Pencil } from 'lucide-react';
import { useState } from 'react';
import { PageHeader } from '@/components/PageHeader';
import { AddEntry } from '@/components/editors/EntrySheet';
import { DayLog, LogSheet, useDayLog } from '@/components/health/DayLog';
import { Card, SectionTitle } from '@/components/ui/bits';
import { WeekChart } from '@/components/ui/Charts';
import { Field, Input, Segmented, Textarea } from '@/components/ui/Field';

const labels = ['Very low', 'Low', 'Okay', 'Good', 'Great'];
const metrics = { mood: 'Mood', energy: 'Energy', stress: 'Stress' };
const presets = ['Exercise', 'Work', 'Study', 'Friends', 'Family', 'Outdoors', 'Rest'];
const names = (input) => [...new Set(input.split(',').map((s) => s.trim()).filter(Boolean))];

export function MoodPage() {
  const log = useDayLog('/mood');
  const [metric, select] = useState('mood');
  function average(day) {
    const rows = log.data.filter((r) => r.date === day);
    return rows.length ? Number((rows.reduce((sum, r) => sum + r[metric], 0) / rows.length).toFixed(1)) : null;
  }
  return <div>
    <PageHeader title="Mood" actions={<AddEntry label="Check in" onClick={() => log.open({})} />} />
    <DayLog log={log} label="Mood">
      <Card className="p-4">
        <SectionTitle>Daily averages · out of 5</SectionTitle>
        <Segmented size="sm" className="mb-3 max-w-md" options={Object.entries(metrics).map(([value, label]) => ({ value, label }))}
          value={metric} onChange={select} />
        <WeekChart label={metrics[metric] + ' this week'} week={log.week} selected={log.day} onSelect={log.select}
          maxDate={log.today} minimumScale={5} valueFor={average} />
      </Card>
      {!log.entries.length && <Card className="p-6 text-center">
        <h2 className="mb-3 text-xl">How are you feeling?</h2>
        <button className="rounded-xl bg-accent-soft px-4 py-3 font-bold text-accent-ink" onClick={() => log.open({})}>Add a check-in</button>
      </Card>}
      {log.entries.map((row) => <Card key={row.id}>
        <button className="block w-full p-4 text-left" onClick={() => log.open(row)}>
          <span className="flex items-center gap-2"><strong className="flex-1">{labels[row.mood - 1]} · {row.mood}/5</strong>
            <span className="text-xs text-muted">{row.time}</span><Pencil size={16} /></span>
          <span className="my-2 block text-sm text-muted">Energy {row.energy}/5 · Stress {row.stress}/5</span>
          <span className="flex flex-wrap gap-1">{row.activities.map((item) =>
            <span key={item} className="rounded-lg bg-accent-soft px-2 py-1 text-xs font-semibold text-accent-ink">{item}</span>)}</span>
          {row.notes && <span className="mt-2 block text-sm whitespace-pre-wrap">{row.notes}</span>}
        </button>
      </Card>)}
    </DayLog>
    {log.entry && <MoodForm log={log} />}
  </div>;
}

function MoodForm({ log }) {
  const row = log.entry;
  const [scores, set] = useState({ mood: row.mood, energy: row.energy, stress: row.stress });
  const [text, change] = useState(row.activities?.join(', ') || '');
  const [notes, annotate] = useState(row.notes || '');
  const activities = names(text);
  const invalid = activities.length > 20 || activities.some((s) => s.length > 60);
  return <LogSheet log={log} title={row.id ? 'Edit check-in' : 'Mood check-in'} body={{ ...scores, activities, notes }}
    disabled={invalid || !Object.values(scores).every(Boolean)}>
    {Object.entries(metrics).map(([key, label]) => <fieldset key={key}>
      <legend className="mb-2 text-sm font-bold">{label}</legend>
      <div className="grid grid-cols-5 gap-1.5">{[1, 2, 3, 4, 5].map((n) =>
        <button key={n} type="button" aria-label={label + ' ' + n} aria-pressed={scores[key] === n}
          className="min-h-11 rounded-xl bg-sunken font-bold aria-pressed:bg-accent aria-pressed:text-on-accent"
          onClick={() => set({ ...scores, [key]: n })}>{n}</button>)}</div>
      <div className="mt-1 flex justify-between text-xs text-muted"><span>Very low</span><span>{key === 'mood' ? 'Great' : 'Very high'}</span></div>
    </fieldset>)}
    <Field label="Activities" htmlFor="activities" error={invalid && 'Use up to 20 activities, 60 characters each.'}>
      <Input id="activities" value={text} placeholder="Separate activities with commas" onChange={(e) => change(e.target.value)} />
    </Field>
    <div className="flex flex-wrap gap-1.5">{presets.map((item) => <button type="button" key={item} aria-pressed={activities.includes(item)}
      className="min-h-9 rounded-lg bg-sunken px-2 text-xs font-semibold aria-pressed:bg-accent-soft aria-pressed:text-accent-ink"
      onClick={() => change((activities.includes(item) ? activities.filter((s) => s !== item) : [...activities, item]).join(', '))}>{item}</button>)}</div>
    <Field label="Notes" htmlFor="notes"><Textarea id="notes" value={notes} maxLength={3000} onChange={(e) => annotate(e.target.value)} /></Field>
  </LogSheet>;
}
