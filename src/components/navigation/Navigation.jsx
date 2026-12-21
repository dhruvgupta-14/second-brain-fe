import { ChevronDown, Clock3, LogOut, PanelLeftClose, PanelLeftOpen, Plus, Search, Star, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '@/auth/AuthProvider';
import { cn } from '@/lib/cn';
import { Sheet } from '../ui/Sheet';
import { groups, passwords, searchSections, sections, settings, today } from './sections';

function SectionLink({ item, close, className, children }) {
  return (
    <NavLink
      to={item.to}
      end={item === today}
      reloadDocument={item.reloadDocument}
      onClick={close}
      title={item.label}
      aria-label={item.label}
      className={({ isActive }) => cn(
        'flex min-w-0 items-center gap-2.5 rounded-xl font-semibold transition-colors',
        isActive ? 'bg-accent-soft text-accent-ink' : 'hover:bg-sunken hover:text-ink',
        className,
      )}
    >
      {children ?? <><item.icon size={18} aria-hidden />{item.label}</>}
    </NavLink>
  );
}

function FavouriteButton({ nav, item, mobile }) {
  const starred = nav.favourites.includes(item);
  const label = starred ? `Remove ${item.label} from favourites` : `Add ${item.label} to favourites`;
  return (
    <button type="button" aria-label={label} title={label} aria-pressed={starred}
      onClick={() => nav.toggleFavourite(item)}
      className={cn(
        'absolute right-0 grid place-items-center rounded-xl transition hover:bg-accent-soft hover:text-accent-ink',
        mobile ? 'top-0 size-11' : 'top-0 size-9',
        starred ? 'text-accent-ink' : 'text-muted/70',
        !mobile && !starred && '[@media(hover:hover)]:opacity-0 group-hover:opacity-100 group-focus-within:opacity-100',
      )}>
      <Star size={mobile ? 17 : 15} fill={starred ? 'currentColor' : 'none'} aria-hidden />
    </button>
  );
}

function Shortcuts({ title, icon: Icon, items, close }) {
  if (!items.length) return null;
  return (
    <section className="py-1" aria-label={title}>
      <h3 className="mb-2 flex items-center gap-1.5 font-sans text-xs font-bold tracking-normal text-muted">
        <Icon size={14} aria-hidden /> {title}
      </h3>
      <div className="flex flex-wrap gap-1.5">
        {items.map((item) => (
          <SectionLink key={item.to} item={item} close={close}
            className={cn('gap-1.5 border border-line px-2.5', close ? 'min-h-11 text-sm' : 'min-h-8 text-xs')}>
            <item.icon size={15} aria-hidden />{item.label}
          </SectionLink>
        ))}
      </div>
    </section>
  );
}

function Group({ group, nav, close }) {
  const { name, color, items } = group;
  const collapsed = nav.collapsed.includes(name);
  const active = items.includes(nav.current);
  const mobile = Boolean(close);
  return (
    <section aria-label={name}>
      <button type="button" aria-expanded={!collapsed} data-current-group={collapsed && active ? '' : undefined} onClick={() => nav.toggleGroup(name)}
        className={cn('flex w-full items-center gap-2 rounded-lg text-left text-xs font-bold hover:text-ink',
          mobile ? 'min-h-11' : 'min-h-8 px-2', active && collapsed ? 'text-accent-ink' : 'text-muted')}>
        {name}
        {collapsed && active && <span className="size-1.5 rounded-full bg-accent" aria-label="Current section" />}
        <ChevronDown size={15} className={cn('ml-auto transition-transform', collapsed && '-rotate-90')} aria-hidden />
      </button>
      {!collapsed && (
        <div className={mobile ? cn('grid gap-2', items.length === 3 ? 'grid-cols-3' : 'grid-cols-2') : 'space-y-0.5'}>
          {items.map((item) => (
            <div className="group relative" key={item.to}>
              <SectionLink item={item} close={close} className={mobile
                ? 'min-h-[76px] flex-col items-start justify-between gap-2 border border-line px-2 py-2.5 text-[13px] min-[370px]:px-3 min-[370px]:text-sm'
                : 'min-h-9 px-2.5 pr-9 text-sm'}>
                <item.icon size={mobile ? 21 : 18} className={color} aria-hidden />
                {item.label}
              </SectionLink>
              <FavouriteButton item={item} nav={nav} mobile={mobile} />
            </div>
          ))}
        </div>
      )}
    </section>
  );
}

function Directory({ nav, close }) {
  return (
    <>
      <Shortcuts title="Favourites" icon={Star} items={nav.favourites} close={close} />
      <Shortcuts title="Recent" icon={Clock3} items={nav.recent} close={close} />
      {groups.map((group) => <Group key={group.name} group={group} nav={nav} close={close} />)}
    </>
  );
}

const action = 'flex min-h-10 items-center justify-center gap-2 rounded-xl text-sm font-semibold transition-colors hover:bg-sunken';

export function Sidebar({ nav, onSearch, onAdd }) {
  const { logout } = useAuth();
  const list = useRef(null);
  const [tablet, setTablet] = useState(() => matchMedia('(max-width: 63.999rem)').matches);
  useEffect(() => {
    const media = matchMedia('(max-width: 63.999rem)');
    const update = () => setTablet(media.matches);
    media.addEventListener('change', update);
    return () => media.removeEventListener('change', update);
  }, []);
  const compact = nav.rail === 'auto' ? tablet : nav.rail === 'compact';
  useEffect(() => {
    // A deep link can land below the visible part of a short sidebar.
    const active = list.current.querySelector('[aria-current="page"], [data-current-group]');
    active?.scrollIntoView({ block: 'nearest' });
  }, [nav.current, compact]);
  const toggleLabel = compact ? 'Expand sidebar' : 'Collapse sidebar';
  const toggle = (
    <button type="button" aria-label={toggleLabel} title={toggleLabel} aria-expanded={!compact}
      onClick={() => nav.setRail(compact ? 'wide' : 'compact')} className={cn(action, 'size-10 text-muted')}>
      {compact ? <PanelLeftOpen size={19} /> : <PanelLeftClose size={19} />}
    </button>
  );

  return (
    <aside className={cn('sticky top-0 hidden h-dvh shrink-0 flex-col overflow-y-auto border-r border-line/80 md:flex', compact ? 'w-16' : 'w-64')}>
      <div className={cn('flex flex-col gap-3 pt-4 pb-3', compact ? 'items-center px-2' : 'px-4')}>
        <div className="flex w-full items-center justify-between">
          {!compact && <div className="flex items-center gap-2">
            <img src="/icon.svg" alt="" className="size-8" />
            <span className="font-display text-xl font-semibold">Second Brain</span>
          </div>}
          {toggle}
        </div>
        <div className={cn('flex gap-2', compact && 'flex-col')}>
          <button type="button" onClick={onSearch} aria-label="Search" title="Search (Ctrl K)"
            className={cn(action, 'border border-line bg-card text-muted', compact ? 'size-10' : 'flex-1 px-2.5')}>
            <Search size={17} />
            {!compact && <>Search<kbd className="ml-auto rounded bg-sunken px-1.5 py-0.5 font-sans text-[10px]">Ctrl K</kbd></>}
          </button>
          <button type="button" onClick={onAdd} aria-label="Add" title="Add (N)"
            className={cn(action, 'gap-1 bg-accent text-on-accent shadow-sm hover:bg-accent hover:brightness-110', compact ? 'size-10' : 'px-3')}>
            <Plus size={18} />{!compact && 'Add'}
          </button>
        </div>
      </div>
      <nav ref={list} aria-label="Sections" className={cn('min-h-0 flex-1 overflow-y-auto overscroll-contain py-2 [@media(max-height:32rem)]:flex-none', compact ? 'space-y-1 px-2' : 'space-y-1.5 px-4')}>
        {compact ? (
          [today, ...sections].map((item) => (
            <SectionLink key={item.to} item={item} className="h-10 justify-center"><item.icon size={19} /></SectionLink>
          ))
        ) : <>
          <SectionLink item={today} className="h-10 px-2.5 text-sm" />
          <Directory nav={nav} />
        </>}
      </nav>
      <div className={cn('border-t border-line py-2', compact ? 'px-2' : 'px-4')}>
        <SectionLink item={passwords} className={cn('min-h-10 text-sm', compact ? 'justify-center' : 'px-2.5')}>
          <passwords.icon size={18} />{!compact && passwords.label}
        </SectionLink>
        <div className={cn('flex', compact && 'flex-col')}>
          <SectionLink item={settings} className={cn('min-h-10 flex-1 text-sm', compact ? 'justify-center' : 'px-2.5')}>
            <settings.icon size={18} />{!compact && settings.label}
          </SectionLink>
          <button type="button" onClick={logout} aria-label="Lock" title="Lock" className={cn(action, 'px-2.5 text-muted hover:text-bad')}>
            <LogOut size={17} />{!compact && 'Lock'}
          </button>
        </div>
      </div>
    </aside>
  );
}

export function MoreSheet({ nav, onClose, onSearch }) {
  const { logout } = useAuth();
  const [query, setQuery] = useState('');
  const input = useRef(null);
  const directory = useRef(null);
  const results = query.trim() ? searchSections(query) : null;
  useEffect(() => {
    const desktop = matchMedia('(min-width: 48rem)');
    const closeOnResize = () => { if (desktop.matches) onClose(); };
    desktop.addEventListener('change', closeOnResize);
    return () => desktop.removeEventListener('change', closeOnResize);
  }, [onClose]);
  return (
    <Sheet open onClose={onClose} title="More" size="sm" autoFocus={false} className="h-[88dvh]"
      footer={<div className="flex w-full gap-2 pb-3">
        <button type="button" onClick={onSearch} className={cn(action, 'min-h-11 flex-1 bg-sunken')}>
          <Search size={17} /> Search entries
        </button>
        <button type="button" onClick={logout} className={cn(action, 'min-h-11 px-3 text-bad')}><LogOut size={17} /> Lock</button>
      </div>}>
      <div className="sticky top-0 z-10 bg-card pt-1 pb-2">
        <div className="flex min-h-12 items-center gap-2 rounded-2xl border border-line bg-bg pl-3 focus-within:border-accent">
          <Search className="shrink-0 text-muted" size={18} />
          <input type="text" inputMode="search" enterKeyHint="go" autoComplete="off" ref={input}
            aria-label="Find a section" placeholder="Find a section" value={query} onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && results?.length && !e.nativeEvent.isComposing)
                directory.current?.querySelector('a')?.click();
            }}
            className="min-w-0 flex-1 bg-transparent py-2 text-base outline-none placeholder:text-muted" />
          {query && <button type="button" aria-label="Clear search" onClick={() => { setQuery(''); input.current.focus(); }}
            className="grid size-11 place-items-center text-muted"><X size={18} /></button>}
        </div>
      </div>
      <nav ref={directory} aria-label="More sections" className="space-y-1.5">
        {results ? <>
          <p role="status" className="py-2 text-sm text-muted">{results.length ? `${results.length} section${results.length === 1 ? '' : 's'}` : 'No matching sections. Try a different name.'}</p>
          {results.map((item) => (
            <div className="relative" key={item.to}>
              <SectionLink item={item} close={onClose} className="min-h-12 px-3 pr-12" />
              {sections.includes(item) && <FavouriteButton item={item} nav={nav} mobile />}
            </div>
          ))}
        </> : <>
          <Directory nav={nav} close={onClose} />
          <div className="mt-4 grid grid-cols-2 gap-2 border-t border-line pt-3">
            {[passwords, settings].map((item) => (
              <SectionLink key={item.to} item={item} close={onClose} className="min-h-12 justify-center gap-1.5 text-sm" />
            ))}
          </div>
        </>}
      </nav>
    </Sheet>
  );
}
