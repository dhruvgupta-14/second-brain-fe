import {
  BookOpen,
  BookOpenText,
  Compass,
  Film,
  Library,
  Link2,
  ListChecks,
  LogOut,
  Menu,
  Moon,
  NotebookPen,
  Plus,
  Repeat,
  Search,
  Settings,
  ShoppingCart,
  StickyNote,
  Sun,
  Target,
  Upload,
  Utensils,
  KeyRound,
  Wallet,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '@/auth/AuthProvider';
import { cn } from '@/lib/cn';
import { useEditors } from './editors/EditorsProvider';
import { SearchPalette } from './SearchPalette';
import { Sheet } from './ui/Sheet';

const NAV = [
  { to: '/', label: 'Today', icon: Sun, end: true },
  { to: '/library', label: 'Library', icon: Library },
  { to: '/tasks', label: 'Tasks', icon: ListChecks },
  { to: '/habits', label: 'Habits', icon: Repeat },
  { to: '/goals', label: 'Goals', icon: Target },
  { to: '/journal', label: 'Journal', icon: BookOpen },
  { to: '/buylist', label: 'Buylist', icon: ShoppingCart },
  { to: '/areas', label: 'Life areas', icon: Compass },
  { to: '/terms', label: 'Terms', icon: BookOpenText },
  { to: '/sleep', label: 'Sleep', icon: Moon },
  { to: '/watchlist', label: 'Watchlist', icon: Film },
  { to: '/expenses', label: 'Expenses', icon: Wallet },
  { to: '/food', label: 'Food', icon: Utensils },
  { to: '/vault', label: 'Passwords', icon: KeyRound },
];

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

function MoreSheet({ open, onClose, onSearch }) {
  const { logout } = useAuth();
  const items = [...NAV.slice(3), { to: '/settings', label: 'Settings', icon: Settings }];
  return (
    <Sheet open={open} onClose={onClose} title="More" size="sm" autoFocus={false}>
      <div className="space-y-1 pt-1 pb-2">
        <button type="button" onClick={() => (onClose(), onSearch())} className="flex w-full items-center gap-3 rounded-2xl px-3 py-3 text-left font-semibold hover:bg-sunken">
          <Search className="h-5 w-5 text-muted" /> Search
        </button>
        {items.map((n) => (
          <NavLink
            key={n.to}
            to={n.to}
            reloadDocument={n.to === '/vault'}
            onClick={onClose}
            className={({ isActive }) => cn('flex items-center gap-3 rounded-2xl px-3 py-3 font-semibold hover:bg-sunken', isActive && 'bg-accent-soft text-accent-ink')}
          >
            <n.icon className="h-5 w-5 text-muted" /> {n.label}
          </NavLink>
        ))}
        <button type="button" onClick={logout} className="flex w-full items-center gap-3 rounded-2xl px-3 py-3 text-left font-semibold text-bad hover:bg-bad-soft">
          <LogOut className="h-5 w-5" /> Lock
        </button>
      </div>
    </Sheet>
  );
}

export function AppShell() {
  const [searchOpen, setSearchOpen] = useState(false);
  const [addOpen, setAddOpen] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);
  const { logout } = useAuth();
  const location = useLocation();

  // Ctrl/⌘+K or "/" opens search; "n" opens quick add (when not typing).
  useEffect(() => {
    const onKey = (e) => {
      const typing = /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName) || e.target.isContentEditable;
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen(true);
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
    window.scrollTo(0, 0);
  }, [location.pathname]);

  const moreActive = [...NAV.slice(3).map((n) => n.to), '/settings'].some((p) => location.pathname.startsWith(p));

  return (
    <div className="min-h-dvh md:flex">
      {/* ── desktop sidebar ── */}
      <aside className="sticky top-0 hidden h-dvh w-64 shrink-0 flex-col overflow-y-auto border-r border-line/70 px-4 py-6 md:flex">
        <div className="mb-6 flex items-center gap-2.5 px-2">
          <img src="/icon.svg" alt="" className="h-9 w-9" />
          <span className="font-display text-xl font-semibold">Second Brain</span>
        </div>
        <button
          type="button"
          onClick={() => setSearchOpen(true)}
          className="mb-3 flex items-center gap-2 rounded-xl border border-line bg-card px-3 py-2 text-sm text-muted transition hover:text-ink"
        >
          <Search className="h-4 w-4" /> <span className="flex-1 text-left">Search</span>
          <kbd className="rounded-md bg-sunken px-1.5 text-[11px] font-semibold">Ctrl K</kbd>
        </button>
        <button
          type="button"
          onClick={() => setAddOpen(true)}
          className="mb-5 flex items-center justify-center gap-2 rounded-xl bg-accent px-3 py-2.5 text-sm font-bold text-on-accent shadow-sm transition hover:brightness-110"
        >
          <Plus className="h-4 w-4" strokeWidth={2.5} /> Add
        </button>
        <nav className="flex-1 space-y-0.5">
          {NAV.map((n) => (
            <NavLink
              key={n.to}
              to={n.to}
              reloadDocument={n.to === '/vault'}
              end={n.end}
              className={({ isActive }) =>
                cn(
                  'flex items-center gap-3 rounded-xl px-3 py-2.5 text-[15px] font-semibold transition',
                  isActive ? 'bg-card text-ink shadow-soft' : 'text-muted hover:bg-sunken hover:text-ink',
                )
              }
            >
              {({ isActive }) => (
                <>
                  <n.icon className={cn('h-5 w-5', isActive && 'text-accent')} /> {n.label}
                </>
              )}
            </NavLink>
          ))}
        </nav>
        <div className="space-y-0.5 border-t border-line/70 pt-3">
          <NavLink
            to="/settings"
            className={({ isActive }) =>
              cn('flex items-center gap-3 rounded-xl px-3 py-2.5 text-[15px] font-semibold', isActive ? 'bg-card text-ink shadow-soft' : 'text-muted hover:bg-sunken hover:text-ink')
            }
          >
            <Settings className="h-5 w-5" /> Settings
          </NavLink>
          <button type="button" onClick={logout} className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-[15px] font-semibold text-muted hover:bg-sunken hover:text-ink">
            <LogOut className="h-5 w-5" /> Lock
          </button>
        </div>
      </aside>

      {/* ── page ── */}
      <main className="pt-safe min-w-0 flex-1 overflow-x-clip pb-28 md:pb-12">
        <div key={location.pathname} className="mx-auto w-full max-w-5xl animate-fade px-4 pt-4 sm:px-6 md:pt-8 lg:px-10">
          <Outlet context={{ openSearch: () => setSearchOpen(true) }} />
        </div>
      </main>

      {/* ── phone tab bar ── */}
      <nav className="pb-safe fixed inset-x-0 bottom-0 z-40 border-t border-line/70 bg-card/90 backdrop-blur-xl md:hidden" aria-label="Main">
        <div className="mx-auto grid h-16 max-w-md grid-cols-5 items-center px-2">
          <TabLink to="/" end icon={Sun} label="Today" />
          <TabLink to="/library" icon={Library} label="Library" />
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
          <TabLink to="/tasks" icon={ListChecks} label="Tasks" />
          <button
            type="button"
            onClick={() => setMoreOpen(true)}
            className={cn('flex flex-col items-center gap-0.5 text-[11px] font-semibold', moreActive ? 'text-accent' : 'text-muted')}
          >
            <Menu className="h-[22px] w-[22px]" /> More
          </button>
        </div>
      </nav>

      <SearchPalette open={searchOpen} onClose={() => setSearchOpen(false)} />
      <QuickAddSheet open={addOpen} onClose={() => setAddOpen(false)} />
      <MoreSheet open={moreOpen} onClose={() => setMoreOpen(false)} onSearch={() => setSearchOpen(true)} />
    </div>
  );
}

function TabLink({ to, end, icon: Icon, label }) {
  return (
    <NavLink to={to} end={end} className={({ isActive }) => cn('flex flex-col items-center gap-0.5 text-[11px] font-semibold transition', isActive ? 'text-accent' : 'text-muted')}>
      {({ isActive }) => (
        <>
          <Icon className="h-[22px] w-[22px]" strokeWidth={isActive ? 2.4 : 2} /> {label}
        </>
      )}
    </NavLink>
  );
}
