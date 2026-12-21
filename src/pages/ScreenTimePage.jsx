import { useState } from 'react';
import { PageHeader } from '@/components/PageHeader';
import { AddEntry } from '@/components/editors/EntrySheet';
import { DayLog, LogSheet, TargetControl, useDayLog, useTarget } from '@/components/health/DayLog';
import { Card, Progress, SectionTitle } from '@/components/ui/bits';
import { BarChart, ChartGrid, WeekChart } from '@/components/ui/Charts';
import { Field, Input, Select } from '@/components/ui/Field';
import { duration } from '@/lib/sleep';

const categories = ['Social', 'Entertainment', 'Games', 'Learning', 'Work', 'Communication', 'Utilities', 'Other'];
const total = (rows) => rows.reduce((sum, r) => sum + r.minutes, 0);

function breakdown(rows, field) {
  const groups = new Map();
  for (const row of rows) {
    const key = row[field].toLowerCase();
    if (!groups.has(key)) groups.set(key, { label: row[field], value: 0 });
    groups.get(key).value += row.minutes;
  }
  return [...groups.values()].sort((a, b) => b.value - a.value);
}

export function ScreenTimePage() {
  const log = useDayLog('/screen');
  const setting = useTarget('screen');
  const limit = setting.target?.value;
  const used = total(log.entries);
  const week = total(log.data);
  function byDay(date) {
    const rows = log.data.filter((r) => r.date === date);
    return rows.length ? total(rows) : null;
  }
  return <div>
    <PageHeader title="Screen time" actions={<AddEntry compact label="Log screen time" onClick={() => log.open({})} />} />
    <DayLog log={log} label="Screen time">
      <Card className="space-y-3 p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <strong className="font-display text-3xl">{duration(used)}</strong>
          <TargetControl setting={setting} name="screen" noun="limit" label="Daily limit (minutes)" max={1440} />
        </div>
        {limit && <>
          <Progress label="Daily screen time" value={Math.min(100, used / limit * 100)} />
          <p className="text-sm">{duration(limit)} limit · {duration(Math.abs(limit - used))} {used > limit ? 'over' : 'left'}</p>
        </>}
        <WeekChart label="Usage this week" week={log.week} selected={log.day} onSelect={log.select}
          maxDate={log.today} minimumScale={limit} valueFor={byDay} format={duration}
          compact={(v) => Math.floor(v / 60) + ':' + String(v % 60).padStart(2, '0')} />
      </Card>
      <Card className="p-4">
        <SectionTitle>Daily usage</SectionTitle>
        {log.entries.map((r) => <button key={r.id} onClick={() => log.open(r)} className="flex w-full items-center gap-3 border-t border-line py-3 text-left">
          <span className="min-w-0 flex-1 font-semibold">{r.app}<span className="block text-xs font-normal text-muted">{r.category} · {r.time}</span></span>
          <strong>{duration(r.minutes)}</strong>
        </button>)}
        <p className="mb-2 text-sm text-muted">Copy minutes from your phone’s Screen Time or Digital Wellbeing. Entries add up. Tap a row to correct it.</p>
        <button className="py-2 font-semibold text-accent-ink" onClick={() => log.open({})}>+ Add app usage</button>
      </Card>
      {week > 0 && <ChartGrid>
        <BarChart title="Apps this week" subtitle={duration(week) + ' logged'} rows={breakdown(log.data, 'app')} format={duration} max={week} showShare />
        <BarChart title="Categories this week" rows={breakdown(log.data, 'category')} format={duration} max={week} showShare />
      </ChartGrid>}
    </DayLog>
    {log.entry && <ScreenSheet log={log} />}
  </div>;
}

function ScreenSheet({ log }) {
  const row = log.entry;
  const [app, name] = useState(row.app || '');
  const [minutes, set] = useState(row.minutes || '');
  const [category, select] = useState(row.category || 'Other');
  const recent = breakdown(log.data, 'app').slice(0, 6);
  return <LogSheet log={log} title={row.id ? 'Edit usage' : 'Log screen time'}
    body={{ app, category, minutes: Number(minutes) }} disabled={!app.trim() || !Number(minutes)}>
    <Field label="App" htmlFor="app-name"><Input id="app-name" required maxLength={80} value={app} onChange={(e) => name(e.target.value)} /></Field>
    {!row.id && !!recent.length && <div className="flex flex-wrap gap-2">{recent.map(({ label }) =>
      <button type="button" className="rounded-xl bg-accent-soft px-3 py-2 text-sm text-accent-ink" key={label}
        onClick={() => { name(label); select(log.data.find((r) => r.app === label).category); }}>{label}</button>)}</div>}
    <Field label="Category" htmlFor="category"><Select id="category" value={category} onChange={(e) => select(e.target.value)}>
      {categories.map((c) => <option key={c}>{c}</option>)}</Select></Field>
    <Field label="Minutes used" htmlFor="minutes"><Input id="minutes" required type="number" min={1} max={1440} inputMode="numeric"
      value={minutes} onChange={(e) => set(e.target.value)} /></Field>
  </LogSheet>;
}
