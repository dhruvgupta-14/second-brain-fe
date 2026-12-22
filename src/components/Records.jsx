import { Pencil, X } from 'lucide-react';
import { useState } from 'react';
import { useGet } from '@/api/hooks';
import { fmtDay, localDay } from '@/lib/dates';
import { price, toPaise } from '@/lib/expenses';
import { PageHeader } from './PageHeader';
import { AddEntry, EntrySheet, useEntryEditor } from './editors/EntrySheet';
import { Button, IconButton } from './ui/Button';
import { Card, Skeleton, ErrorState } from './ui/bits';
import { DateField, Field, Input, Select, Textarea } from './ui/Field';

export const sumMoney = (rows) => rows.reduce((n, row) => n + row.amountPaise, 0);
export const amount = { key: 'amountPaise', label: 'Amount (₹)', type: 'money' };
export const dated = { key: 'date', label: 'Date', type: 'date', initial: localDay };
export const notes = { key: 'notes', label: 'Notes', type: 'long', optional: true };
export const choice = (key, label, options) => ({ key, label, options });
export const name = (label) => ({ key: 'title', label });

function draft(fields, row) {
  return Object.fromEntries(fields.map(({ key, initial, type, options, fields }) => {
    const value = row[key] ?? (typeof initial === 'function' ? initial() : initial) ?? options?.[0];
    if (fields) return [key, (value || []).map((item) => draft(fields, item))];
    if (type === 'check') return [key, Boolean(value)];
    if (type === 'money' && value != null) return [key, String(value / 100)];
    return [key, value ?? ''];
  }));
}

function values(fields, row) {
  return Object.fromEntries(fields.map(({ key, type, fields, optional }) => {
    const v = row[key];
    if (fields) return [key, v.map((r) => values(fields, r))];
    if (optional && v === '' && ['date', 'number', 'money'].includes(type)) return [key, null];
    return [key, type === 'money' ? toPaise(v) : type === 'number' ? Number(v) : v];
  }));
}

function Fields({ fields, row, set, prefix = 'record' }) {
  return fields.map(({ key, label, type, fields, options, optional, min, max, hint, placeholder }) => {
    const id = prefix + '-' + key;
    const value = row[key];
    const change = (v) => set({ ...row, [key]: v });
    const props = { id, value, required: !optional, onChange: (e) => change(e.target.value) };
    if (fields) return <fieldset key={id} className="space-y-3">
      <legend className="font-semibold">{label} · {value.length}</legend>
      {value.map((item, i) => <div key={i} className="space-y-3 rounded-xl border border-line p-3">
        <div className="flex items-center justify-between text-sm">{label} {i + 1}
          <IconButton label={'Remove ' + label + ' ' + (i + 1)} icon={X} onClick={() => change(value.filter((_, j) => i !== j))} />
        </div>
        <Fields fields={fields} row={item} prefix={id + '-' + i}
          set={(next) => change(value.map((old, j) => i === j ? next : old))} />
      </div>)}
      <Button variant="soft" disabled={value.length >= (max ?? 500)} onClick={() => change([...value, draft(fields, {})])}>+ Add {label.toLowerCase()}</Button>
    </fieldset>;
    if (type === 'check') return <label key={id} className="flex items-center gap-3 py-2 font-semibold">
      <input type="checkbox" className="size-5 shrink-0" checked={value} onChange={(e) => change(e.target.checked)} />{label}</label>;
    if (type === 'date' || type === 'time') return <DateField key={id} {...props} type={type} min={min} max={max}
      label={label + (optional ? ' (optional)' : '')} onChange={change} />;
    return <Field key={id} htmlFor={id} label={label + (optional ? ' (optional)' : '')} hint={hint}>
      {options ? <Select {...props}>{options.map((o) => <option key={o}>{o}</option>)}</Select> :
        type === 'long' ? <Textarea {...props} maxLength={max || 5000} placeholder={placeholder} /> :
        type === 'money' ? <Input {...props} type="number" inputMode="decimal" min="0.01" max="1000000000" step="0.01" /> :
        type === 'number' ? <Input {...props} type="number" inputMode="numeric" min={min ?? 0} max={max} /> :
        <Input {...props} type={type || 'text'} maxLength={max || 200} placeholder={placeholder} />}
    </Field>;
  });
}

function Editor({ fields, row, path, title, close, validate, prepare, saved }) {
  const [form, set] = useState(() => draft(fields, row));
  const body = values(fields, form);
  const message = validate?.(body);
  return <EntrySheet path={path} id={row.id} title={(row.id ? 'Edit ' : 'Add ') + title} onClose={close}
    body={prepare ? prepare(body, row) : body} disabled={!!message} onSaved={saved}>
    <Fields row={form} fields={fields} set={set} />
    {message && <p className="text-sm text-warn" role="alert">{message}</p>}
  </EntrySheet>;
}

export function Records({ path, title, singular, fields, children, summary, query, filter, tools, empty,
  validate, prepare, initial, saved, searchable = false }) {
  const editor = useEntryEditor(path);
  const [search, set] = useState('');
  const { data = [], error, isPending, refetch } = useGet(path, query);
  const visible = data.filter((r) => (!filter || filter(r)) && (!search.trim() ||
    JSON.stringify(Object.values(r)).toLowerCase().includes(search.trim().toLowerCase())));
  return <div>
    <PageHeader title={<span className="max-[379px]:text-[26px]">{title}</span>}
      actions={<AddEntry compact label={'Add ' + singular} onClick={() => editor.open({})} />} />
    {tools}
    {isPending ? <Skeleton className="h-48" /> : error ? <ErrorState error={error} onRetry={refetch} /> :
      <div className="space-y-4">
        {summary?.(data)}
        {searchable && !!data.length && <Input type="search" aria-label={'Search ' + title} placeholder={'Search ' + title.toLowerCase()}
          value={search} onChange={(e) => set(e.target.value)} />}
        {!visible.length && <Card className="space-y-4 p-6 text-center">
          <p className="text-sm text-muted">{search || data.length ? 'No matching entries.' : empty}</p>
          <Button variant="soft" onClick={() => editor.open({})}>Add {singular}</Button>
        </Card>}
        {visible.map((r) => <Card key={r.id} className="space-y-2 p-4">
          <button className="flex w-full items-center gap-3 text-left" onClick={() => editor.open(r)}>
            <strong className="min-w-0 flex-1 text-lg">{r.title}</strong>
            {r.amountPaise != null && <strong className="text-accent-ink">{price(r.amountPaise)}</strong>}
            <Pencil size={16} className="shrink-0 text-muted" />
          </button>
          {children?.(r, editor.open)}
          {r.notes && <p className="whitespace-pre-wrap text-sm text-muted">{r.notes}</p>}
        </Card>)}
      </div>}
    {editor.entry && <Editor row={{ ...initial, ...editor.entry }} fields={fields} path={path} title={singular}
      close={editor.close} validate={validate} prepare={prepare} saved={saved} />}
  </div>;
}

export function History({ rows, label, children }) {
  if (!rows.length) return null;
  return <details className="border-t border-line pt-2 text-sm">
    <summary className="cursor-pointer py-2 font-semibold">{label} · {rows.length}</summary>
    {rows.map((r, i) => <div key={i} className="space-y-1 border-t border-line py-2">
      {r.date && <span className="mr-3 text-muted">{fmtDay(r.date)}</span>}
      {r.amountPaise != null && <strong>{price(r.amountPaise)}</strong>}
      {children?.(r)}
    </div>)}
  </details>;
}
