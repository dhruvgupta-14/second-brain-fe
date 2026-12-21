import { addDays, parseDay, toDay } from './dates.js';

export function weekDays(day) {
  const offset = (parseDay(day).getDay() + 6) % 7;
  // The first and last supported years can have a partial week at the boundary.
  return Array.from({ length: 7 }, (_, i) => addDays(day, i - offset))
    .filter((date) => date.length === 10);
}

// Dates in URLs and native date fields are local calendar values, not UTC instants.
export function validPeriod(value, unit, max) {
  if (typeof value !== 'string' || (max && value > max)) return false;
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
    if (direction > 0 && week.at(-1) >= end) return null;
    if (direction < 0 && week[0] <= min) return null;
  }
  const date = parseDay(month ? value + '-01' : value);
  if (month) date.setMonth(date.getMonth() + direction);
  else date.setDate(date.getDate() + direction * (unit === 'week' ? 7 : 1));
  if (date.getFullYear() < 1000) return value > min ? min : null;
  if (date.getFullYear() > 9999) return value < end ? end : null;
  const next = toDay(date).slice(0, value.length);
  if (next > end) return value < end ? end : null;
  return next;
}
