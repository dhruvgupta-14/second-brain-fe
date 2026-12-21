import { useQueryClient } from '@tanstack/react-query';
import { useEffect } from 'react';
import { api } from '@/api/client';
import { affectedQueries } from '@/api/affectedQueries';
import { nextMidnight } from '@/lib/dates';

export function useRoutineSync() {
  const client = useQueryClient();
  useEffect(() => {
    let timer;
    async function sync() {
      clearTimeout(timer);
      if (document.hidden) return;
      timer = setTimeout(sync, nextMidnight() - Date.now() + 100);
      try {
        const result = await api('/routines/sync', { method: 'POST' });
        if (result.created) client.invalidateQueries(affectedQueries('/routines'));
      } catch { /* The API also catches up on startup and every minute. */ }
    }
    timer = setTimeout(sync, 0);
    document.addEventListener('visibilitychange', sync);
    return () => {
      clearTimeout(timer);
      document.removeEventListener('visibilitychange', sync);
    };
  }, [client]);
}
