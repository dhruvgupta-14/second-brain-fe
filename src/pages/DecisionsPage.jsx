import { Pencil, Scale } from 'lucide-react';
import { useState } from 'react';
import { useGet } from '@/api/hooks';
import { PageHeader } from '@/components/PageHeader';
import { AddEntry, EntrySheet, useEntryEditor } from '@/components/editors/EntrySheet';
import { Card, Empty, ErrorState, Skeleton } from '@/components/ui/bits';
import { DateField, Field, FieldRow, Input, Segmented, Textarea } from '@/components/ui/Field';
import { fmtDay, localDay } from '@/lib/dates';

function reviewDue(row, today) {
  return !row.resolved && row.reviewDate && row.reviewDate <= today;
}

export function DecisionsPage() {
  const editor = useEntryEditor('/decisions');
  const [tab, setTab] = useState('all');
  const today = localDay();
  const { data = [], isPending, error, refetch } = useGet('/decisions');
  const due = data.filter((item) => reviewDue(item, today));
  const rows = tab === 'review' ? due : tab === 'closed' ? data.filter((item) => item.resolved) : data;
  return <div>
    <PageHeader title="Decision journal" actions={<AddEntry label="New decision" onClick={() => editor.open({})} />} />
    <Segmented className="mb-4 max-w-md" value={tab} onChange={setTab} size="sm" options={[
      { value: 'all', label: 'All' }, { value: 'review', label: 'Due · ' + due.length }, { value: 'closed', label: 'Reviewed' },
    ]} />
    {isPending ? <Skeleton className="h-48" /> : error ? <ErrorState error={error} onRetry={refetch} /> :
      !rows.length ? <Empty icon={Scale} title={tab === 'review' ? 'No reviews due' : tab === 'closed' ? 'No outcomes yet' : 'Record your first decision'}>
        Save your reasoning now and return later to record the outcome.
      </Empty> : <div className="space-y-3">{rows.map((item) => <Card key={item.id}>
        <button className="block w-full rounded-3xl p-4 text-left hover:bg-sunken sm:p-5" onClick={() => editor.open(item)}>
          <span className="flex flex-wrap items-center gap-2 text-xs font-semibold text-muted">
            {fmtDay(item.date)}
            {item.resolved ? <span className="text-good">Reviewed</span> : item.reviewDate &&
              <span className={reviewDue(item, today) ? 'text-warn' : 'text-accent-ink'}>Review · {fmtDay(item.reviewDate)}</span>}
            <Pencil className="ml-auto size-4" />
          </span>
          <span className="mt-2 block font-display text-xl font-bold">{item.title}</span>
          <span className="mt-1 line-clamp-3 text-sm text-muted">{item.reasoning}</span>
          {item.outcome && <span className="mt-3 line-clamp-3 rounded-xl bg-accent-soft p-3 text-sm text-accent-ink"><strong>Outcome · </strong>{item.outcome}</span>}
        </button>
      </Card>)}</div>}
    {editor.entry && <DecisionForm row={editor.entry} close={editor.close} saved={() => setTab('all')} />}
  </div>;
}

function DecisionForm({ row, close, saved }) {
  const [title, change] = useState(row.title || '');
  const [date, setDate] = useState(row.date || localDay());
  const [reviewDate, review] = useState(row.reviewDate || '');
  const [reasoning, reason] = useState(row.reasoning || '');
  const [alternatives, options] = useState(row.alternatives || '');
  const [outcome, result] = useState(row.outcome || '');
  return <EntrySheet title={row.id ? 'Review decision' : 'New decision'} path="/decisions" id={row.id} onClose={close} onSaved={saved}
    body={{ title, date, reviewDate: reviewDate || null, alternatives, reasoning, outcome }}
    disabled={!date || !title.trim() || !reasoning.trim()}>
    <Field label="What did you decide?" htmlFor="choice">
      <Input id="choice" required value={title} maxLength={200} onChange={(e) => change(e.target.value)} />
    </Field>
    <FieldRow>
      <DateField id="decided" label="Decision date" value={date} required max={localDay()} onChange={setDate} />
      <DateField id="review" label="Review date (optional)" min={date} value={reviewDate} onChange={review} />
    </FieldRow>
    <Field label="Why did you choose this?" htmlFor="reason">
      <Textarea id="reason" value={reasoning} required maxLength={10000} onChange={(e) => reason(e.target.value)} />
    </Field>
    <Field label="Alternatives considered" htmlFor="options">
      <Textarea id="options" minRows={2} maxLength={10000} value={alternatives} onChange={(e) => options(e.target.value)} />
    </Field>
    <Field label="Outcome" htmlFor="outcome" hint="Adding an outcome marks this decision as reviewed.">
      <Textarea id="outcome" minRows={2} maxLength={10000} value={outcome} onChange={(e) => result(e.target.value)} />
    </Field>
  </EntrySheet>;
}
