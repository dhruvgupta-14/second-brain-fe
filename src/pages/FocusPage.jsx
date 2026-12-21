import { useState } from 'react';
import { useGet } from '@/api/hooks';
import { PageHeader } from '@/components/PageHeader';
import { useTimer } from '@/components/FocusClock';
import { GoalSelect } from '@/components/pickers';
import { Button } from '@/components/ui/Button';
import { ConfirmButton } from '@/components/ui/ConfirmButton';
import { Card, ErrorState, Ring, SectionTitle } from '@/components/ui/bits';
import { Field, FieldRow, Input, Select } from '@/components/ui/Field';
import { fmtDay, toDay } from '@/lib/dates';
import { clockText, toggleTimer } from '@/lib/timer';

export function FocusPage() {
  const { timer, seconds, setTimer } = useTimer();
  const [focus, changeFocus] = useState('25');
  const [rest, changeRest] = useState('5');
  const [taskId, task] = useState('');
  const [goalId, goal] = useState('');
  const { data: tasks = [] } = useGet('/tasks', { open: 'true' });
  const { data = [], isPending, error, refetch } = useGet('/focus');
  const minutes = timer?.minutes || Number(focus);
  function start(isBreak) {
    const length = Number(isBreak ? rest : focus);
    setTimer({ token: crypto.randomUUID(), rest: isBreak, minutes: length, breakMinutes: Number(rest),
      until: Date.now() + length * 60000, taskId: taskId || null, goalId: goalId || null });
  }
  const valid = [Number(focus), Number(rest)].every((n) => Number.isInteger(n) && n >= 1 && n <= 180);
  return <div>
    <PageHeader title="Focus" subtitle="Pomodoro timer" />
    <div className="grid items-start gap-4 lg:grid-cols-2">
      <Card className="space-y-4 p-5">
        <div className="flex justify-center">
          <Ring size={202} stroke={10} value={timer ? 100 * (1 - seconds / (minutes * 60)) : 0}>
            <div className="text-center">
              <p className="text-xs font-bold tracking-widest text-muted uppercase">{timer?.rest ? 'Break' : 'Focus'}</p>
              <strong className="text-4xl tabular-nums">{clockText(timer ? seconds : valid ? minutes * 60 : 0)}</strong>
            </div>
          </Ring>
        </div>
        {timer ? <>
          <p className="text-center text-sm text-muted">{tasks.find((t) => t.id === timer.taskId)?.title}</p>
          <div className="flex flex-wrap justify-center gap-2">
            <Button disabled={!seconds} onClick={() => setTimer(toggleTimer(timer))}>{!seconds ? 'Saving…' : timer.until ? 'Pause' : 'Resume'}</Button>
            <ConfirmButton confirmText="Discard now" onConfirm={() => setTimer(null)}>Discard</ConfirmButton>
          </div>
        </> : <>
          <FieldRow>
            <Field label="Focus (min)" htmlFor="focus"><Input id="focus" type="number" min="1" max="180" value={focus} onChange={(e) => changeFocus(e.target.value)} /></Field>
            <Field label="Break (min)" htmlFor="break"><Input id="break" type="number" min="1" max="180" value={rest} onChange={(e) => changeRest(e.target.value)} /></Field>
          </FieldRow>
          <Field label="Task" htmlFor="focus-task">
            <Select id="focus-task" value={taskId} onChange={(e) => {
              task(e.target.value);
              goal(tasks.find((t) => t.id === e.target.value)?.goalId || '');
            }}>
              <option value="">No task</option>
              {tasks.map((t) => <option value={t.id} key={t.id}>{t.title}</option>)}
            </Select>
          </Field>
          <Field label="Goal" htmlFor="focus-goal"><GoalSelect id="focus-goal" value={goalId} onChange={(id) => goal(id || '')} /></Field>
          <div className="flex flex-wrap gap-2">
            <Button disabled={!valid} onClick={() => start(false)}>Start focus</Button>
            <Button disabled={!valid} variant="soft" onClick={() => start(true)}>Start break</Button>
          </div>
        </>}
      </Card>
      <Card className="p-4">
        <SectionTitle>Recent sessions</SectionTitle>
        {error ? <ErrorState error={error} onRetry={refetch} /> : !data.length && <p className="text-sm text-muted">{isPending ? 'Loading…' : 'Completed focus sessions will appear here.'}</p>}
        <div className="divide-y divide-line">{data.map((r) => <div key={r.id} className="py-3">
          <p className="text-sm font-bold">{r.label}</p>
          <p className="text-sm text-muted">{fmtDay(toDay(new Date(r.finishedAt)))} · {r.minutes} min</p>
        </div>)}</div>
      </Card>
    </div>
  </div>;
}
