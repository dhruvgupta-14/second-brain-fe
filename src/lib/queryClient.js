import { MutationCache, QueryCache, QueryClient } from '@tanstack/react-query';
import { ApiError } from '@/api/client';

/** Any 401 from a private endpoint means the session ended: fall back to the login screen. */
function handleAuthLoss(error) {
  if (error instanceof ApiError && error.status === 401 && error.code === 'UNAUTHENTICATED') {
    queryClient.removeQueries({ predicate: (q) => q.queryKey[0] !== 'auth' });
    queryClient.setQueryData(['auth', 'me'], null);
  }
}

export const queryClient = new QueryClient({
  queryCache: new QueryCache({ onError: handleAuthLoss }),
  mutationCache: new MutationCache({ onError: handleAuthLoss }),
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      refetchOnWindowFocus: true, // coming back to the app shows fresh data
      retry: (failures, error) => !(error instanceof ApiError && error.status < 500 && error.status !== 0) && failures < 2,
    },
  },
});
