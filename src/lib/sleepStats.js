const mean = (values) => values.reduce((sum, n) => sum + n, 0) / values.length;
const minutes = (iso) => {
  const date = new Date(iso);
  return date.getHours() * 60 + date.getMinutes();
};
const longest = (rows) => rows.reduce((best, row) =>
  !best || row.durationMinutes > best.durationMinutes ? row : best, null);

export function sleepStats(rows, dates) {
  const nights = [];
  const naps = [];
  const totals = [];
  for (const date of dates) {
    const sessions = rows.filter((s) => s.sleepDate === date);
    if (!sessions.length) continue;
    totals.push(sessions.reduce((n, s) => n + s.durationMinutes, 0));
    const main = longest(sessions.filter((s) => s.kind === 'main'))
      || longest(sessions.filter((s) => s.kind !== 'nap'));
    if (main) nights.push({ date, bedtime: minutes(main.startAt) });
    naps.push(...sessions.filter((s) => s !== main && s.kind !== 'main'));
  }
  // Average times on a 24-hour circle so midnight sits between 23:30 and 00:30.
  const unit = Math.PI / 720;
  const angles = nights.map((n) => n.bedtime * unit);
  const x = angles.length && mean(angles.map(Math.cos));
  const y = angles.length && mean(angles.map(Math.sin));
  const center = Math.hypot(x, y) > 1e-6 ? Math.round(Math.atan2(y, x) / unit + 1440) % 1440 : null;
  const variation = center === null || nights.length < 2 ? null :
    Math.round(mean(nights.map((n) => Math.abs((n.bedtime - center + 2160) % 1440 - 720))));
  return {
    days: totals.length, average: totals.length ? Math.round(mean(totals)) : null,
    nights, center, variation, naps, napMinutes: naps.reduce((n, s) => n + s.durationMinutes, 0),
  };
}
