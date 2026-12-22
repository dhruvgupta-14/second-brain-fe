// A goal or area deletion also detaches the linked rows. Other edits have narrower effects.
const linked = ['/tasks', '/habits', '/items', '/buylist', '/goals', '/areas', '/dashboard', '/today'];
const dependencies = {
  '/income': ['/finance'],
  '/screen': ['/health-overview'],
  '/medicines': ['/health-overview', '/reminders'],
  '/mood': ['/health-overview'],
  '/workout-plans': [],
  '/workouts': ['/health-overview', '/workout-stats'],
  '/weight': ['/health-overview'],
  '/targets': ['/health-overview'],
  '/water': ['/health-overview'],
  '/decisions': [],
  '/countdowns': [],
  '/reminders': [],
  '/focus': [],
  '/routines': ['/tasks', '/today', '/dashboard'],
  '/areas': linked,
  '/goals': linked,
  '/tasks': ['/areas', '/goals', '/today', '/dashboard'],
  '/habits': ['/areas', '/goals', '/today', '/dashboard'],
  '/items': ['/areas', '/goals', '/today', '/dashboard'],
  '/journal': ['/today', '/dashboard'],
  '/food': ['/today/summary'],
  '/sleep': ['/today/summary', '/health-overview'],
  '/expenses': ['/today/summary', '/finance'],
  '/budgets': ['/expenses'],
  '/watchlist': [],
  '/terms': ['/flashcards'],
  '/flashcards': ['/terms'],
  '/buylist': [],
};

export function affectedQueries(resource) {
  const paths = dependencies[resource];
  return {
    queryKey: ['data'],
    predicate: ({ queryKey: [, path] }) => {
      if (resource === '/auth') return false;
      // Full reset and unrecognised future writes keep the safe invalidation fallback.
      if (!paths) return true;
      if (path === '/reports') return true;
      if (path === '/calendar') return resource !== '/budgets';
      if (path === '/search') return resource !== '/budgets';
      if (path === '/today/summary') return paths.includes(path);
      const root = '/' + path.split('/')[1];
      return root === resource || paths.includes(root);
    },
  };
}
