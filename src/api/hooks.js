import { useInfiniteQuery, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { affectedQueries } from './affectedQueries';
import { api } from './client';

export function useGet(path, query, options = {}) {
  return useQuery({
    queryKey: ['data', path, query ?? {}],
    queryFn: () => api(path, { query }),
    enabled: options.enabled ?? true,
    placeholderData: options.keepPrevious ? (prev) => prev : undefined,
  });
}

/** Name the resource being written so related lists, details and summaries refresh together. */
export function useAction(resource, fn) {
  const qc = useQueryClient();
  return useMutation({ mutationFn: fn, onSuccess: () => qc.invalidateQueries(affectedQueries(resource)) });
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
