import { addDays, parseDay, toDay } from './dates.js';

export function weekDays(day) {
  const monday = addDays(day, -((parseDay(day).getDay() + 6) % 7));
  return Array.from({ length: 7 }, (_, i) => addDays(monday, i));
}

// Dates in URLs and native date fields are local calendar values, not UTC instants.
export function validPeriod(value, unit, max) {
  if (!value || (max && value > max)) return false;
  if (unit === 'month') return /^[1-9]\d{3}-(0[1-9]|1[0-2])$/.test(value);
  return /^[1-9]\d{3}-\d{2}-\d{2}$/.test(value) && toDay(parseDay(value)) === value;
}

// null disables a direction. A partially available week stops at its allowed date.
export function stepPeriod(value, unit, direction, max) {
  const month = unit === 'month';
  const min = month ? '1000-01' : '1000-01-01';
  const end = max ?? (month ? '9999-12' : '9999-12-31');
  if (unit === 'week') {
    const week = weekDays(value);
    if (direction > 0 && week[6] >= end) return null;
    if (direction < 0 && week[0] <= min) return null;
  }
  const date = parseDay(month ? value + '-01' : value);
  if (month) date.setMonth(date.getMonth() + direction);
  else date.setDate(date.getDate() + direction * (unit === 'week' ? 7 : 1));
  if (date.getFullYear() < 1000 || date.getFullYear() > 9999) return null;
  const next = toDay(date).slice(0, value.length);
  if (next > end) return value < end ? end : null;
  return next;
}
