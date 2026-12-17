import { parseDay, toDay } from './dates';

const rupees = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', minimumFractionDigits: 0, maximumFractionDigits: 2 });
export const price = (paise) => rupees.format(paise / 100);

export function toPaise(input) {
  if (!/^\d*\.?\d{0,2}$/.test(input)) return null;
  const [whole, fraction = ''] = input.split('.');
  const amount = Number(whole) * 100 + Number(fraction.padEnd(2, '0'));
  return amount > 0 && amount <= 100_000_000_000 ? amount : null;
}

export function shiftMonth(month, offset) {
  const d = parseDay(`${month}-01`);
  d.setMonth(d.getMonth() + offset);
  return toDay(d).slice(0, 7);
}

export function monthStats(entries, month, today) {
  const first = parseDay(`${month}-01`);
  const length = new Date(first.getFullYear(), first.getMonth() + 1, 0).getDate();
  const current = month === today.slice(0, 7);
  const elapsed = current ? Number(today.slice(-2)) : length;
  const weeks = Array.from({ length: Math.ceil(length / 7) }, (_, index) => ({
    number: index + 1, start: index * 7 + 1, end: Math.min(length, index * 7 + 7),
    days: [], total: 0,
  }));
  const days = new Map();
  const categories = new Map();
  let total = 0;
  let largest = null;
  // The API returns newest dates first, so each week keeps that order.
  for (const entry of entries) {
    const { date, amountPaise, category } = entry;
    const week = weeks[Math.floor((Number(date.slice(-2)) - 1) / 7)];
    if (!days.has(date)) {
      const day = { date, items: [], total: 0 };
      days.set(date, day);
      week.days.push(day);
    }
    const day = days.get(date);
    day.items.push(entry);
    day.total += amountPaise;
    week.total += amountPaise;
    total += amountPaise;
    categories.set(category, (categories.get(category) ?? 0) + amountPaise);
    if (!largest || largest.amountPaise < amountPaise) largest = entry;
  }
  const highestDay = [...days.values()].sort((a, b) => b.total - a.total)[0];
  return {
    weeks, total, largest, highestDay, current,
    categories: [...categories].sort((a, b) => b[1] - a[1]),
    noSpend: elapsed - [...days.keys()].filter((date) => date <= today).length,
    currentWeek: current ? weeks[Math.floor((elapsed - 1) / 7)] : null,
    average: Math.round(total / elapsed),
    projection: Math.round(total * length / elapsed),
    remainingDays: length - elapsed,
  };
}
