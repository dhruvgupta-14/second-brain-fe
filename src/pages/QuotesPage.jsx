import { useState } from 'react';
import { Records, name, notes } from '@/components/Records';
import { Button } from '@/components/ui/Button';

const fields = [{ key:'quote', label:'Quote', type:'long' }, { ...name('Author'), placeholder:'Use Unknown if anonymous' },
  { key:'source', label:'Source', optional:true }, { ...notes, label:'My interpretation' },
  { key:'favourite', label:'Favourite', type:'check' }];

export function QuotesPage() {
  const [only, filter] = useState(false);
  return <Records path="/quotes" title="Quotes" singular="quote" fields={fields} searchable
    tools={<Button className="mb-4" variant={only ? 'soft' : 'secondary'} aria-pressed={only} onClick={() => filter(!only)}>
      {only ? 'Show all quotes' : '★ Favourites'}</Button>}
    initial={{ favourite:only }} filter={(r) => !only || r.favourite} empty="Save a quote and your interpretation.">
    {(r) => <>
      <blockquote className="whitespace-pre-wrap border-l-2 border-accent pl-3 font-display text-xl">{r.quote}</blockquote>
      <p className="text-sm text-muted">{r.favourite && '★ Favourite · '}{r.source}</p>
    </>}
  </Records>;
}
