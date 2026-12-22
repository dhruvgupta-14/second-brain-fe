import { activity } from './analytics.js';

export function highlights(days) {
  let streak = 0, longest = 0, active = 0, busiest = null;
  const months = new Map();
  for (const r of days) {
    const month = r.date.slice(0, 7);
    months.set(month, (months.get(month) || 0) + r.tasks);
    streak = activity(r) ? streak + 1 : 0;
    if (streak) active++;
    longest = Math.max(longest, streak);
    if (r.tasks > (busiest?.tasks || 0)) busiest = r;
  }
  const best = [...months].sort((a,b) => b[1] - a[1])[0];
  return { longest, active, busiest, topMonth:best?.[1] ? best[0] : null };
}

// Only dates, fixed labels and numeric aggregates are exported. No private entry text.
export function yearCSV({ from, to, days, totals }, previous) {
  const { longest, active, busiest } = highlights(days);
  const rows = [
    ['Year in Review',from,to],
    ['Metric','Selected','Earlier'],
    ...Object.keys(totals).map((k) => [k, totals[k], previous.totals[k]]),
    ['Units','Money in paise','Sleep in minutes','Consistency in percent'],
    ['Active days',active], ['Longest active streak',longest], ['Most tasks in one day',busiest?.tasks ?? 0,busiest?.date],
    [], ['Date','Tasks','Goals','Habit logs','Terms','Watched titles','Journal','Library','Income (paise)','Expenses (paise)','Sleep (minutes)'],
    ...days.map((r) => [r.date,r.tasks,r.goals,r.habits,r.terms,r.watched,r.journal,r.saved,r.income,r.expenses,r.sleep || '']),
  ];
  return rows.map((r) => r.join(',')).join('\r\n');
}
