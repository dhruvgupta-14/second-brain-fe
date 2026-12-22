import { useState } from 'react';
import { toast } from 'sonner';
import { api, errorText } from '@/api/client';
import { useAction, useGet } from '@/api/hooks';
import { Button } from '../ui/Button';
import { ConfirmButton } from '../ui/ConfirmButton';
import { Select, Input } from '../ui/Field';

export function BulkActions({ items, ids, select }) {
  const [tags, set] = useState('');
  const [collection, choose] = useState('');
  const { data = [] } = useGet('/collections');
  const change = useAction('/items', (action) => api('/items/bulk', { method:'POST', body:{ ids, action, tags, collection } }));
  function apply(action) {
    change.mutate(action, { onSuccess: ({ count }) => { toast.success(count + ' updated'); select(null); set(''); },
      onError: (e) => toast.error(errorText(e)) });
  }
  if (!ids) return <Button className="mb-3" variant="secondary" onClick={() => select([])}>Select items</Button>;
  const disabled = !ids.length || change.isPending;
  return <div className="mb-4 space-y-2 rounded-2xl bg-card p-3">
    <div className="flex flex-wrap items-center gap-2"><strong>{ids.length} selected</strong>
      <Button variant="soft" onClick={() => select(items.slice(0,100).map((r) => r.id))}>First {Math.min(items.length,100)}</Button>
      <Button variant="ghost" onClick={() => select(null)}>Cancel</Button>
    </div>
    <div className="flex gap-2"><Input aria-label="Bulk tags" placeholder="Tags, separated by commas" value={tags} onChange={(e) => set(e.target.value)} />
      <Button disabled={disabled || !tags.trim()} onClick={() => apply('tag')}>Tag</Button></div>
    {!!data.length && <>
      <Select aria-label="Destination" value={collection} onChange={(e) => choose(e.target.value)}>
        <option value="">Choose a collection</option>{data.map((r) => <option value={r.id} key={r.id}>{r.title}</option>)}
      </Select>
      <div className="flex flex-wrap gap-2">
        <Button disabled={disabled || !collection} variant="soft" onClick={() => apply('add')}>Add to collection</Button>
        <ConfirmButton key={ids.join() + collection} disabled={disabled || !collection} onConfirm={() => apply('move')}>Replace collections</ConfirmButton>
      </div>
    </>}
    <ConfirmButton key={ids.join()} disabled={disabled} onConfirm={() => apply('trash')}>Move to trash</ConfirmButton>
  </div>;
}
