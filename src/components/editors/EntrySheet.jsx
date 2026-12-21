import { Plus, Search } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { toast } from 'sonner';
import { api, errorText } from '@/api/client';
import { useAction } from '@/api/hooks';
import { Button } from '../ui/Button';
import { Input } from '../ui/Field';
import { FormSheet } from '../ui/FormSheet';

/** Local rows open directly. Search and quick add can also open a sheet by URL. */
export function useEntryEditor(path) {
  const [params, setParams] = useSearchParams();
  const [entry, setEntry] = useState(null);
  const id = params.get('edit');
  const add = params.has('add');

  useEffect(() => {
    if (!id && !add) return;
    let active = true;
    async function load() {
      try {
        const record = id ? await api(`${path}/${encodeURIComponent(id)}`) : {};
        if (active) setEntry(record);
      } catch (error) {
        if (active) toast.error(errorText(error));
      } finally {
        if (active) {
          const next = new URLSearchParams(params);
          next.delete('edit');
          next.delete('add');
          setParams(next, { replace: true });
        }
      }
    }
    load();
    return () => { active = false; };
  }, [id, add, params, path, setParams]);

  return { entry, open: setEntry, close: () => setEntry(null), params, setParams };
}

export function AddEntry({ label, onClick, compact = false }) {
  return (
    <Button onClick={onClick} aria-label={label} className="px-3 sm:px-4">
      <Plus className="h-4 w-4" />
      <span className="hidden sm:inline">{label}</span>
      <span className={compact ? 'hidden min-[380px]:max-sm:inline' : 'sm:hidden'}>Add</span>
    </Button>
  );
}

export function EntrySearch({ label, onChange }) {
  const [text, setText] = useState('');
  useEffect(() => {
    const timer = setTimeout(() => onChange(text.trim()), 250);
    return () => clearTimeout(timer);
  }, [text, onChange]);
  return (
    <div className="relative min-w-0 flex-1">
      <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-muted" />
      <Input type="search" className="bg-card pl-10" value={text} maxLength={100} placeholder={label} aria-label={label} onChange={(e) => setText(e.target.value)} />
    </div>
  );
}

export function EntrySheet({ title, path, id, body, disabled, onClose, onSaved, children }) {
  const change = useAction(path, (method) => api(id ? `${path}/${id}` : path, { method, body: method === 'DELETE' ? undefined : body }));
  const busy = change.isPending;
  const submit = (method) => {
    if (busy) return;
    change.mutate(method, {
      onSuccess: (result) => {
        toast.success(method === 'DELETE' ? 'Deleted' : 'Saved');
        onClose();
        if (method !== 'DELETE') onSaved?.(result);
      },
    });
  };
  return (
    <FormSheet title={title} onClose={onClose} busy={busy} disabled={disabled} error={errorText(change.error)}
      onDelete={id ? () => submit('DELETE') : undefined} onSubmit={() => submit(id ? 'PATCH' : 'POST')}>
      {children}
    </FormSheet>
  );
}
