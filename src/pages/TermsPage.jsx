import { Link } from 'react-router-dom';
import { BookOpenText, Pencil, X } from 'lucide-react';
import { useState } from 'react';
import { useGet } from '@/api/hooks';
import { AddEntry, EntrySearch, EntrySheet, useEntryEditor } from '@/components/editors/EntrySheet';
import { PageHeader } from '@/components/PageHeader';
import { Card, Chip, Empty, ErrorState, Skeleton } from '@/components/ui/bits';
import { Field, Input, Select, Textarea } from '@/components/ui/Field';
import { TagInput } from '@/components/ui/TagInput';
import { fmtDay, toDay } from '@/lib/dates';

export function TermsPage() {
  const editor = useEntryEditor('/terms');
  const [q, setQ] = useState('');
  const [tag, setTag] = useState('');
  const [sort, setSort] = useState('recent');
  const { data = [], isPending, error, refetch } = useGet('/terms', { q, tag });
  const entries = sort === 'recent' ? data : [...data].sort((a, b) => a.term.localeCompare(b.term));

  return (
    <div>
      <PageHeader title="Terms" subtitle="Words and ideas you’ve picked up." actions={<AddEntry label="New term" onClick={() => editor.open({})} />} />
      <Link className="mb-4 inline-block font-semibold text-accent-ink" to="/flashcards">Review as flashcards →</Link>
      <div className="mb-4 flex items-center gap-2">
        <EntrySearch label="Search terms and definitions" onChange={setQ} />
        <Select className="w-auto" aria-label="Sort terms" value={sort} onChange={(e) => setSort(e.target.value)}>
          <option value="recent">Newest</option>
          <option value="alpha">A–Z</option>
        </Select>
      </div>
      {tag && <Chip active className="mb-4" onClick={() => setTag('')}>#{tag} <X className="h-3.5 w-3.5" /></Chip>}
      {isPending ? <Skeleton className="h-40" /> : error ? <ErrorState error={error} onRetry={refetch} /> : !entries.length ? (
        <Empty icon={BookOpenText} title={q || tag ? 'No matching terms' : 'Save your first term'}>
          {q || tag ? 'Try a different word or tag.' : 'Add a definition while it’s fresh. You can include an example and where you heard it.'}
        </Empty>
      ) : (
        <div className="grid items-start gap-3 lg:grid-cols-2">
          {entries.map((item) => (
            <Card key={item.id} className="min-w-0 p-5">
              <button type="button" className="group block w-full text-left" onClick={() => editor.open(item)} aria-label={`Edit ${item.term}`}>
                <span className="flex items-center justify-between gap-3 text-xs text-muted">
                  {fmtDay(toDay(new Date(item.createdAt)))}
                  <Pencil className="h-4 w-4 group-hover:text-accent" />
                </span>
                <span className="mt-1 block font-display text-2xl font-semibold group-hover:text-accent">{item.term}</span>
                <span className="mt-1 block whitespace-pre-wrap">{item.definition}</span>
                {item.example && <span className="mt-3 block border-l-2 border-accent/50 pl-3 text-sm whitespace-pre-wrap text-muted italic">{item.example}</span>}
                {item.source && <span className="mt-3 block text-[13px] text-muted">From {item.source}</span>}
              </button>
              {item.tags.length > 0 && (
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {item.tags.map((t) => <Chip key={t} active={tag === t} onClick={() => setTag(tag === t ? '' : t)}>#{t}</Chip>)}
                </div>
              )}
            </Card>
          ))}
        </div>
      )}
      {editor.entry && <TermSheet item={editor.entry} onClose={editor.close} />}
    </div>
  );
}

function TermSheet({ item, onClose }) {
  const [term, setTerm] = useState(item.term ?? '');
  const [definition, setDefinition] = useState(item.definition ?? '');
  const [example, setExample] = useState(item.example ?? '');
  const [source, setSource] = useState(item.source ?? '');
  const [tags, setTags] = useState(item.tags ?? []);
  return (
    <EntrySheet title={item.id ? 'Edit term' : 'New term'} path="/terms" id={item.id} onClose={onClose}
      body={{ term, definition, example, source, tags }} disabled={!term.trim() || !definition.trim()}>
      <Field label="Term" htmlFor="term">
        <Input id="term" required value={term} onChange={(e) => setTerm(e.target.value)} maxLength={160} placeholder="e.g. Serendipity" />
      </Field>
      <Field label="Definition" htmlFor="definition">
        <Textarea id="definition" required value={definition} onChange={(e) => setDefinition(e.target.value)} maxLength={20000} placeholder="What does it mean?" />
      </Field>
      <Field label="Example (optional)" htmlFor="example">
        <Textarea id="example" minRows={2} value={example} onChange={(e) => setExample(e.target.value)} maxLength={10000} />
      </Field>
      <Field label="Source (optional)" htmlFor="source">
        <Input id="source" value={source} onChange={(e) => setSource(e.target.value)} maxLength={2048} placeholder="Book, person or link" />
      </Field>
      <Field label="Tags (optional)"><TagInput value={tags} onChange={setTags} /></Field>
    </EntrySheet>
  );
}
