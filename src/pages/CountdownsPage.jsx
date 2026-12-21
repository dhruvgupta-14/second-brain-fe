import { CalendarDays, Pencil } from 'lucide-react';
import { useState } from 'react';
import { useGet } from '@/api/hooks';
import { PageHeader } from '@/components/PageHeader';
import { AddEntry, EntrySheet, useEntryEditor } from '@/components/editors/EntrySheet';
import { Card, Empty, Skeleton, ErrorState } from '@/components/ui/bits';
import { DateField, Field, Input, Segmented, Select, Textarea, Toggle } from '@/components/ui/Field';
import { diffDays, fmtDay, localDay } from '@/lib/dates';

export function CountdownsPage() {
  const editor = useEntryEditor('/countdowns');
  const [tab, setTab] = useState('upcoming');
  const today = localDay();
  const { data = [], isPending, error, refetch } = useGet('/countdowns', { today });
  const past = tab === 'past';
  const rows = data.filter((item) => (item.next < today) === past)
    .sort((a, b) => a.next.localeCompare(b.next) * (past ? -1 : 1));
  return <div>
    <PageHeader title="Countdowns" actions={<AddEntry compact label="Add event" onClick={() => editor.open({})} />} />
    <Segmented className="mb-4 max-w-sm" value={tab} onChange={setTab}
      options={[{ value: 'upcoming', label: 'Upcoming' }, { value: 'past', label: 'Past' }]} />
    {isPending ? <Skeleton className="h-48" /> : error ? <ErrorState error={error} onRetry={refetch} /> : !rows.length ?
      <Empty icon={CalendarDays} title={past ? 'No past events' : 'No events coming up'}>Add an exam, trip or important date.</Empty> :
      <div className="grid gap-3 lg:grid-cols-2">{rows.map((event) => {
        const days = Math.abs(diffDays(today, event.next));
        return <Card key={event.id} className="overflow-hidden">
          <button className="flex w-full items-center gap-3 p-4 text-left hover:bg-sunken" onClick={() => editor.open(event)}>
            <span className="flex min-h-20 min-w-20 shrink-0 flex-col items-center justify-center rounded-2xl bg-accent-soft px-2 text-accent-ink">
              <strong className="font-display text-2xl">{days || 'Today'}</strong>
              {!!days && <span className="text-xs font-bold">{days === 1 ? 'day' : 'days'}{past && ' ago'}</span>}
            </span>
            <span className="min-w-0 flex-1">
              <span className="text-xs font-semibold text-muted">{event.kind}{event.yearly && ' · Yearly'}</span>
              <span className="block font-bold">{event.title}</span>
              <span className="text-sm text-muted">{fmtDay(event.next)}</span>
              {event.notes && <span className="mt-1 line-clamp-2 text-sm">{event.notes}</span>}
            </span>
            <Pencil className="size-4 shrink-0 text-muted" />
          </button>
        </Card>;
      })}</div>}
    {editor.entry && <EventForm item={editor.entry} close={editor.close} saved={(r) => setTab(r.yearly || r.date >= today ? 'upcoming' : 'past')} />}
  </div>;
}

function EventForm({ item, close, saved }) {
  const [title, change] = useState(item.title || '');
  const [date, setDate] = useState(item.date || localDay());
  const [kind, setKind] = useState(item.kind || 'Other');
  const [yearly, repeat] = useState(item.yearly || false);
  const [notes, setNotes] = useState(item.notes || '');
  return <EntrySheet title={item.id ? 'Edit event' : 'Add event'} path="/countdowns" id={item.id} onClose={close} onSaved={saved}
    body={{ title, date, kind, yearly, notes }} disabled={!title.trim() || !date}>
    <Field label="Event" htmlFor="event"><Input id="event" value={title} maxLength={200} onChange={(e) => change(e.target.value)} required /></Field>
    <Field label="Type" htmlFor="kind">
      <Select id="kind" value={kind} onChange={(e) => {
        setKind(e.target.value);
        repeat(['Birthday', 'Anniversary'].includes(e.target.value));
      }}>
        {['Birthday', 'Anniversary', 'Exam', 'Trip', 'Other'].map((name) => <option key={name}>{name}</option>)}
      </Select>
    </Field>
    <DateField label="Date" id="event-day" value={date} onChange={setDate} required />
    <Toggle label="Repeat every year" checked={yearly} onChange={repeat} />
    {yearly && date.endsWith('-02-29') && <p className="text-sm text-muted">Uses 28 February in non-leap years.</p>}
    <Field label="Notes" htmlFor="event-notes"><Textarea id="event-notes" maxLength={3000} value={notes} onChange={(e) => setNotes(e.target.value)} /></Field>
  </EntrySheet>;
}
