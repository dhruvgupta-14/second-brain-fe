/** Calendar days are 'YYYY-MM-DD' strings in your own time zone. */
const p = (n) => String(n).padStart(2, '0');

export const toDay = (d) => `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
export const localDay = () => toDay(new Date());
/** Noon avoids daylight-saving edge cases when doing day arithmetic. */
export const parseDay = (day) => {
  const [y = 1970, m = 1, d = 1] = day.split('-').map(Number);
  return new Date(y, m - 1, d, 12);
};
export const addDays = (day, n) => {
  const d = parseDay(day);
  d.setDate(d.getDate() + n);
  return toDay(d);
};
export const diffDays = (from, to) => Math.round((parseDay(to).getTime() - parseDay(from).getTime()) / 86_400_000);
export const startOfLocalDayISO = (day = localDay()) => {
  const d = parseDay(day);
  d.setHours(0, 0, 0, 0);
  return d.toISOString();
};

export const mondayOf = (day) => addDays(day, -((parseDay(day).getDay() + 6) % 7));

export function dayBounds(today = localDay()) {
  return { today, since: startOfLocalDayISO(today), weekSince: startOfLocalDayISO(mondayOf(today)) };
}

export function nextMidnight(now = new Date()) {
  return new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
}

const STYLES = {
  short: { day: 'numeric', month: 'short', year: 'numeric' },
  long: { weekday: 'long', day: 'numeric', month: 'long' },
  weekday: { weekday: 'short' },
  letter: { weekday: 'narrow' },
  month: { month: 'short', day: 'numeric' },
  monthYear: { month: 'long', year: 'numeric' },
};
export const fmtDay = (day, style = 'short') => parseDay(day).toLocaleDateString(undefined, STYLES[style]);

/** "Today", "Tomorrow", "Fri", "3 days ago", "12 Mar" … */
export function relativeDay(day, today = localDay()) {
  const n = diffDays(today, day);
  if (n === 0) return 'Today';
  if (n === 1) return 'Tomorrow';
  if (n === -1) return 'Yesterday';
  if (n > 1 && n < 7) return fmtDay(day, 'weekday');
  if (n < -1 && n > -7) return `${-n} days ago`;
  return parseDay(day).getFullYear() === new Date().getFullYear() ? fmtDay(day, 'month') : fmtDay(day, 'short');
}

/** "just now", "5m", "3h", "2d", or a date, for timestamps. */
export function timeAgo(iso) {
  const s = Math.max(0, (Date.now() - new Date(iso).getTime()) / 1000);
  if (s < 60) return 'just now';
  if (s < 3600) return `${Math.floor(s / 60)}m ago`;
  if (s < 86_400) return `${Math.floor(s / 3600)}h ago`;
  if (s < 7 * 86_400) return `${Math.floor(s / 86_400)}d ago`;
  return relativeDay(toDay(new Date(iso)));
}

export function greeting(now = new Date()) {
  const h = now.getHours();
  if (h < 5) return 'Still up';
  if (h < 12) return 'Good morning';
  if (h < 17) return 'Good afternoon';
  return 'Good evening';
}

/** "today", "in 12 days", "3 days ago" — distance to a calendar day. */
export function daysFrom(day, today = localDay()) {
  const n = diffDays(today, day);
  if (n === 0) return 'today';
  if (n === 1) return 'tomorrow';
  if (n === -1) return 'yesterday';
  return n > 0 ? `in ${n} days` : `${-n} days ago`;
}
