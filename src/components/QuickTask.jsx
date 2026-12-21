import { Plus } from 'lucide-react';
import { useState } from 'react';
import { api } from '@/api/client';
import { useAction } from '@/api/hooks';
import { Button } from './ui/Button';

/** Type and press Enter: a task due today. */
export function QuickTask({ today, extra = {}, placeholder = 'Add a task for today…' }) {
  const [title, setTitle] = useState('');
  const add = useAction('/tasks', (body) => api('/tasks', { method: 'POST', body }));
  const submit = (e) => {
    e.preventDefault();
    if (!title.trim()) return;
    add.mutate({ title: title.trim(), dueDate: today ?? null, ...extra }, { onSuccess: () => setTitle('') });
  };
  return (
    <form onSubmit={submit} className="mb-1 flex items-center gap-2 rounded-2xl bg-sunken/70 px-3 py-1.5 focus-within:ring-2 focus-within:ring-accent/30">
      <Plus className="h-5 w-5 text-muted" />
      <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder={placeholder} maxLength={200} className="min-w-0 flex-1 bg-transparent py-1.5 text-[15px] outline-none placeholder:text-muted/80" aria-label="New task" />
      {title.trim() && (
        <Button type="submit" size="sm" loading={add.isPending}>
          Add
        </Button>
      )}
    </form>
  );
}
