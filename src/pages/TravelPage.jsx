import { useState } from 'react';
import { Records, History, name, dated, amount, notes, sumMoney } from '@/components/Records';
import { Select } from '@/components/ui/Field';
import { localDay, fmtDay } from '@/lib/dates';
import { price } from '@/lib/expenses';

const fields = [name('Destination'), { ...dated, key:'start', label:'Departure' }, { ...dated, key:'end', label:'Return' },
  { ...notes, key:'bookings', label:'Bookings' },
  { key:'itinerary', label:'Stop', fields:[dated, name('Place or activity')] },
  { key:'checklist', label:'Checklist item', fields:[name('Item'), { key:'done', label:'Done', type:'check' }] },
  { key:'costs', label:'Trip expense', fields:[dated, name('Purpose'), amount] }, notes];
const status = (r) => r.start > localDay() ? 'Upcoming' : r.end < localDay() ? 'Visited' : 'In progress';

export function TravelPage() {
  const [view, set] = useState('');
  return <Records path="/travel" title="Travel" singular="trip" fields={fields} searchable
    tools={<Select className="mb-4" value={view} aria-label="Trip status" onChange={(e) => set(e.target.value)}>
      <option value="">All trips</option><option>Upcoming</option><option>In progress</option><option>Visited</option>
    </Select>} filter={(r) => !view || status(r) === view} saved={() => set('')}
    validate={(r) => r.end < r.start ? 'Choose a return date on or after departure.' : ''}
    empty="Plan a trip or record somewhere you’ve visited.">
    {(r) => <>
      <p className="text-sm text-muted">{status(r)} · {fmtDay(r.start)} – {fmtDay(r.end)}</p>
      {r.bookings && <p className="whitespace-pre-wrap">{r.bookings}</p>}
      <History label="Itinerary" rows={[...r.itinerary].sort((a,b) => a.date.localeCompare(b.date))}>{(s) => s.title}</History>
      <History label="Checklist" rows={r.checklist}>{(s) => (s.done ? '✓ ' : '○ ') + s.title}</History>
      <History label={'Trip expenses · ' + price(sumMoney(r.costs))} rows={r.costs}>{(s) => <p>{s.title}</p>}</History>
      <p className="text-xs text-muted">Trip totals are separate. Log purchases in Expenses to include them in Finance.</p>
    </>}
  </Records>;
}
