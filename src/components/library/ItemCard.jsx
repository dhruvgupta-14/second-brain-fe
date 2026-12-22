import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Pin } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { api } from '@/api/client';
import { cn } from '@/lib/cn';
import { timeAgo } from '@/lib/dates';
import { CATEGORIES, hostOf } from '@/lib/labels';

export function CategoryBadge({ category, className }) {
  const c = CATEGORIES[category] ?? CATEGORIES.link;
  const Icon = c.icon;
  return (
    <span className={cn('inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-bold', className)} style={{ color: c.color, background: c.soft }}>
      <Icon className="h-3 w-3" aria-hidden /> {c.label}
    </span>
  );
}

/** Thumbnail, or a soft tinted placeholder with the category icon. */
export function ItemThumb({ item, className, iconSize = 'h-8 w-8', onBroken }) {
  const [broken, setBroken] = useState(null);
  const c = CATEGORIES[item.category] ?? CATEGORIES.link;
  const Icon = c.icon;
  if (item.thumbnail && broken !== item.thumbnail) {
    return <img src={item.thumbnail} alt="" loading="lazy" referrerPolicy="no-referrer" onError={() => {
      setBroken(item.thumbnail);
      onBroken?.();
    }} className={cn('w-full bg-sunken object-cover', className)} />;
  }
  return (
    <div className={cn('grid w-full place-items-center', className)} style={{ background: c.soft, color: c.color }}>
      <Icon className={iconSize} aria-hidden />
    </div>
  );
}

/** Repair visible legacy cards and expired CDN links one at a time. */
function InstagramThumb({ item }) {
  const qc = useQueryClient();
  const wrapper = useRef(null);
  const [failed, setFailed] = useState(false);
  const { mutate, isIdle } = useMutation({
    scope: { id: 'instagram-previews' },
    mutationFn: () => api(`/items/${item.id}/preview`, { method: 'POST' }),
    onSuccess: ({ item: fresh }) => {
      // Patch the matching card without refetching every page or resetting an open editor.
      qc.setQueriesData({ queryKey: ['data', '/items'] }, (old) => old?.pages && ({
        ...old,
        pages: old.pages.map((page) => ({
          ...page,
          items: page.items.map((entry) => entry.id === fresh.id && entry.updatedAt <= fresh.updatedAt ? fresh : entry),
        })),
      }));
    },
  });
  useEffect(() => {
    if (!isIdle || item.deletedAt || item.file || (item.thumbnail && !failed)) return;
    if (Date.now() - new Date(item.instagramCheckedAt).getTime() < 6 * 60 * 60 * 1000) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      mutate();
    });
    observer.observe(wrapper.current);
    return () => observer.disconnect();
  }, [item, failed, mutate, isIdle]);
  return (
    <div ref={wrapper}>
      <ItemThumb key={item.instagramCheckedAt} item={item} className={item.thumbnail ? 'max-h-72 min-h-28' : 'aspect-[2/1]'} onBroken={() => setFailed(true)} />
    </div>
  );
}

/** One saved thing in the library grid. */
export function ItemCard({ item, onOpen, selected }) {
  const isNote = item.category === 'note';
  const source = item.siteName || item.author || hostOf(item.url) || (item.file?.format ? item.file.format.toUpperCase() : '');
  return (
    <button
      type="button"
      aria-pressed={selected}
      style={selected ? { outline:'3px solid var(--accent)', outlineOffset:-3 } : undefined}
      onClick={() => onOpen(item)}
      className="group mb-3 block w-full break-inside-avoid overflow-hidden rounded-2xl border border-line/70 bg-card text-left shadow-soft transition hover:-translate-y-0.5 hover:shadow-lg focus-visible:-translate-y-0.5"
    >
      {selected != null && <span className="block p-2 text-xs font-semibold">{selected ? '✓ Selected' : 'Select'}</span>}
      {isNote ? (
        <div className="bg-[rgb(214_158_18/0.09)] px-4 pt-4 pb-3">
          <p className="line-clamp-4 font-display text-[15px] leading-snug whitespace-pre-line">{item.content}</p>
        </div>
      ) : item.category === 'instagram' ? (
        <InstagramThumb item={item} />
      ) : (
        <ItemThumb item={item} className={item.category === 'youtube' ? 'aspect-video' : item.thumbnail ? 'max-h-72 min-h-28' : 'aspect-[2/1]'} />
      )}
      <div className="space-y-1.5 p-3">
        <div className="flex items-center gap-1.5">
          <CategoryBadge category={item.category} />
          {item.status === 'inbox' && <span className="h-1.5 w-1.5 rounded-full bg-accent" title="In inbox" />}
          <span className="flex-1" />
          {item.pinned && <Pin className="h-3.5 w-3.5 fill-current text-accent" aria-label="Pinned" />}
        </div>
        {!isNote && <p className="line-clamp-2 text-[14px] leading-snug font-semibold">{item.title}</p>}
        <p className="truncate text-[12px] text-muted">
          {source ? `${source} · ` : ''}
          {timeAgo(item.createdAt)}
        </p>
        {item.tags?.length > 0 && (
          <div className="flex flex-wrap gap-1">
            {item.tags.slice(0, 3).map((t) => (
              <span key={t} className="text-[12px] font-medium text-accent-ink">
                #{t}
              </span>
            ))}
          </div>
        )}
      </div>
    </button>
  );
}

/** Compact row used on Today / goal / area pages. */
export function ItemRow({ item, onOpen }) {
  return (
    <button type="button" onClick={() => onOpen(item)} className="flex w-full items-center gap-3 rounded-2xl p-2 text-left transition hover:bg-sunken">
      <ItemThumb item={item} className="h-12 w-12 shrink-0 rounded-xl" iconSize="h-5 w-5" />
      <div className="min-w-0 flex-1">
        <p className="truncate text-[14px] font-semibold">{item.title}</p>
        <p className="truncate text-[12px] text-muted">
          {[...new Set([CATEGORIES[item.category]?.label, item.siteName || hostOf(item.url) || timeAgo(item.createdAt)])].join(' · ')}
        </p>
      </div>
    </button>
  );
}
