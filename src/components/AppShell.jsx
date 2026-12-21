import {
  BookOpenText, Film, Link2, ListChecks, Menu, Moon, NotebookPen, Plus, Repeat,
  ShoppingCart, StickyNote, Target, Upload, Utensils, Wallet,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { cn } from '@/lib/cn';
import { useEditors } from './editors/EditorsProvider';
import { MoreSheet, Sidebar } from './navigation/Navigation';
import { library, primaryTabs, tasks, today } from './navigation/sections';
import { useSectionNav } from './navigation/useSectionNav';
import { SearchPalette } from './SearchPalette';
import { Sheet } from './ui/Sheet';

/** Things the + button can make. */
function useQuickActions() {
  const editors = useEditors();
  const navigate = useNavigate();
  return [
    { label: 'Link', hint: 'YouTube, X, Reddit…', icon: Link2, color: '#5b4ae6', run: () => editors.add({ tab: 'link' }) },
    { label: 'Note', hint: 'A thought or idea', icon: StickyNote, color: '#c68a06', run: () => editors.add({ tab: 'note' }) },
    { label: 'File', hint: 'Image, PDF, doc', icon: Upload, color: '#0f9488', run: () => editors.add({ tab: 'file' }) },
    { label: 'Task', hint: 'Something to do', icon: ListChecks, color: '#23885a', run: () => editors.task() },
    { label: 'Habit', hint: 'Something to repeat', icon: Repeat, color: '#e5322d', run: () => editors.habit() },
    { label: 'Goal', hint: 'Something to reach', icon: Target, color: '#2f6fd6', run: () => editors.goal() },
    { label: 'Buy', hint: 'Product, service, trip', icon: ShoppingCart, color: '#0e7490', run: () => editors.buy() },
    { label: 'Journal', hint: 'Write about today', icon: NotebookPen, color: '#d6249f', run: () => navigate('/journal/new') },
    { label: 'Term', hint: 'Word or idea', icon: BookOpenText, color: '#0f9488', run: () => navigate('/terms?add=1') },
    { label: 'Sleep', hint: 'Night or nap', icon: Moon, color: '#5b4ae6', run: () => navigate('/sleep?add=1') },
    { label: 'Watchlist', hint: 'Movie, series…', icon: Film, color: '#d6249f', run: () => navigate('/watchlist?add=1') },
    { label: 'Expense', hint: 'Amount and purpose', icon: Wallet, color: '#23885a', run: () => navigate('/expenses?add=1') },
    { label: 'Food', hint: 'Meal or snack', icon: Utensils, color: '#c68a06', run: () => navigate('/food?add=1') },
  ];
}

function QuickAddSheet({ open, onClose }) {
  const actions = useQuickActions();
  return (
    <Sheet open={open} onClose={onClose} title="Add something" size="sm" autoFocus={false}>
      <div className="grid grid-cols-2 gap-2 pt-1 pb-2">
        {actions.map((a) => (
          <button
            key={a.label}
            type="button"
            onClick={() => {
              onClose();
              a.run();
            }}
            className="flex items-center gap-3 rounded-2xl border border-line/70 bg-bg p-3 text-left transition hover:border-accent/40 hover:bg-sunken active:scale-[0.98]"
          >
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl" style={{ background: `${a.color}1f`, color: a.color }}>
              <a.icon className="h-5 w-5" />
            </span>
            <span className="min-w-0">
              <span className="block text-[15px] font-bold">{a.label}</span>
              <span className="block truncate text-[12px] text-muted">{a.hint}</span>
            </span>
          </button>
        ))}
      </div>
    </Sheet>
  );
}

export function AppShell() {
  const [searchOpen, setSearchOpen] = useState(false);
  const [addOpen, setAddOpen] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);
  const location = useLocation();
  const nav = useSectionNav(location.pathname);

  function openSearch() {
    setMoreOpen(false);
    setSearchOpen(true);
  }

  // Ctrl/⌘+K or "/" opens search; "n" opens quick add (when not typing).
  useEffect(() => {
    const onKey = (e) => {
      const typing = /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName) || e.target.isContentEditable;
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        openSearch();
      } else if (!typing && !e.ctrlKey && !e.metaKey && !e.altKey && document.body.style.overflow !== 'hidden') {
        if (e.key === '/') (e.preventDefault(), setSearchOpen(true));
        if (e.key === 'n') (e.preventDefault(), setAddOpen(true));
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  // New page → start at the top.
  useEffect(() => {
    setMoreOpen(false);
    window.scrollTo(0, 0);
  }, [location.pathname]);

  const moreActive = !primaryTabs.some((item) => item.to === location.pathname);

  return (
    <div className="min-h-dvh md:flex" inert={moreOpen}>
      <Sidebar nav={nav} onSearch={openSearch} onAdd={() => setAddOpen(true)} />

      {/* ── page ── */}
      <main className="pt-safe min-w-0 flex-1 overflow-x-clip pb-28 md:pb-12">
        <div key={location.pathname} className="mx-auto w-full max-w-5xl animate-fade px-4 pt-4 sm:px-6 md:pt-8 lg:px-10">
          <Outlet context={{ openSearch }} />
        </div>
      </main>

      {/* ── phone tab bar ── */}
      <nav className="pb-safe fixed inset-x-0 bottom-0 z-40 border-t border-line/70 bg-card/90 backdrop-blur-xl md:hidden" aria-label="Main">
        <div className="mx-auto grid h-16 max-w-md grid-cols-5 items-center px-2">
          <TabLink {...today} end />
          <TabLink {...library} />
          <div className="grid place-items-center">
            <button
              type="button"
              onClick={() => setAddOpen(true)}
              aria-label="Add"
              className="-mt-7 grid h-14 w-14 place-items-center rounded-2xl bg-accent text-on-accent shadow-lg shadow-accent/30 transition active:scale-95"
            >
              <Plus className="h-7 w-7" strokeWidth={2.5} />
            </button>
          </div>
          <TabLink {...tasks} />
          <button
            type="button"
            aria-haspopup="dialog"
            aria-expanded={moreOpen}
            onClick={() => setMoreOpen(true)}
            className={cn('flex min-h-12 flex-col items-center justify-center gap-0.5 text-[11px] font-semibold', moreActive ? 'text-accent' : 'text-muted')}
          >
            <Menu className="h-[22px] w-[22px]" /> More
          </button>
        </div>
      </nav>

      <SearchPalette open={searchOpen} onClose={() => setSearchOpen(false)} />
      <QuickAddSheet open={addOpen} onClose={() => setAddOpen(false)} />
      {moreOpen && <MoreSheet nav={nav} onClose={() => setMoreOpen(false)} onSearch={openSearch} />}
    </div>
  );
}

function TabLink({ to, end, icon: Icon, label }) {
  return (
    <NavLink to={to} end={end} className={({ isActive }) => cn('flex min-h-12 flex-col items-center justify-center gap-0.5 text-[11px] font-semibold transition', isActive ? 'text-accent' : 'text-muted')}>
      {({ isActive }) => (
        <>
          <Icon className="h-[22px] w-[22px]" strokeWidth={isActive ? 2.4 : 2} /> {label}
        </>
      )}
    </NavLink>
  );
}
