export function secondsLeft(timer, now = Date.now()) {
  if (!timer) return 0;
  return Math.max(0, Math.ceil((timer.until ? timer.until - now : timer.remaining) / 1000));
}

export function toggleTimer(timer, now = Date.now()) {
  return timer.until
    ? { ...timer, remaining: Math.max(0, timer.until - now), until: null }
    : { ...timer, until: now + timer.remaining };
}

export const clockText = (s) => String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0');
