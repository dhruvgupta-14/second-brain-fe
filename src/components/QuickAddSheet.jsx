import { useQueryClient } from '@tanstack/react-query';
import { BookOpenText, Film, Link2, ListChecks, Moon, NotebookPen, Repeat, Search, ShoppingCart,
  Star, StickyNote, Target, Upload, Utensils, Wallet } from 'lucide-react';
import { Bell, Hourglass, Scale } from 'lucide-react';
import { Droplets } from 'lucide-react';
import { ScaleIcon } from 'lucide-react';
import { Dumbbell } from 'lucide-react';
import { Smile } from 'lucide-react';
import { Pill } from 'lucide-react';
import { Smartphone } from 'lucide-react';
import { Banknote } from 'lucide-react';
import { CalendarClock } from 'lucide-react';
import { ArrowRightLeft } from 'lucide-react';
import { PiggyBank } from 'lucide-react';
import { Landmark } from 'lucide-react';
import { ReceiptText } from 'lucide-react';
import { BookMarked } from 'lucide-react';
import { GraduationCap } from 'lucide-react';
import { Quote } from 'lucide-react';
import { Lightbulb } from 'lucide-react';
import { Users } from 'lucide-react';
import { Plane } from 'lucide-react';
import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { localDay } from '@/lib/dates';
import { usePref } from '@/lib/prefs';
import { actionGroups, quickDestination, readFavourites } from '@/lib/quickAdd';
import { useEditors } from './editors/EditorsProvider';
import { Input } from './ui/Field';
import { Sheet } from './ui/Sheet';

const icons = {
  'travel': Plane,
  'people': Users,
  'ideas': Lightbulb,
  'quotes': Quote,
  'learning': GraduationCap,
  'books': BookMarked,
  'bills': ReceiptText,
  'wealth': Landmark,
  'savings': PiggyBank,
  'loans': ArrowRightLeft,
  'subscriptions': CalendarClock,
  'income': Banknote,
  'screen': Smartphone,
  'medicines': Pill,
  'mood': Smile,
  'workouts': Dumbbell,
  'weight': ScaleIcon,
  'water': Droplets,
  decision: Scale, countdown: Hourglass, reminder: Bell,
  task: ListChecks, link: Link2, note: StickyNote, file: Upload, habit: Repeat, goal: Target,
  buy: ShoppingCart, journal: NotebookPen, term: BookOpenText, sleep: Moon, watchlist: Film,
  expense: Wallet, food: Utensils,
};

export function QuickAddSheet({ onClose }) {
  const editors = useEditors();
  const navigate = useNavigate();
  const location = useLocation();
  const client = useQueryClient();
  const [search, setSearch] = useState('');
  const [saved, save] = usePref('sb:quick:favourites', '');
  const favourites = readFavourites(saved);
  const groups = actionGroups(location.pathname, favourites, search);
  const today = localDay();
  const detail = client.getQueryData(['data', location.pathname, { today }]);

  function open(id) {
    const { to, editor, data } = quickDestination(id, location, today, detail);
    onClose();
    if (to) navigate(to);
    else editors[editor](data);
  }

  return (
    <Sheet open onClose={onClose} title="Quick add" autoFocus={window.matchMedia('(pointer: fine)').matches}>
      <div className="sticky top-0 z-10 bg-card pt-1 pb-3">
        <Search size={18} className="pointer-events-none absolute top-4 left-3.5 text-muted" />
        <Input type="search" aria-label="Search actions" placeholder="Search actions…" className="pl-10"
          value={search} onChange={(e) => setSearch(e.target.value)}
          onKeyDown={(e) => {
            if (e.key !== 'Enter' || e.nativeEvent.isComposing) return;
            e.preventDefault();
            if (groups.length) open(groups[0][1][0].id);
          }} />
      </div>
      {!groups.length && <p role="status" className="py-5 text-center text-muted">No actions found. Try “task” or “food”.</p>}
      {groups.map(([title, items]) => (
        <section key={title} className="mb-4">
          <h3 className="mb-2 text-xs font-bold tracking-wide text-muted uppercase">
            {title === 'All actions' && groups.length > 1 ? 'More actions' : title}
          </h3>
          <div className="grid gap-2 sm:grid-cols-2">
            {items.map(({ id, label, hint }) => {
              const Icon = icons[id];
              const starred = favourites.includes(id);
              const { data } = quickDestination(id, location, today, detail);
              const context = data?.goalId || data?.parentGoalId ? detail.title : data?.lifeAreaId ? detail.name
                : data?.dueDate ? data.dueDate === today ? 'Due today' : 'Due ' + data.dueDate : null;
              return (
                <div key={id} className="flex items-center rounded-2xl border border-line bg-bg hover:border-accent/50">
                  <button type="button" onClick={() => open(id)} className="flex min-w-0 flex-1 items-center gap-2 p-2 pr-0 text-left">
                    <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-accent-soft text-accent-ink"><Icon size={19} /></span>
                    <span className="min-w-0">
                      <span className="block text-[15px] font-bold">{label}</span>
                      <span className="block truncate text-xs text-muted">{context || hint}</span>
                    </span>
                  </button>
                  <button type="button" aria-label={`Favourite ${label}`} aria-pressed={starred}
                    className="grid size-11 shrink-0 place-items-center rounded-xl text-muted hover:text-accent-ink aria-pressed:text-accent-ink"
                    onClick={() => save((starred ? favourites.filter((key) => key !== id) : [...favourites, id]).join(','))}>
                    <Star size={18} fill={starred ? 'currentColor' : 'none'} />
                  </button>
                </div>
              );
            })}
          </div>
        </section>
      ))}
    </Sheet>
  );
}
