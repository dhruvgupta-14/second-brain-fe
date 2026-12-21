import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Bell } from 'lucide-react';
import { useGet, useAction } from '@/api/hooks';
import { api } from '@/api/client';

const empty = [];

export function ReminderBell() {
  const { pathname } = useLocation();
  const { data = empty, refetch } = useGet('/reminders');
  const { mutate } = useAction('/reminders', () => api('/reminders/check', { method: 'POST' }));
  const [now, setNow] = useState(Date.now);
  useEffect(() => {
    let timer;
    function update() {
      clearTimeout(timer);
      if (document.hidden) return;
      const current = Date.now();
      setNow(current);
      const times = data.flatMap((r) => [r.dueAt, r.pendingAt]).filter(Boolean).map(Date.parse);
      const due = data.some((r) => r.dueAt && Date.parse(r.dueAt) <= current);
      if (due) mutate();
      else if (times.some((time) => time > now && time <= current)) refetch();
      const next = Math.min(...times.filter((time) => time > current));
      if (due || Number.isFinite(next)) timer = setTimeout(update, due ? 30000 : Math.min(next - current + 100, 3600000));
    }
    update();
    document.addEventListener('visibilitychange', update);
    return () => {
      clearTimeout(timer);
      document.removeEventListener('visibilitychange', update);
    };
  }, [data, mutate, refetch]);
  const count = data.filter((r) => r.pendingAt && Date.parse(r.pendingAt) <= now).length;
  if (!count || pathname === '/reminders') return null;
  return <Link to="/reminders" aria-label={count + ' reminders due'}
    className="fixed bottom-24 left-4 z-30 flex items-center gap-2 rounded-full bg-ink px-4 py-2 text-sm font-bold text-bg shadow-lg md:bottom-5 md:left-auto md:right-44">
    <Bell size={16} />{count} due
  </Link>;
}
