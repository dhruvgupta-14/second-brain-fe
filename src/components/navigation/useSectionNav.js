import { useEffect } from 'react';
import { usePref } from '@/lib/prefs';
import { groups, readSections, sectionFor } from './sections';

export function useSectionNav(pathname) {
  const [stars, setStars] = usePref('sb:nav:favourites', '');
  const [history, setHistory] = usePref('sb:nav:recent', '');
  const [folded, setFolded] = usePref('sb:nav:collapsed', '');
  const [rail, setRail] = usePref('sb:nav:rail', 'auto');
  const current = sectionFor(pathname);
  const favourites = readSections(stars);
  const collapsed = groups.filter(({ name }) => folded.split(',').includes(name)).map(({ name }) => name);
  const recent = readSections(history).filter((s) => s !== current && !favourites.includes(s)).slice(0, 3);

  useEffect(() => {
    if (!current) return;
    const next = [current, ...readSections(history).filter((s) => s !== current)]
      .slice(0, 4).map(({ to }) => to).join(',');
    if (next !== history) setHistory(next);
  }, [current, history, setHistory]);

  function toggleFavourite(item) {
    const next = favourites.includes(item) ? favourites.filter((s) => s !== item) : [...favourites, item];
    setStars(next.map(({ to }) => to).join(','));
  }

  function toggleGroup(name) {
    setFolded((collapsed.includes(name) ? collapsed.filter((n) => n !== name) : [...collapsed, name]).join(','));
  }

  return { current, favourites, toggleFavourite, recent, collapsed, toggleGroup, rail, setRail };
}
