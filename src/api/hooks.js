import { useInfiniteQuery, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from './client';

/** Every data query lives under ['data', …] so one call refreshes everything after a change. */
export function useGet(path, query, options = {}) {
  return useQuery({
    queryKey: ['data', path, query ?? {}],
    queryFn: () => api(path, { query }),
    enabled: options.enabled ?? true,
    placeholderData: options.keepPrevious ? (prev) => prev : undefined,
  });
}

/**
 * A write. `path` may depend on the variables; `body` picks what to send (default: the variables).
 * On success every data query is refreshed: it's one person's data, so this is cheap and
 * guarantees counts, streaks and progress never go stale.
 */
export function useMutate(method, path, body) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (vars) =>
      api(typeof path === 'function' ? path(vars) : path, {
        method,
        body: method === 'DELETE' ? undefined : body ? body(vars) : vars,
      }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['data'] }),
  });
}

/** Run any async function as a mutation that refreshes data afterwards. */
export function useAction(fn) {
  const qc = useQueryClient();
  return useMutation({ mutationFn: fn, onSuccess: () => qc.invalidateQueries({ queryKey: ['data'] }) });
}

/** Library list with "load more" pages. */
export function useItems(filters) {
  return useInfiniteQuery({
    queryKey: ['data', '/items', filters],
    queryFn: ({ pageParam }) => api('/items', { query: { ...filters, page: pageParam, limit: 24 } }),
    initialPageParam: 1,
    getNextPageParam: (last) => (last.hasMore ? last.page + 1 : undefined),
    placeholderData: (prev) => prev,
  });
}
