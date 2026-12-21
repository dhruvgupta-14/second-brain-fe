export const measures = { kg: 'Weight', waist: 'Waist', chest: 'Chest', hips: 'Hips' };

// Input is newest first. Leave missing measurements out of the graph, including the baseline.
export function weightTrend(rows, field, through) {
  const points = rows.filter((r) => r.date <= through && r[field] != null)
    .map((r) => ({ value: r[field], recordedAt: r.date + 'T' + r.time })).reverse();
  const latest = points.at(-1)?.value;
  const change = points.length > 1 ? Number((latest - points[0].value).toFixed(2)) : null;
  return { points, latest, change };
}
