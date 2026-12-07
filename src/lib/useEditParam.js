import { useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { api } from '@/api/client';

/** Search results link to e.g. /tasks?edit=<id>: load that record and open its editor. */
export function useEditParam(resource, open) {
  const [params, setParams] = useSearchParams();
  const id = params.get('edit');
  useEffect(() => {
    if (!id) return;
    let live = true;
    api(`/${resource}/${id}`)
      .then((record) => live && open(record))
      .catch(() => {});
    setParams(
      (prev) => {
        const next = new URLSearchParams(prev);
        next.delete('edit');
        return next;
      },
      { replace: true },
    );
    return () => {
      live = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);
}
