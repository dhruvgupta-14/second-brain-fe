import { Pencil, Plus, X } from 'lucide-react';
import { useState } from 'react';
import { useGet } from '@/api/hooks';
import { WorkoutStats } from '@/components/health/WorkoutStats';
import { PageHeader } from '@/components/PageHeader';
import { AddEntry, EntrySheet } from '@/components/editors/EntrySheet';
import { DayLog, LogSheet, useDayLog } from '@/components/health/DayLog';
import { Button, IconButton } from '@/components/ui/Button';
import { Card, ErrorState, SectionTitle, Skeleton } from '@/components/ui/bits';
import { Field, FieldRow, Input, Segmented, Select, Textarea } from '@/components/ui/Field';
import { fmtDay } from '@/lib/dates';

const muscles = ['Chest', 'Back', 'Shoulders', 'Arms', 'Legs', 'Glutes', 'Core', 'Full body', 'Other'];
const blank = () => ({ name: '', muscle: 'Full body', sets: [{ reps: 10, kg: 0 }] });

export function WorkoutsPage() {
  const log = useDayLog('/workouts');
  const [tab, setTab] = useState('log');
  const [plan, edit] = useState(null);
  const plans = useGet('/workout-plans');
  const onPlans = tab === 'plans';
  const usePlan = ({ title, exercises }) => { setTab('log'); log.open({ title, exercises }); };
  const minutes = log.entries.reduce((sum, r) => sum + r.minutes, 0);
  return <div>
    <PageHeader title="Workouts" actions={<AddEntry compact label={onPlans ? 'New routine' : 'Log workout'}
      onClick={() => onPlans ? edit({}) : log.open({})} />} />
    <Segmented className="mb-4 max-w-md" value={tab} onChange={setTab} size="sm" options={[
      { value: 'log', label: 'History' }, { value: 'plans', label: 'Routines' },
      { value: 'stats', label: 'Analytics' },
    ]} />
    {tab === 'stats' && <WorkoutStats log={log} />}
    {tab === 'log' && <DayLog log={log} label="Workout">
      <Card className="p-4">
        <SectionTitle action={<Button variant="soft" size="sm" onClick={() => setTab('plans')}>Use routine</Button>}>
          {log.entries.length} {log.entries.length === 1 ? 'session' : 'sessions'} · {minutes} min
        </SectionTitle>
        {!log.entries.length && <p className="text-sm text-muted">Log a workout or start from a saved routine.</p>}
        {log.entries.map((r) => <div key={r.id} className="space-y-2 border-t border-line py-3">
          <button type="button" className="flex w-full items-center gap-2 text-left" onClick={() => log.open(r)}>
            <strong className="min-w-0 flex-1">{r.title}</strong><span className="text-sm text-muted">{r.time} · {r.minutes} min</span><Pencil size={15} />
          </button>
          {r.exercises.map((e, i) => <p className="text-sm text-muted" key={i}>{e.name} · {e.sets.map((s) => s.reps + (s.kg ? ' × ' + s.kg + ' kg' : ' reps')).join(', ')}</p>)}
          <Button variant="secondary" size="sm" onClick={() => edit({ title: r.title, exercises: r.exercises })}>Save as routine</Button>
        </div>)}
      </Card>
      <Card className="p-4">
        <SectionTitle>Training this week</SectionTitle>
        {log.week.map((day) => {
          const rows = log.data.filter((r) => r.date === day);
          return <button type="button" key={day} disabled={day > log.today} onClick={() => log.select(day)}
            className="flex w-full justify-between border-t border-line py-3 text-sm disabled:opacity-40 aria-pressed:font-bold aria-pressed:text-accent-ink" aria-pressed={log.day === day}>
            {fmtDay(day, 'long')}<span>{rows.length ? rows.reduce((sum, r) => sum + r.minutes, 0) + ' min' : '—'}</span>
          </button>;
        })}
      </Card>
    </DayLog>}
    {onPlans && <div className="space-y-3">
      <Button variant="soft" onClick={() => edit({})}>Build a routine</Button>
      {plans.isPending ? <Skeleton className="h-40" /> : plans.error ? <ErrorState error={plans.error} onRetry={plans.refetch} /> :
        !plans.data.length ? <p className="text-sm text-muted">Build a routine once, then adjust its sets each time you train.</p> :
        plans.data.map((p) => <Card key={p.id} className="p-4">
          <SectionTitle action={<IconButton label={'Edit ' + p.title} icon={Pencil} onClick={() => edit(p)} />}>{p.title}</SectionTitle>
          <p className="mb-3 text-sm text-muted">{p.exercises.map((e) => e.name + ' × ' + e.sets.length).join(' · ')}</p>
          <Button variant="soft" onClick={() => usePlan(p)}>Log this routine</Button>
        </Card>)}
    </div>}
    {plan && <WorkoutForm row={plan} close={() => edit(null)} />}
    {log.entry && <WorkoutForm row={log.entry} log={log} />}
  </div>;
}

