import { mondayOf, parseDay } from './dates.js';

export function activity(row) {
  return row.tasks + row.goals + row.terms + row.saved + row.journal + row.habits + row.watched;
}

export function correlation(days) {
  const pairs = days.filter((d) => d.sleep > 0);
  if (pairs.length < 7) return null;
  const mean = (key) => pairs.reduce((n, d) => n + d[key], 0) / pairs.length;
  const sleep = mean('sleep'), tasks = mean('tasks');
  let xy = 0, xx = 0, yy = 0;
  for (const d of pairs) {
    const x = d.sleep - sleep, y = d.tasks - tasks;
    xy += x * y;
    xx += x * x;
    yy += y * y;
  }
  return xx && yy ? Math.max(-1, Math.min(1, xy / Math.sqrt(xx * yy))) : null;
}

export function trends(days, unit) {
  const weekdays = new Map();
  const groups = new Map();
  for (const day of days) {
    const weekday = parseDay(day.date).toLocaleDateString(undefined, { weekday:'long' });
    const row = weekdays.get(weekday) || { label:weekday, tasks:0, count:0 };
    row.tasks += day.tasks;
    row.count++;
    weekdays.set(weekday, row);
    const key = unit === 'year' ? day.date.slice(0,7) : unit === 'month' ? mondayOf(day.date) : day.date;
    const group = groups.get(key) || { date:day.date, expenses:0, met:0, target:0 };
    for (const field of ['expenses','met','target']) group[field] += day[field];
    groups.set(key, group);
  }
  const ranked = [...weekdays.values()].map((d) => ({ label:d.label, value:d.tasks / d.count })).sort((a,b) => b.value - a.value);
  return { ranked, groups:[...groups.values()], coefficient:correlation(days) };
}
