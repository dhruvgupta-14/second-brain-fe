import { useEffect, useState } from 'react';
import { nextMidnight, toDay } from './dates';

// Rerender the active page without remounting its forms. Mobile browsers suspend timers
// in the background, so recheck the calendar and time zone on return as well.
function clockKey() {
  const now = new Date();
  return [toDay(now), now.getTimezoneOffset(), now.getHours()].join('/');
}

export function useLocalCalendar() {
  const [, setClock] = useState(clockKey);
  useEffect(() => {
    let timer;
    function check() {
      clearTimeout(timer);
      if (document.hidden) return;
      setClock(clockKey());
      const now = new Date();
      timer = setTimeout(check, Math.min(60_000, nextMidnight(now) - now + 50));
    }
    check();
    window.addEventListener('focus', check);
    document.addEventListener('visibilitychange', check);
    return () => {
      clearTimeout(timer);
      window.removeEventListener('focus', check);
      document.removeEventListener('visibilitychange', check);
    };
  }, []);
}
