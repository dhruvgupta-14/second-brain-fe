import { Menu, Plus } from 'lucide-react';
import { useEffect, useState } from 'react';
import { NavLink, Outlet, useLocation } from 'react-router-dom';
import { cn } from '@/lib/cn';
import { QuickAddSheet } from './QuickAddSheet';
import { MoreSheet, Sidebar } from './navigation/Navigation';
import { library, primaryTabs, tasks, today } from './navigation/sections';
import { useSectionNav } from './navigation/useSectionNav';
import { useRoutineSync } from './useRoutineSync';
import { FocusClock } from './FocusClock';
import { ReminderBell } from './ReminderBell';
import { SearchPalette } from './SearchPalette';

export function AppShell() {
  useRoutineSync();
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
        setAddOpen(false);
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
    <div className="min-h-dvh md:flex" inert={moreOpen || addOpen}>
      <Sidebar nav={nav} onSearch={openSearch} onAdd={() => setAddOpen(true)} />
      <FocusClock />
      <ReminderBell />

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
      {addOpen && <QuickAddSheet onClose={() => setAddOpen(false)} />}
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
