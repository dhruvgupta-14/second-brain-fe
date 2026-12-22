import { validPeriod } from './periods.js';

export const actions = [
  { id: 'screen', label: 'Screen time', hint: 'App usage and limits', keywords: 'screen time' },
  { id: 'medicines', label: 'Medicine schedule', hint: 'Doses and schedules', keywords: 'medicines' },
  { id: 'mood', label: 'Mood', hint: 'Energy, stress and activities', keywords: 'mood' },
  { id: 'workouts', label: 'Workout', hint: 'Exercises and sets', keywords: 'workouts' },
  { id: 'weight', label: 'Weight', hint: 'Measurements in kg and cm', keywords: 'weight' },
  { id: 'water', label: 'Water', hint: 'Hydration in ml', keywords: 'water' },
  { id: 'task', label: 'Task', hint: 'Something to do', keywords: 'todo deadline' },
  { id: 'link', label: 'Link', hint: 'Save a URL or reel', keywords: 'instagram youtube article website video library' },
  { id: 'note', label: 'Note', hint: 'A thought or idea', keywords: 'library text' },
  { id: 'file', label: 'File', hint: 'Image, PDF or document', keywords: 'library upload photo' },
  { id: 'habit', label: 'Habit', hint: 'A regular routine', keywords: 'repeat' },
  { id: 'goal', label: 'Goal', hint: 'Something to reach', keywords: 'target' },
  { id: 'buy', label: 'Buy', hint: 'Add to buylist', keywords: 'shopping wishlist product' },
  { id: 'journal', label: 'Journal', hint: 'Write about today', keywords: 'diary reflection' },
  { id: 'term', label: 'Term', hint: 'A word or definition', keywords: 'vocabulary learn' },
  { id: 'sleep', label: 'Sleep', hint: 'Night or nap', keywords: 'rest' },
  { id: 'watchlist', label: 'Watchlist', hint: 'Movie, series or show', keywords: 'standup film watched' },
  { id: 'expense', label: 'Expense', hint: 'Amount and purpose', keywords: 'money spending cost payment budget' },
  { id: 'decision', label: 'Decision', hint: 'Record a choice', keywords: 'alternatives outcome reasoning' },
  { id: 'countdown', label: 'Countdown', hint: 'An important date', keywords: 'event birthday trip exam' },
  { id: 'reminder', label: 'Reminder', hint: 'Schedule an alert', keywords: 'notification snooze' },
  { id: 'income', label: 'Income', hint: 'Salary and earnings', keywords: 'income' },
  { id: 'subscriptions', label: 'Subscription', hint: 'Renewals and plans', keywords: 'subscriptions' },
  { id: 'loans', label: 'Loan', hint: 'Track repayments', keywords: 'lent & borrowed' },
  { id: 'savings', label: 'Savings goal', hint: 'Targets and contributions', keywords: 'savings' },
  { id: 'wealth', label: 'Net worth snapshot', hint: 'Assets and liabilities', keywords: 'net worth' },
  { id: 'bills', label: 'Recurring bill', hint: 'Scheduled expenses', keywords: 'recurring bills' },
  { id: 'books', label: 'Book', hint: 'Reading and highlights', keywords: 'books' },
  { id: 'learning', label: 'Course', hint: 'Courses and study time', keywords: 'learning' },
  { id: 'quotes', label: 'Quote', hint: 'Favourite passages and authors', keywords: 'quotes' },
  { id: 'ideas', label: 'Idea', hint: 'Projects and possibilities', keywords: 'ideas' },
  { id: 'people', label: 'Person', hint: 'Contacts and follow-ups', keywords: 'people' },
  { id: 'travel', label: 'Trip', hint: 'Trips and itineraries', keywords: 'travel' },
  { id: 'food', label: 'Food', hint: 'Meal or snack', keywords: 'breakfast lunch dinner calories' },
];

const suggestions = {
  'travel': ['travel'],
  'people': ['people'],
  'ideas': ['ideas'],
  'quotes': ['quotes'],
  'learning': ['learning'],
  'books': ['books'],
  'bills': ['bills'],
  'wealth': ['wealth'],
  'savings': ['savings'],
  'loans': ['loans'],
  'subscriptions': ['subscriptions'],
  'income': ['income'],
  'screen': ['screen'],
  'medicines': ['medicines'],
  'mood': ['mood'],
  'workouts': ['workouts'],
  'weight': ['weight'],
  'water': ['water'],
  decisions: ['decision'], countdowns: ['countdown'], reminders: ['reminder'], calendar: ['task', 'countdown', 'reminder'],
  library: ['link', 'note', 'file'], tasks: ['task'], goals: ['goal', 'task', 'habit'],
  areas: ['goal', 'task', 'habit'], habits: ['habit'], journal: ['journal'], buylist: ['buy'],
  terms: ['term'], sleep: ['sleep'], watchlist: ['watchlist'], expenses: ['expense'], food: ['food'],
};

