import { Pencil } from 'lucide-react';
import { useState } from 'react';
import { PageHeader } from '@/components/PageHeader';
import { AddEntry } from '@/components/editors/EntrySheet';
import { DayLog, LogSheet, TargetControl, useDayLog, useTarget } from '@/components/health/DayLog';
import { Card, SectionTitle } from '@/components/ui/bits';
import { Field, FieldRow, Input, Select, Textarea } from '@/components/ui/Field';
import { LineChart } from '@/components/ui/LineChart';
import { fmtDay } from '@/lib/dates';
import { measures, weightTrend } from '@/lib/weight';

export function WeightPage() {
  const log = useDayLog('/weight', 90);
  const setting = useTarget('weight');
  const [metric, select] = useState('kg');
  const unit = metric === 'kg' ? 'kg' : 'cm';
  const list = log.data.filter((r) => r.date <= log.day);
  const { points, latest, change } = weightTrend(list, metric, log.day);
  const target = setting.target?.value;
  return <div>
    <PageHeader title="Weight" actions={<AddEntry label="Log weight" onClick={() => log.open({})} />} />
    <DayLog log={log} label="Measurement">
      <Card className="p-4 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-xs font-semibold text-muted">{list.length ? 'Last entry · ' + fmtDay(list[0].date) : 'Weight'}</p>
            <h2 className="my-1 text-3xl font-semibold">{list.length ? list[0].kg + ' kg' : '—'}</h2>
            {target && <p className="text-sm text-muted">Target · {target} kg</p>}
          </div>
          <TargetControl setting={setting} name="weight" label="Target weight (kg)" step={0.01} max={2000} />
        </div>
        <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-line pt-4">
          <Select aria-label="Graph measurement" className="max-w-40" value={metric} onChange={(e) => select(e.target.value)}>
            {Object.entries(measures).map(([key, title]) => <option key={key} value={key}>{title} ({key === 'kg' ? 'kg' : 'cm'})</option>)}
          </Select>
          {latest != null && <p className="text-sm font-semibold">{latest} {unit}{change !== null && ' · ' + (change > 0 ? '+' : '') + change + ' ' + unit}</p>}
        </div>
        {points.length ? <LineChart label={measures[metric] + ' progress'} points={points} target={metric === 'kg' ? target : undefined} unit={unit} /> :
          <p className="py-6 text-sm text-muted">No measurements in this period.</p>}
        <p className="text-xs text-muted">Change across entries from {fmtDay(list.at(-1)?.date || log.day)} to {fmtDay(log.day)}. Select an earlier day for older history.</p>
      </Card>
      <Card className="p-4">
        <SectionTitle>Measurement history</SectionTitle>
        {!list.length && <p className="text-sm text-muted">Log your first measurement or choose another date.</p>}
        {list.map((row) => <button key={row.id} className="flex w-full items-center gap-3 border-t border-line py-3 text-left" onClick={() => log.open(row)}>
          <span className="min-w-0 flex-1">
            <span className="block text-xs text-muted">{fmtDay(row.date)} · {row.time}</span>
            <strong>{row.kg} kg</strong>
            <span className="mt-1 block text-xs text-muted">{['waist', 'chest', 'hips'].filter((k) => row[k]).map((k) => measures[k] + ' ' + row[k] + ' cm').join(' · ')}</span>
            {row.notes && <span className="line-clamp-2 text-sm">{row.notes}</span>}
          </span>
          <Pencil size={16} className="text-muted" />
        </button>)}
      </Card>
    </DayLog>
    {log.entry && <WeightForm log={log} />}
  </div>;
}

function WeightForm({ log }) {
  const [row, set] = useState(log.entry);
  const body = { notes: row.notes || '' };
  for (const key of Object.keys(measures)) body[key] = row[key] ? Number(row[key]) : null;
  return <LogSheet log={log} title={row.id ? 'Edit measurements' : 'Log weight'} body={body} disabled={!body.kg}>
    <FieldRow>
      {Object.entries(measures).map(([key, title]) => <Field key={key} label={title + (key === 'kg' ? ' (kg)' : ' (cm, optional)')} htmlFor={key}>
        <Input id={key} type="number" min="0.01" max="2000" step="0.01" inputMode="decimal" required={key === 'kg'}
          value={row[key] ?? ''} onChange={(e) => set({ ...row, [key]: e.target.value })} />
      </Field>)}
    </FieldRow>
    <Field label="Notes" htmlFor="notes">
      <Textarea id="notes" value={row.notes || ''} maxLength={1000} onChange={(e) => set({ ...row, notes: e.target.value })} />
    </Field>
  </LogSheet>;
}
