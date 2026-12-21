import { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { toast } from 'sonner';
import { api } from '@/api/client';
import { useAction } from '@/api/hooks';
import { usePref } from '@/lib/prefs';
import { clockText, secondsLeft } from '@/lib/timer';

export function useTimer() {
  const [raw, write] = usePref('sb:focus', '');
  let timer = null;
  try { timer = JSON.parse(raw); } catch { /* No saved timer */ }
  const [now, tick] = useState(Date.now);
  useEffect(() => {
    tick(Date.now());
    if (!timer?.until) return;
    const id = setInterval(() => tick(Date.now()), 500);
    return () => clearInterval(id);
  }, [timer?.until]);
  return { timer, seconds: secondsLeft(timer, now), setTimer: (value) => write(value ? JSON.stringify(value) : '') };
}

// Runs outside the page so switching sections doesn't interrupt a session.
export function FocusClock() {
  const { timer, setTimer, seconds } = useTimer();
  const { pathname } = useLocation();
  const pending = useRef(null);
  const save = useAction('/focus', (body) => api('/focus', { method: 'POST', body }));
  useEffect(() => {
    if (!timer?.until || secondsLeft(timer) || pending.current === timer.token) return;
    if (timer.rest) {
      setTimer(null);
      toast.success('Break finished');
      return;
    }
    pending.current = timer.token;
    const { token, until, minutes, taskId, goalId } = timer;
    save.mutate({ token, minutes, taskId, goalId, finishedAt: new Date(until).toISOString() }, {
      onSuccess: () => {
        if (localStorage.getItem('sb:focus') === JSON.stringify(timer)) setTimer(null);
        toast.success('Focus session saved', { action: { label: 'Take a break', onClick: () => {
          if (!localStorage.getItem('sb:focus')) setTimer({ token: crypto.randomUUID(), rest: true, minutes: timer.breakMinutes, until: Date.now() + timer.breakMinutes * 60000 });
        } } });
      },
      onError: () => {
        toast.error('Could not save focus session. Retrying in 30 seconds.');
        setTimeout(() => { pending.current = null; }, 30000);
      },
    });
  }, [timer, seconds, save, setTimer]);
  if (!timer || pathname === '/focus') return null;
  return <Link to="/focus" className="fixed right-4 bottom-24 z-30 rounded-full bg-accent px-4 py-2 text-sm font-bold text-on-accent shadow-lg md:bottom-5">
    {timer.rest ? 'Break' : 'Focus'} · {clockText(seconds)}
  </Link>;
}
