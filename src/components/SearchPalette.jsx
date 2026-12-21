import { BookOpen, BookOpenText, CircleDot, Compass, Film, Library, ListChecks, Moon, Repeat, Search, ShoppingCart, Target, Utensils, Wallet } from 'lucide-react';
import { Bell, Hourglass, Scale } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useGet } from '@/api/hooks';
import { cn } from '@/lib/cn';
import { Spinner } from './ui/bits';
import { Sheet } from './ui/Sheet';

const KIND = {
  decision: { label: 'Decision', icon: Scale },
  countdown: { label: 'Countdown', icon: Hourglass },
  reminder: { label: 'Reminder', icon: Bell },
  area: { label: 'Area', icon: Compass },
  goal: { label: 'Goal', icon: Target },
  task: { label: 'Task', icon: ListChecks },
  habit: { label: 'Habit', icon: Repeat },
  journal: { label: 'Journal', icon: BookOpen },
  buy: { label: 'Buylist', icon: ShoppingCart },
  item: { label: 'Library', icon: Library },
  term: { label: 'Term', icon: BookOpenText },
  sleep: { label: 'Sleep', icon: Moon },
  watch: { label: 'Watchlist', icon: Film },
  expense: { label: 'Expense', icon: Wallet },
  food: { label: 'Food', icon: Utensils },
};

function useDebounced(value, ms) {
  const [v, setV] = useState(value);
  useEffect(() => {
    const t = setTimeout(() => setV(value), ms);
    return () => clearTimeout(t);
  }, [value, ms]);
  return v;
}

/** Search everything. Opens with Ctrl/⌘+K or "/". */
export function SearchPalette({ open, onClose }) {
  const [q, setQ] = useState('');
  const [active, setActive] = useState(0);
  const navigate = useNavigate();
  const term = useDebounced(q.trim(), 200);
  const { data = [], isFetching } = useGet('/search', { q: term }, { enabled: open && term.length >= 2, keepPrevious: true });
  const results = term.length >= 2 ? data : [];
  const list = useRef(null);

  useEffect(() => {
    if (!open) setQ('');
  }, [open]);
  useEffect(() => {
    setActive(0);
  }, [term]);
  useEffect(() => {
    list.current?.querySelector('[data-active=true]')?.scrollIntoView({ block: 'nearest' });
  }, [active]);

  const go = (r) => {
    onClose();
    navigate(r.href);
  };

  return (
    <Sheet open={open} onClose={onClose} className="sm:self-start sm:mt-[12vh]">
      <div className="sticky top-0 z-10 -mx-5 border-b border-line bg-card px-5 pt-4 pb-3 sm:-mx-6 sm:px-6">
        <div className="flex items-center gap-3">
          <Search className="h-5 w-5 shrink-0 text-muted" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'ArrowDown') (e.preventDefault(), setActive((a) => Math.min(a + 1, results.length - 1)));
              if (e.key === 'ArrowUp') (e.preventDefault(), setActive((a) => Math.max(a - 1, 0)));
              if (e.key === 'Enter' && results[active]) go(results[active]);
            }}
            placeholder="Search your second brain…"
            className="min-w-0 flex-1 bg-transparent py-1 text-[17px] outline-none placeholder:text-muted/70"
            aria-label="Search"
            data-autofocus
          />
          {isFetching && <Spinner className="h-4 w-4" />}
        </div>
      </div>
      <div ref={list} className="min-h-40 py-2" role="listbox">
        {term.length < 2 && <p className="px-1 py-6 text-center text-sm text-muted">Type at least 2 letters.</p>}
        {term.length >= 2 && !isFetching && results.length === 0 && <p className="px-1 py-6 text-center text-sm text-muted">Nothing found for “{term}”.</p>}
        {results.map((r, i) => {
          const k = KIND[r.kind] ?? { label: r.kind, icon: CircleDot };
          const Icon = k.icon;
          return (
            <button
              key={`${r.kind}-${r.id}`}
              type="button"
              role="option"
              aria-selected={i === active}
              data-active={i === active}
              onMouseMove={() => setActive(i)}
              onClick={() => go(r)}
              className={cn('flex w-full items-start gap-3 rounded-xl px-3 py-2.5 text-left', i === active && 'bg-sunken')}
            >
              <Icon className="mt-0.5 h-4 w-4 shrink-0 text-muted" />
              <div className="min-w-0 flex-1">
                <p className="truncate text-[15px] font-semibold">{r.title}</p>
                {r.snippet && <p className="line-clamp-2 text-[13px] text-muted">{r.snippet}</p>}
              </div>
              <span className="shrink-0 rounded-md bg-sunken px-1.5 py-0.5 text-[11px] font-semibold text-muted">{k.label}</span>
            </button>
          );
        })}
      </div>
    </Sheet>
  );
}