function WorkoutForm({ row, log, close }) {
  const [title, name] = useState(row.title || '');
  const [minutes, duration] = useState(row.minutes || '');
  const [notes, annotate] = useState(row.notes || '');
  const [exercises, set] = useState(row.exercises || [blank()]);
  const change = (i, patch) => set(exercises.map((e, index) => i === index ? { ...e, ...patch } : e));
  const body = { title, exercises: exercises.map((e) => ({ ...e, sets: e.sets.map((s) => ({ reps: Number(s.reps), kg: Number(s.kg) })) })) };
  const disabled = !title.trim() || exercises.some((e) => !e.name.trim() || e.sets.some((s) => !Number(s.reps)));
  const fields = <>
    <Field label={log ? 'Workout' : 'Routine name'} htmlFor="workout-name">
      <Input id="workout-name" value={title} maxLength={120} required onChange={(e) => name(e.target.value)} placeholder="e.g. Upper body" />
    </Field>
    {exercises.map((exercise, i) => <div key={i} className="space-y-3 rounded-2xl border border-line p-3">
      <div className="flex items-center justify-between">
        <strong className="text-sm">Exercise {i + 1}</strong>
        {exercises.length > 1 && <IconButton label={'Remove exercise ' + (i + 1)} icon={X} onClick={() => set(exercises.filter((_, j) => j !== i))} />}
      </div>
      <FieldRow>
        <Field label="Exercise" htmlFor={'exercise-' + i}>
          <Input id={'exercise-' + i} value={exercise.name} required maxLength={100} onChange={(e) => change(i, { name: e.target.value })} />
        </Field>
        <Field label="Muscle group" htmlFor={'muscle-' + i}>
          <Select id={'muscle-' + i} value={exercise.muscle} onChange={(e) => change(i, { muscle: e.target.value })}>
            {muscles.map((m) => <option key={m}>{m}</option>)}
          </Select>
        </Field>
      </FieldRow>
      <div className="grid grid-cols-[1.5rem_1fr_1fr_2.5rem] items-center gap-1 text-xs font-bold text-muted">
        <span>Set</span><span>Reps</span><span>Kg</span>
      </div>
      {exercise.sets.map((s, j) => <div key={j} className="grid grid-cols-[1.5rem_1fr_1fr_2.5rem] items-center gap-1">
        <span className="text-sm">{j + 1}</span>
        {['reps', 'kg'].map((key) => <Input key={key} type="number" aria-label={key + ' for exercise ' + (i + 1) + ' set ' + (j + 1)}
          min={key === 'reps' ? 1 : 0} max={key === 'reps' ? 10000 : 5000} step={key === 'reps' ? 1 : 0.01}
          className="px-2" required={key === 'reps'} value={s[key]} placeholder="0"
          onChange={(e) => change(i, { sets: exercise.sets.map((v, k) => k === j ? { ...v, [key]: e.target.value } : v) })} />)}
        <IconButton label={'Remove set ' + (j + 1)} disabled={exercise.sets.length === 1} icon={X}
          onClick={() => change(i, { sets: exercise.sets.filter((_, k) => k !== j) })} />
      </div>)}
      <Button variant="soft" disabled={exercise.sets.length >= 50} onClick={() => change(i, { sets: [...exercise.sets, { ...exercise.sets.at(-1) }] })}>
        <Plus size={15} />Add set
      </Button>
    </div>)}
    <Button variant="secondary" disabled={exercises.length >= 30} onClick={() => set([...exercises, blank()])}>Add exercise</Button>
    <p className="text-xs text-muted">Enter 0 kg for bodyweight sets.</p>
  </>;
  return log ? <LogSheet log={log} title={row.id ? 'Edit workout' : 'Log workout'} disabled={disabled || !Number(minutes)} body={{ ...body, minutes: Number(minutes), notes }}>
    {fields}
    <Field label="Duration (minutes)" htmlFor="workout-minutes">
      <Input id="workout-minutes" type="number" required min={1} max={1440} value={minutes} onChange={(e) => duration(e.target.value)} />
    </Field>
    <Field label="Notes" htmlFor="notes"><Textarea id="notes" value={notes} maxLength={2000} onChange={(e) => annotate(e.target.value)} /></Field>
  </LogSheet> : <EntrySheet title={row.id ? 'Edit routine' : 'New routine'} id={row.id} path="/workout-plans" body={body} disabled={disabled} onClose={close}>
    {fields}
  </EntrySheet>;
}