export function readFavourites(saved) {
  return [...new Set(saved.split(','))].filter((id) => actions.some((action) => action.id === id));
}

export function actionGroups(pathname, favourites, search) {
  const words = search.trim().toLowerCase().split(/\s+/);
  const matches = actions.filter(({ label, hint, keywords }) =>
    words.every((word) => `${label} ${hint} ${keywords}`.toLowerCase().includes(word)));
  const section = pathname.split('/')[1];
  const suggested = suggestions[section];
  const remaining = new Map(matches.map((action) => [action.id, action]));
  const take = (ids) => ids.map((id) => {
    const action = remaining.get(id);
    remaining.delete(id);
    return action;
  }).filter(Boolean);
  return [
    ['Favourites', take(favourites)],
    ['In this section', take(Array.isArray(suggested) ? suggested : [])],
    ['All actions', [...remaining.values()]],
  ].filter(([, items]) => items.length);
}

// Only carry context from the open section. Never propagate an edit ID or share payload.
function healthDestination(id, pathname, search, today) {
  const date = new URLSearchParams(search).get('date');
  const keep = [('/' + id), '/calendar', '/timeline'].includes(pathname) && validPeriod(date, 'day', today);
  return { to: '/' + id + '?add=1' + (keep ? '&date=' + date : '') };
}

export function quickDestination(id, { pathname, search }, today, detail) {
  if (id === 'travel') return { to: '/travel?add=1' };
  if (id === 'people') return { to: '/people?add=1' };
  if (id === 'ideas') return { to: '/ideas?add=1' };
  if (id === 'quotes') return { to: '/quotes?add=1' };
  if (id === 'learning') return { to: '/learning?add=1' };
  if (id === 'books') return { to: '/books?add=1' };
  if (id === 'bills') return { to: '/bills?add=1' };
  if (id === 'wealth') return { to: '/wealth?add=1' };
  if (id === 'savings') return { to: '/savings?add=1' };
  if (id === 'loans') return { to: '/loans?add=1' };
  if (id === 'subscriptions') return { to: '/subscriptions?add=1' };
  if (id === 'income') return { to: '/income?add=1' };
  if (id === 'screen') return healthDestination(id, pathname, search, today);
  if (id === 'medicines') return healthDestination(id, pathname, search, today);
  if (id === 'mood') return healthDestination(id, pathname, search, today);
  if (id === 'workouts') return healthDestination(id, pathname, search, today);
  if (id === 'weight') return healthDestination(id, pathname, search, today);
  if (id === 'water') return healthDestination(id, pathname, search, today);
  if (['decision', 'countdown', 'reminder'].includes(id)) return { to: '/' + id + 's?add=1' };
  const path = { term: '/terms', expense: '/expenses', sleep: '/sleep', food: '/food', watchlist: '/watchlist' }[id];
  if (id === 'journal') return { to: '/journal/new' };
  if (path) {
    const params = new URLSearchParams({ add: '1' });
    if (pathname === path) {
      const source = new URLSearchParams(search);
      const day = source.get('date');
      const month = source.get('month');
      if (id === 'expense' && validPeriod(month, 'month', today.slice(0, 7))) params.set('month', month);
      if (['food', 'sleep'].includes(id) && validPeriod(day, 'day', id === 'food' ? today : undefined)) params.set('date', day);
      if (id === 'watchlist' && source.get('status') === 'WATCHED') params.set('status', 'WATCHED');
    }
    return { to: `${path}?${params}` };
  }

  const library = ['link', 'note', 'file'].includes(id);
  const data = library ? { tab: id } : {};
  if (id === 'task' && ['/', '/tasks'].includes(pathname)) data.dueDate = today;
  if (id === 'task' && pathname === '/calendar') {
    const selected = new URLSearchParams(search).get('date');
    data.dueDate = validPeriod(selected, 'day') ? selected : today;
  }
  if (detail?.id && !detail.isArchived && id !== 'buy') {
    if (pathname === `/areas/${detail.id}`) data.lifeAreaId = detail.id;
    if (pathname === `/goals/${detail.id}`) {
      data[id === 'goal' ? 'parentGoalId' : 'goalId'] = detail.id;
      if (detail.lifeAreaId) data.lifeAreaId = detail.lifeAreaId;
    }
  }
  return { editor: library ? 'add' : id, data };
}
