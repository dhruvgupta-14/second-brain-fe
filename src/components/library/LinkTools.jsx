import { useState } from 'react';
import { useGet, useAction } from '@/api/hooks';
import { api, errorText } from '@/api/client';
import { Button } from '../ui/Button';

export function CheckLink({ item, disabled }) {
  const check = useAction('/items', () => api('/items/' + item.id + '/check', { method:'POST' }));
  const messages = { responded:'Site responded. Access to the post may still require login.',
    unknown:'Inconclusive or restricted', unavailable:'Reported missing (404 or 410)', unsupported:'Manual check only for this site' };
  return <div className="text-sm text-muted">
    <Button variant="secondary" loading={check.isPending} disabled={disabled} onClick={() => check.mutate()}>Check link</Button>
    <p>{check.error ? errorText(check.error) : messages[item.linkStatus]}</p>
  </div>;
}

export function LinkTools({ view, update, open }) {
  const [show, set] = useState(false);
  const { data, error, isPending } = useGet('/items/duplicates', {}, { enabled:show });
  return <details className="mb-3 text-sm">
    <summary className="cursor-pointer py-2 font-semibold">Link maintenance</summary>
    <p className="mb-2 text-muted">Use Check link inside a saved item. Only confirmed missing responses appear here.</p>
    <div className="mb-2 flex flex-wrap gap-2">
      <Button variant="soft" onClick={() => update({ view:view === 'broken' ? null : 'broken' })}>{view === 'broken' ? 'Clear unavailable filter' : 'Unavailable'}</Button>
      <Button variant="secondary" onClick={() => set(!show)}>{show ? 'Hide duplicates' : 'Find duplicates'}</Button>
    </div>
    {show && (error ? errorText(error) : isPending ? 'Checking…' : data.length ? data.map((group, i) =>
      <div className="mb-2 rounded-xl bg-card p-3" key={i}>Same link · {group.length} copies
        {group.map((r) => <button className="block py-2 text-left font-semibold text-accent-ink" key={r.id} onClick={() => open(r.id)}>{r.title}</button>)}
      </div>) : 'No duplicates found.')}
  </details>;
}
