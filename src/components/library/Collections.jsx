import { useEffect, useState } from 'react';
import { useGet } from '@/api/hooks';
import { EntrySheet } from '../editors/EntrySheet';
import { Button } from '../ui/Button';
import { Chip } from '../ui/bits';
import { Field, Input, Select } from '../ui/Field';

export function CollectionFilter({ value, select }) {
  const { data = [], error, refetch, isSuccess } = useGet('/collections');
  const [edit, set] = useState(null);
  const row = data.find((r) => r.id === value);
  useEffect(() => {
    if (isSuccess && value && !row) select('');
  }, [isSuccess, value, row, select]);
  if (error) return <Button variant="soft" onClick={() => refetch()}>Retry collections</Button>;
  return <div className="mb-3 flex flex-wrap items-center gap-2">
    <Select className="min-w-32 flex-1" aria-label="Collection" value={value} onChange={(e) => select(e.target.value)}>
      <option value="">All collections</option>
      {data.map((r) => <option key={r.id} value={r.id}>{r.title}</option>)}
    </Select>
    {row && <Button variant="secondary" onClick={() => set(row)}>Edit</Button>}
    <Button variant="soft" onClick={() => set({ title:'' })}>+ Collection</Button>
    {edit && <EntrySheet title={edit.id ? 'Edit collection' : 'New collection'} path="/collections" id={edit.id}
      body={{ title:edit.title }} disabled={!edit.title.trim()} onClose={() => set(null)}>
      <Field label="Collection name" htmlFor="collection"><Input id="collection" required value={edit.title}
        maxLength={200} onChange={(e) => set({ ...edit, title:e.target.value })} /></Field>
      <p className="text-sm text-muted">Open an item to choose one or more collections. Deleting a collection keeps the items.</p>
    </EntrySheet>}
  </div>;
}

export function CollectionPicker({ ids, change }) {
  const { data = [] } = useGet('/collections');
  return data.length > 0 && <Field label="Collections"><div className="flex flex-wrap gap-2">
    {data.map((r) => <Chip key={r.id} className="max-w-full truncate" active={ids.includes(r.id)}
      onClick={() => change(ids.includes(r.id) ? ids.filter((id) => id !== r.id) : [...ids, r.id])}>{r.title}</Chip>)}
  </div></Field>;
}
