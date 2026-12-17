import { addDays, toDay } from './dates';

const pad = (n) => String(n).padStart(2, '0');

export const clockTime = (date) => `${pad(date.getHours())}:${pad(date.getMinutes())}`;

export function duration(minutes) {
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  if (!hours) return `${rest}m`;
  return rest ? `${hours}h ${rest}m` : `${hours}h`;
}

// Send each instant with its own offset. The server credits the local wake date.
function withOffset(date) {
  const offset = -date.getTimezoneOffset();
  const hours = Math.floor(Math.abs(offset) / 60);
  return `${toDay(date)}T${clockTime(date)}:00${offset < 0 ? '-' : '+'}${pad(hours)}:${pad(Math.abs(offset) % 60)}`;
}

export function sleepInterval(day, from, to) {
  if (!day || !from || !to) return {};
  if (from === to) return { error: 'Choose different start and end times.' };
  const startDay = from > to ? addDays(day, -1) : day;
  const start = new Date(`${startDay}T${from}`);
  const end = new Date(`${day}T${to}`);
  if (clockTime(start) !== from || clockTime(end) !== to) {
    return { error: 'These times don’t exist on this date in your time zone.' };
  }
  const minutes = (end - start) / 60_000;
  if (minutes <= 0 || minutes > 1440) return { error: 'Choose a sleep period of up to 24 hours.' };
  return { startAt: withOffset(start), endAt: withOffset(end), startDay, minutes };
}
