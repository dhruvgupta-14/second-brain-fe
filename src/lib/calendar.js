import { addDays, mondayOf, parseDay, toDay } from './dates.js';
import { weekDays } from './periods.js';

export const categories = {
  task: ['Tasks', '#6555d9'], goal: ['Goals', '#3374c6'], habit: ['Habits', '#218663'],
  food: ['Food', '#bc790c'], sleep: ['Sleep', '#8874cc'], expense: ['Expenses', '#b25334'], watch: ['Watched', '#007d95'],
  saved: ['Library', '#017981'],
  term: ['Terms', '#9b691d'], buy: ['Purchases', '#a94161'],
  focus: ['Focus', '#7760cd'],
  reminder: ['Reminders', '#bb572c'],
  countdown: ['Countdowns', '#bf633f'],
  decision: ['Decisions', '#146b7e'],
  water: ['Water', '#168cc0'],
  weight: ['Weight', '#218169'],
  workouts: ['Workouts', '#c25743'],
  mood: ['Mood', '#b64a79'],
  medicines: ['Medicines', '#148a79'],
  screen: ['Screen time', '#3366ab'],
  'income': ['Income', '#167a76'],
  'subscriptions': ['Renewals', '#167a76'],
  'savings': ['Savings', '#167a76'],
  'learning': ['Study', '#167a76'],
  'people': ['People', '#167a76'],
  'travel': ['Travel', '#167a76'],
  journal: ['Journal', '#b64f92'],
};

export function calendarDays(date, view) {
  if (view === 'day') return [date];
  if (view === 'week') return weekDays(date);
  const first = mondayOf(date.slice(0, 7) + '-01');
  const last = parseDay(date);
  last.setMonth(last.getMonth() + 1, 0);
  const end = addDays(mondayOf(toDay(last)), 6);
  return Array.from({ length: 42 }, (_, i) => addDays(first, i)).filter((d) => d <= end);
}

export const zone = () => Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC';
