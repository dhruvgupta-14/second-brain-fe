import { Bookmark, Check, Clapperboard, Film, Mic, Star, Tv, Video } from 'lucide-react';
import { useState } from 'react';
import { useGet } from '@/api/hooks';
import { AddEntry, EntrySearch, EntrySheet, useEntryEditor } from '@/components/editors/EntrySheet';
import { PageHeader } from '@/components/PageHeader';
import { Button } from '@/components/ui/Button';
import { Card, Empty, ErrorState, Skeleton } from '@/components/ui/bits';
import { Field, Input, Segmented, Select, Textarea } from '@/components/ui/Field';
import { fmtDay, localDay } from '@/lib/dates';

const TYPES = {
  MOVIE: { label: 'Movie', icon: Film },
  SERIES: { label: 'Series', icon: Tv },
  STANDUP: { label: 'Stand-up', icon: Mic },
  DOCUMENTARY: { label: 'Documentary', icon: Clapperboard },
  OTHER: { label: 'Other', icon: Video },
};
const TABS = [
  { value: 'WATCHLIST', label: 'To watch', icon: Bookmark },
  { value: 'WATCHED', label: 'Watched', icon: Check },
];

function TypeSelect({ filter, value, onChange }) {
  return (
    <Select id={filter ? 'type-filter' : 'watch-type'} aria-label={filter ? 'Filter by type' : 'Type'}
      className={filter ? 'w-auto max-w-[45%]' : ''} value={value} onChange={(e) => onChange(e.target.value)}>
      {filter && <option value="">All types</option>}
      {Object.entries(TYPES).map(([key, type]) => <option key={key} value={key}>{type.label}</option>)}
    </Select>
  );
}

export function WatchlistPage() {
  const editor = useEntryEditor('/watchlist');
  const [q, setQ] = useState('');
  const [type, setType] = useState('');
  const watched = editor.params.get('status') === 'WATCHED';
  const status = watched ? 'WATCHED' : 'WATCHLIST';
  const setStatus = (status) => editor.setParams({ status }, { replace: true });
  const { data = [], isPending, error, refetch } = useGet('/watchlist', { status, type, q });
  const groups = new Map();
  for (const item of data) {
    const month = watched ? item.watchedOn.slice(0, 7) : 'planned';
    if (!groups.has(month)) groups.set(month, []);
    groups.get(month).push(item);
  }

  return (
    <div>
      <PageHeader title="Watchlist" subtitle="What’s next and what you’ve seen."
        actions={<AddEntry label={watched ? 'Log watched' : 'Add title'} onClick={() => editor.open({ status, type: type || 'MOVIE' })} />} />
      <Segmented options={TABS} value={status} onChange={setStatus} className="mb-4 max-w-sm" />
      <div className="mb-5 flex items-center gap-2">
        <EntrySearch label="Search titles and notes" onChange={setQ} />
        <TypeSelect filter value={type} onChange={setType} />
      </div>
      {isPending ? <Skeleton className="h-40" /> : error ? <ErrorState error={error} onRetry={refetch} /> : !data.length ? (
        <Empty icon={Film} title={q || type ? 'No matching titles' : watched ? 'No viewing history yet' : 'Your watchlist is empty'}>
          {q || type ? 'Try another title or type.' : watched ? 'Log a title with the date you watched it to start your monthly history.' : 'Save a film, series, stand-up special or anything else you want to watch.'}
        </Empty>
      ) : (
        <div className="space-y-6">
          {[...groups].map(([key, items]) => (
            <section key={key}>
              <h2 className="mb-2 px-1 font-sans text-[13px] font-bold tracking-wide text-muted uppercase">
                {watched ? fmtDay(`${key}-01`, 'monthYear') : 'To watch'} · {items.length}
              </h2>
              <Card className="divide-y divide-line/70 px-4">
                {items.map((item) => {
                  const { label, icon: Icon } = TYPES[item.type];
                  return (
                    <div key={item.id} className="flex items-center gap-2 py-3">
                      <button type="button" onClick={() => editor.open(item)} className="flex min-w-0 flex-1 items-center gap-3 text-left hover:text-accent">
                        <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-accent-soft text-accent-ink"><Icon className="h-5 w-5" /></span>
                        <span className="min-w-0">
                          <span className="block font-bold">{item.title}</span>
                          <span className="flex flex-wrap items-center gap-x-2 text-[13px] text-muted">
                            {label}
                            {watched && <span>· {fmtDay(item.watchedOn, 'month')}</span>}
                            {item.rating && <span className="inline-flex items-center gap-1"><Star className="h-3.5 w-3.5 fill-warn text-warn" />{item.rating}/5</span>}
                          </span>
                          {item.notes && <span className="mt-1 line-clamp-2 text-sm text-muted">{item.notes}</span>}
                        </span>
                      </button>
                      {!watched && (
                        <Button size="sm" variant="soft" aria-label={`Mark ${item.title} watched`}
                          onClick={() => editor.open({ ...item, status: 'WATCHED', watchedOn: localDay() })}>
                          <Check className="h-4 w-4" /> Watched
                        </Button>
                      )}
                    </div>
                  );
                })}
              </Card>
            </section>
          ))}
        </div>
      )}
      {editor.entry && <WatchSheet item={editor.entry} onClose={editor.close} onSaved={(item) => setStatus(item.status)} />}
    </div>
  );
}

function WatchSheet({ item, onClose, onSaved }) {
  const [title, setTitle] = useState(item.title ?? '');
  const [type, setType] = useState(item.type ?? 'MOVIE');
  const [status, setStatus] = useState(item.status ?? 'WATCHLIST');
  const [watchedOn, setWatchedOn] = useState(item.watchedOn ?? localDay());
  const [rating, setRating] = useState(item.rating ?? '');
  const [notes, setNotes] = useState(item.notes ?? '');
  const watched = status === 'WATCHED';
  const body = { title, type, status, notes, watchedOn: watched ? watchedOn : null, rating: watched && rating ? Number(rating) : null };

  return (
    <EntrySheet title={item.id ? 'Edit title' : 'Add title'} id={item.id} path="/watchlist" body={body} onClose={onClose}
      onSaved={onSaved} disabled={!title.trim() || (watched && !watchedOn)}>
      <Field label="Title" htmlFor="watch-title">
        <Input id="watch-title" required value={title} onChange={(e) => setTitle(e.target.value)} maxLength={240} />
      </Field>
      <Field label="Type" htmlFor="watch-type"><TypeSelect value={type} onChange={setType} /></Field>
      <Segmented value={status} options={TABS} onChange={setStatus} />
      {watched && (
        <div className="grid grid-cols-2 gap-3">
          <Field className="min-w-0" label="Watched on" htmlFor="watched-on">
            <Input id="watched-on" type="date" required max={localDay()} value={watchedOn} onChange={(e) => setWatchedOn(e.target.value)} className="min-w-0 px-2" />
          </Field>
          <Field label="Rating (optional)" htmlFor="watch-rating">
            <Select id="watch-rating" value={rating} onChange={(e) => setRating(e.target.value)}>
              <option value="">Unrated</option>
              {[5, 4, 3, 2, 1].map((n) => <option value={n} key={n}>{n} / 5</option>)}
            </Select>
          </Field>
        </div>
      )}
      {!watched && item.watchedOn && <p className="text-sm text-muted">Saving as “To watch” clears the watched date and rating.</p>}
      <Field label="Notes (optional)" htmlFor="watch-notes">
        <Textarea id="watch-notes" value={notes} maxLength={10000} onChange={(e) => setNotes(e.target.value)} />
      </Field>
    </EntrySheet>
  );
}
