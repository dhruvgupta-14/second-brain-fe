import { BookOpen, Hash, NotebookPen, Search, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useGet } from '@/api/hooks';
import { PageHeader } from '@/components/PageHeader';
import { Button } from '@/components/ui/Button';
import { Card, Empty, ErrorState, Skeleton } from '@/components/ui/bits';
import { fmtDay, localDay, parseDay } from '@/lib/dates';
import { promptOfTheDay } from '@/lib/prompts';

export function JournalPage() {
  const [params, setParams] = useSearchParams();
  const tag = params.get('tag') ?? '';
  const q = params.get('q') ?? '';
  const [text, setText] = useState(q);
  const { data = [], isPending, error, refetch } = useGet('/journal', { q: q || undefined, tag: tag || undefined, limit: 200 }, { keepPrevious: true });
  const today = localDay();
  const wroteToday = data.some((e) => e.date === today && !(e.tags ?? []).includes('intention'));

  useEffect(() => {
    const t = setTimeout(() => {
      if (text.trim() !== q) setParams((p) => (text.trim() ? p.set('q', text.trim()) : p.delete('q'), p), { replace: true });
    }, 300);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [text]);

  // Group entries by month.
  const months = [];
  for (const e of data) {
    const key = e.date.slice(0, 7);
    let m = months.at(-1);
    if (!m || m.key !== key) months.push((m = { key, label: fmtDay(`${key}-01`, 'monthYear'), entries: [] }));
    m.entries.push(e);
  }

  return (
    <div>
      <PageHeader
        title="Journal"
        subtitle="Think on paper."
        actions={
          <Link to="/journal/new" className="hidden sm:block">
            <Button>
              <NotebookPen className="h-4 w-4" /> Write
            </Button>
          </Link>
        }
      />

      {!wroteToday && !q && !tag && (
        <Link to={`/journal/new?prompt=${encodeURIComponent(promptOfTheDay())}`} className="mb-5 block">
          <Card className="relative overflow-hidden bg-gradient-to-br from-[#fff4d6] to-[#ffe9f3] p-5 dark:from-[#2d2618] dark:to-[#2d1a26]">
            <p className="text-[12px] font-bold tracking-wide text-muted uppercase">Today’s prompt</p>
            <p className="mt-1 font-display text-[22px] leading-snug">{promptOfTheDay()}</p>
            <p className="mt-2 text-[13px] font-semibold text-accent">Start writing →</p>
          </Card>
        </Link>
      )}

      <div className="mb-4 flex flex-wrap items-center gap-2">
        <div className="relative min-w-0 flex-1">
          <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-muted" />
          <input
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Search your journal…"
            className="h-11 w-full rounded-2xl border border-line bg-card pr-4 pl-10 text-[15px] outline-none focus:border-accent focus:ring-4 focus:ring-accent/15"
            aria-label="Search journal"
          />
        </div>
        {tag && (
          <button type="button" onClick={() => setParams((p) => (p.delete('tag'), p))} className="inline-flex h-9 items-center gap-1 rounded-full bg-accent px-3 text-[13px] font-semibold text-on-accent">
            #{tag} <X className="h-3.5 w-3.5" />
          </button>
        )}
      </div>

      {error && <ErrorState error={error} onRetry={refetch} />}
      {isPending ? (
        <div className="space-y-3">
          <Skeleton className="h-24" />
          <Skeleton className="h-24" />
          <Skeleton className="h-24" />
        </div>
      ) : data.length === 0 ? (
        <Empty icon={BookOpen} title={q || tag ? 'No entries found' : 'Your journal is empty'} action={!q && !tag && <Link to="/journal/new"><Button>Write your first entry</Button></Link>}>
          {!q && !tag && 'A few lines a day is enough. Future you will love reading it.'}
        </Empty>
      ) : (
        <div className="space-y-7">
          {months.map((m) => (
            <section key={m.key}>
              <h2 className="mb-2.5 px-1 font-sans text-[13px] font-bold tracking-wide text-muted uppercase">
                {m.label} <span className="font-semibold">· {m.entries.length}</span>
              </h2>
              <div className="space-y-2.5">
                {m.entries.map((e) => (
                  <EntryCard key={e.id} entry={e} onTag={(t) => setParams((p) => (p.set('tag', t), p))} />
                ))}
              </div>
            </section>
          ))}
        </div>
      )}
      <Link to="/journal/new" className="fixed right-5 bottom-24 z-30 sm:hidden" aria-label="Write">
        <span className="grid h-12 w-12 place-items-center rounded-2xl bg-ink text-bg shadow-lg">
          <NotebookPen className="h-5 w-5" />
        </span>
      </Link>
    </div>
  );
}

function EntryCard({ entry: e, onTag }) {
  const d = parseDay(e.date);
  return (
    <Link to={`/journal/${e.id}`} className="block">
      <Card className="flex gap-4 p-4 transition hover:-translate-y-0.5 hover:shadow-lg">
        <div className="w-11 shrink-0 text-center">
          <p className="text-[11px] font-bold text-muted uppercase">{d.toLocaleDateString(undefined, { weekday: 'short' })}</p>
          <p className="font-display text-2xl leading-tight font-semibold">{d.getDate()}</p>
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <p className="min-w-0 flex-1 truncate font-bold">{e.title || e.prompt || 'Untitled'}</p>
            {e.mood && <span className="shrink-0 text-lg" title={e.mood}>{[...e.mood][0]}</span>}
          </div>
          <p className="mt-0.5 line-clamp-2 text-[14px] text-muted">{e.excerpt}</p>
          <div className="mt-1.5 flex flex-wrap items-center gap-2 text-[12px] text-muted">
            <span>{e.wordCount} words</span>
            {(e.tags ?? []).map((t) => (
              <button
                key={t}
                type="button"
                onClick={(ev) => {
                  ev.preventDefault();
                  onTag(t);
                }}
                className="inline-flex items-center font-semibold text-accent-ink hover:underline"
              >
                <Hash className="h-3 w-3" />
                {t}
              </button>
            ))}
          </div>
        </div>
      </Card>
    </Link>
  );
}
