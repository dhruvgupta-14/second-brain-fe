import { Bell, Droplets, Pencil } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { toast } from 'sonner';
import { api, errorText } from '@/api/client';
import { useAction } from '@/api/hooks';
import { PageHeader } from '@/components/PageHeader';
import { AddEntry } from '@/components/editors/EntrySheet';
import { DayLog, LogSheet, TargetControl, useDayLog, useTarget } from '@/components/health/DayLog';
import { Button } from '@/components/ui/Button';
import { Card, Ring, SectionTitle } from '@/components/ui/bits';
import { WeekChart } from '@/components/ui/Charts';
import { Field, Input } from '@/components/ui/Field';
import { clockTime } from '@/lib/sleep';
import { ReminderForm } from './RemindersPage';

const total = (rows) => rows.reduce((sum, row) => sum + row.ml, 0);

export function WaterPage() {
  const log = useDayLog('/water');
  const [remind, setRemind] = useState(false);
  const setting = useTarget('water');
  const target = setting.target?.value;
  const ml = total(log.entries);
  const add = useAction('/water', (amount) => api('/water', { method: 'POST',
    body: { date: log.day, time: clockTime(new Date()), ml: amount } }));
  return <div>
    <PageHeader title="Water" actions={<AddEntry label="Log water" onClick={() => log.open({})} />} />
    <DayLog log={log} label="Water">
      <Card className="p-4 sm:p-6">
        <div className="flex flex-wrap items-center gap-4">
          <Ring size={80} stroke={8} value={target ? ml / target * 100 : 0}>
            <Droplets className="size-8 text-accent" />
          </Ring>
          <div className="min-w-36 flex-1" aria-live="polite">
            <h2 className="text-3xl font-semibold">{ml.toLocaleString()} ml</h2>
            <p className="text-sm text-muted">{!target ? 'No daily target' : ml >= target ? 'Target reached · ' + target + ' ml' : (target - ml) + ' ml left of ' + target + ' ml'}</p>
          </div>
          <TargetControl name="water" setting={setting} label="Daily target (ml)" max={100000} />
        </div>
        <div className="my-4 grid grid-cols-3 gap-2">
          {[150, 250, 500].map((amount) => <Button key={amount} variant="secondary" className="h-12 px-1 text-[13px]" disabled={add.isPending}
            onClick={() => add.mutate(amount, { onError: (e) => toast.error(errorText(e)) })}>+{amount} ml</Button>)}
        </div>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <Button variant="ghost" className="px-1" onClick={() => setRemind(true)}><Bell size={16} />Add reminder</Button>
          <Link className="text-sm font-semibold text-accent-ink" to="/reminders">Manage alerts</Link>
        </div>
      </Card>
      <Card className="p-4">
        <SectionTitle>Weekly intake · ml</SectionTitle>
        <WeekChart label="Water this week" week={log.week} selected={log.day} onSelect={log.select} maxDate={log.today}
          minimumScale={target} valueFor={(date) => total(log.data.filter((row) => row.date === date)) || null}
          format={(v) => v + ' ml'} compact={(v) => v < 1000 ? v : Number((v / 1000).toFixed(2)) + 'L'} />
      </Card>
      <Card className="p-4">
        <SectionTitle>Entries</SectionTitle>
        {!log.entries.length && <p className="text-sm text-muted">Tap a quantity or add a custom amount.</p>}
        {log.entries.map((r) => <button className="flex w-full items-center gap-4 border-t border-line py-3 text-sm" key={r.id} onClick={() => log.open(r)}>
          <span className="text-muted">{r.time}</span><strong>{r.ml} ml</strong><Pencil className="ml-auto size-4 text-muted" />
        </button>)}
      </Card>
    </DayLog>
    {log.entry && <WaterForm log={log} />}
    {remind && <ReminderForm row={{ title: 'Drink water', frequency: 'daily' }} close={() => setRemind(false)} />}
  </div>;
}

function WaterForm({ log }) {
  const [ml, set] = useState(log.entry.ml ?? '');
  return <LogSheet log={log} title={log.entry.id ? 'Edit water' : 'Log water'} body={{ ml: Number(ml) }} disabled={!Number(ml)}>
    <Field label="Amount (ml)" htmlFor="water-ml">
      <Input type="number" id="water-ml" min="1" max="10000" inputMode="numeric" required value={ml} onChange={(e) => set(e.target.value)} />
    </Field>
  </LogSheet>;
}
