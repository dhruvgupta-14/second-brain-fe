import { useState } from 'react';
import { Records, name, choice, notes } from '@/components/Records';
import { useEditors } from '@/components/editors/EditorsProvider';
import { Select } from '@/components/ui/Field';
import { Button } from '@/components/ui/Button';

const levels = ['Medium','High','Low'];
const fields = [name('Idea'), { key:'category', label:'Category', initial:'Project' },
  choice('priority', 'Priority', levels), choice('potential', 'Potential', levels), { ...notes, label:'What would you try first?' }];

export function IdeasPage() {
  const editors = useEditors();
  const [priority, set] = useState('');
  return <Records path="/ideas" title="Ideas" singular="idea" fields={fields} searchable
    tools={<Select aria-label="Filter priority" className="mb-4" value={priority} onChange={(e) => set(e.target.value)}>
      <option value="">All priorities</option>{levels.map((v) => <option key={v}>{v}</option>)}</Select>}
    filter={(r) => !priority || r.priority === priority} initial={{ priority: priority || 'Medium' }}
    saved={() => set('')} empty="Capture a possibility and decide what to explore first.">
    {(r) => <>
      <p className="text-sm text-muted">{r.category} · {r.priority} priority · {r.potential} potential</p>
      <Button variant="soft" onClick={() => editors.goal({ title:r.title, description:r.notes, priority:r.priority.toUpperCase() })}>Turn into goal</Button>
    </>}
  </Records>;
}
