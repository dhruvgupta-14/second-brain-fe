import { Hash, Inbox, Library, Pin, Plus, Search, Trash2, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { toast } from 'sonner';
import { api } from '@/api/client';
import { useAction, useGet, useItems } from '@/api/hooks';
import { useEditors } from '@/components/editors/EditorsProvider';
import { firstUrl } from '@/components/library/AddItemSheet';
import { localDay } from '@/lib/dates';
import { BulkActions } from '@/components/library/BulkActions';
import { LinkTools } from '@/components/library/LinkTools';
import { CollectionFilter } from '@/components/library/Collections';
import { ItemCard } from '@/components/library/ItemCard';
import { PageHeader } from '@/components/PageHeader';
import { Button } from '@/components/ui/Button';
import { Chip, Empty, ErrorState, Skeleton, Spinner } from '@/components/ui/bits';
import { ConfirmButton } from '@/components/ui/ConfirmButton';
import { CATEGORIES, CATEGORY_ORDER } from '@/lib/labels';

export function LibraryPage() {
  const [params, setParams] = useSearchParams();
  const editors = useEditors();
  const view = params.get('view') ?? 'all'; // all | inbox | pinned | trash
  const category = params.get('category') ?? '';
  const tag = params.get('tag') ?? '';
  const q = params.get('q') ?? '';
  const [selection, selectItems] = useState(null);
  const [text, setText] = useState(q);

  // Keep the old ?status=inbox links working.
  const inboxParam = params.get('status') === 'inbox';

  const update = (changes) =>
    setParams(
      (prev) => {
        const next = new URLSearchParams(prev);
        for (const [k, v] of Object.entries(changes)) v ? next.set(k, v) : next.delete(k);
        return next;
      },
      { replace: true },
    );

  // ?item=… opens an item; ?add=link (+ url/text from the phone's share sheet) opens "Save".
  useEffect(() => {
    const item = params.get('item');
    const add = params.get('add');
    if (item) {
      editors.item(item);
      update({ item: null });
    } else if (add) {
      const shared = params.get('url') || firstUrl(params.get('text') ?? '') || '';
      const sharedText = params.get('text') ?? '';
      if (add === 'note' || (!shared && sharedText)) editors.add({ tab: 'note', content: sharedText, title: params.get('title') ?? '' });
      else editors.add({ tab: add === 'file' ? 'file' : 'link', url: shared });
      update({ add: null, url: null, text: null, title: null });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [params]);

  useEffect(() => {
    if (inboxParam) update({ status: null, view: 'inbox' });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [inboxParam]);

  // Debounce the search box into the URL.
  useEffect(() => {
    const t = setTimeout(() => text !== q && update({ q: text.trim() }), 300);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [text]);

  const filters = {
    watch: ['queue', 'watched'].includes(view) ? view : undefined,
    broken: view === 'broken' ? 'true' : undefined,
    collection: params.get('collection') || undefined,
    category: category || undefined,
    tag: tag || undefined,
    q: q || undefined,
    status: view === 'inbox' ? 'inbox' : undefined,
    pinned: view === 'pinned' ? 'true' : undefined,
    trash: view === 'trash' ? 'true' : undefined,
  };
  useEffect(() => { selectItems(null); }, [view, tag, category, q, filters.collection]);
  const { data, isPending, error, refetch, fetchNextPage, hasNextPage, isFetchingNextPage } = useItems(filters);
  const { data: picks = [] } = useGet('/items/rediscover', { today:localDay() });
  const { data: stats } = useGet('/items/stats');
  const { data: tags = [] } = useGet('/items/tags');
  const items = data?.pages.flatMap((p) => p.items) ?? [];
  const total = data?.pages[0]?.total ?? 0;

  const emptyTrash = useAction('/items', () => api('/items/trash', { method: 'DELETE' }));

  // Load more automatically when the end of the grid scrolls into view.
  const sentinel = useRef(null);
  useEffect(() => {
    const el = sentinel.current;
    if (!el || !hasNextPage) return;
    const io = new IntersectionObserver(([e]) => e.isIntersecting && !isFetchingNextPage && fetchNextPage(), { rootMargin: '600px' });
    io.observe(el);
    return () => io.disconnect();
  }, [hasNextPage, isFetchingNextPage, fetchNextPage]);

  const filtered = Boolean(category || tag || q || view !== 'all' || filters.collection);

  return (
    <div>
      <PageHeader
        title="Library"
        subtitle={stats ? `${stats.total} saved · ${stats.inbox} in inbox` : 'Everything you saved'}
        actions={
          <Button onClick={() => editors.add({ tab: 'link' })} className="hidden sm:inline-flex">
            <Plus className="h-4 w-4" /> Save
          </Button>
        }
      />

      <LinkTools view={view} update={update} open={editors.item} />
      <CollectionFilter value={filters.collection || ''} select={(collection) => update({ collection })} />
      <div className="sticky top-0 z-20 -mx-4 space-y-2.5 bg-bg/90 px-4 pt-1 pb-3 backdrop-blur-xl sm:-mx-6 sm:px-6 lg:-mx-10 lg:px-10">
        <div className="relative">
          <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-muted" />
          <input
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Search titles, notes, tags…"
            className="h-11 w-full rounded-2xl border border-line bg-card pr-10 pl-10 text-[15px] outline-none focus:border-accent focus:ring-4 focus:ring-accent/15"
            aria-label="Search library"
          />
          {text && (
            <button type="button" onClick={() => setText('')} aria-label="Clear search" className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded-full p-1 text-muted hover:bg-sunken">
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
        <div className="scrollbar-none -mx-4 flex gap-1.5 overflow-x-auto px-4 sm:mx-0 sm:flex-wrap sm:px-0">
          <Chip active={view === 'all' && !category} onClick={() => update({ view: null, category: null })} count={stats?.total}>
            All
          </Chip>
          {['queue', 'watched'].map((key) => <Chip key={key} active={view === key}
            onClick={() => update({ view: view === key ? null : key })}>{key === 'queue' ? 'Watch later' : 'Watched'}</Chip>)}
          <Chip active={view === 'inbox'} icon={Inbox} onClick={() => update({ view: view === 'inbox' ? null : 'inbox' })} count={stats?.inbox}>
            Inbox
          </Chip>
          <Chip active={view === 'pinned'} icon={Pin} onClick={() => update({ view: view === 'pinned' ? null : 'pinned' })} count={stats?.pinned || undefined}>
            Pinned
          </Chip>
          <span className="mx-0.5 w-px shrink-0 self-stretch bg-line" aria-hidden />
          {CATEGORY_ORDER.filter((c) => !stats || stats.categories[c] > 0 || category === c).map((c) => (
            <Chip
              key={c}
              active={category === c}
              icon={CATEGORIES[c].icon}
              color={CATEGORIES[c].color}
              onClick={() => update({ category: category === c ? null : c, view: view === 'trash' ? null : params.get('view') })}
              count={stats?.categories[c]}
            >
              {CATEGORIES[c].plural}
            </Chip>
          ))}
          {(stats?.trash > 0 || view === 'trash') && (
            <>
              <span className="mx-0.5 w-px shrink-0 self-stretch bg-line" aria-hidden />
              <Chip active={view === 'trash'} icon={Trash2} onClick={() => update({ view: view === 'trash' ? null : 'trash', category: null })} count={stats?.trash}>
                Trash
              </Chip>
            </>
          )}
        </div>
        {tags.length > 0 && view !== 'trash' && (
          <div className="scrollbar-none -mx-4 flex gap-1.5 overflow-x-auto px-4 sm:mx-0 sm:px-0">
            {tags.slice(0, 30).map((t) => (
              <button
                key={t.name}
                type="button"
                onClick={() => update({ tag: tag === t.name ? null : t.name })}
                className={`inline-flex h-7 shrink-0 items-center gap-0.5 rounded-lg px-2 text-[12px] font-semibold transition ${tag === t.name ? 'bg-accent text-on-accent' : 'text-muted hover:bg-sunken hover:text-ink'}`}
              >
                <Hash className="h-3 w-3" />
                {t.name}
              </button>
            ))}
          </div>
        )}
      </div>

      {!filtered && picks.length > 0 && <details className="mb-4 rounded-2xl border border-line bg-card p-3">
        <summary className="cursor-pointer py-1 font-semibold">Rediscover today · {picks.length}</summary>
        {picks.map((r) => <button key={r.id} onClick={() => editors.item(r.id)}
          className="block w-full border-t border-line py-3 text-left text-sm text-accent-ink">
          <span className="mr-2 text-xs text-muted">{r.category}</span>{r.title}
        </button>)}
      </details>}
      {view === 'trash' && (
        <div className="mb-4 flex flex-wrap items-center gap-3 rounded-2xl bg-sunken px-4 py-3 text-sm">
          <Trash2 className="h-4 w-4 text-muted" />
          <span className="flex-1 text-muted">Items in the trash are deleted for good after 30 days.</span>
          {items.length > 0 && (
            <ConfirmButton size="sm" onConfirm={() => emptyTrash.mutate(undefined, { onSuccess: (r) => toast(`Deleted ${r.removed ?? ''} items forever`) })}>
              Empty trash
            </ConfirmButton>
          )}
        </div>
      )}

      {view !== 'trash' && !!items.length && <BulkActions items={items} ids={selection} select={selectItems} />}
      {error && <ErrorState error={error} onRetry={refetch} />}

      {isPending ? (
        <div className="columns-2 gap-3 sm:columns-3 lg:columns-4">
          {[180, 240, 140, 220, 260, 160, 200, 150].map((h, i) => (
            <Skeleton key={i} className="mb-3 break-inside-avoid" style={{ height: h }} />
          ))}
        </div>
      ) : items.length === 0 ? (
        filtered ? (
          <Empty icon={Search} title="Nothing here" action={<Button variant="secondary" onClick={() => (setText(''), setParams({}))}>Clear filters</Button>}>
            {view === 'trash' ? 'The trash is empty.' : 'Try a different filter or search.'}
          </Empty>
        ) : (
          <Empty icon={Library} title="Your library is empty" action={<Button onClick={() => editors.add({ tab: 'link' })}><Plus className="h-4 w-4" /> Save your first link</Button>}>
            Save YouTube videos, X posts, Instagram reels, Reddit threads, images, PDFs and notes — all in one place.
          </Empty>
        )
      ) : (
        <>
          {filtered && <p className="mb-3 text-[13px] text-muted">{total} result{total === 1 ? '' : 's'}</p>}
          {view === 'queue' && <p className="mb-3 text-sm text-muted">Open an item to move it up or down in the full queue.</p>}
          <div className={view === 'queue' ? 'grid grid-cols-2 items-start gap-3 sm:grid-cols-3 lg:grid-cols-4' : 'columns-2 gap-3 sm:columns-3 lg:columns-4'}>
            {items.map((it) => (
              <ItemCard key={it.id} item={it} selected={selection?.includes(it.id)} onOpen={() => {
                if (!selection) editors.item(it.id);
                else if (selection.includes(it.id)) selectItems(selection.filter((id) => id !== it.id));
                else if (selection.length < 100) selectItems([...selection, it.id]);
                else toast('Select up to 100 at a time.');
              }} />
            ))}
          </div>
          <div ref={sentinel} className="grid h-16 place-items-center">
            {isFetchingNextPage && <Spinner />}
          </div>
        </>
      )}
    </div>
  );
}
