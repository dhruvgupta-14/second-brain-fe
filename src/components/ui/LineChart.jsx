import { useId } from 'react';

/** Minimal SVG line chart for measurable goals: points = [{ value, recordedAt }]. */
export function LineChart({ points, target, unit = '', height = 160, label = 'Progress over time' }) {
  const gradient = useId();
  if (!points?.length) return null;
  const W = 420; // narrow canvas so labels stay readable on phones
  const H = height;
  const pad = { t: 20, r: 12, b: 26, l: 40 };
  const values = points.map((p) => p.value);
  if (target != null) values.push(target);
  let min = Math.min(...values);
  let max = Math.max(...values);
  if (min === max) {
    min -= 1;
    max += 1;
  }
  const span = max - min;
  min -= span * 0.1;
  max += span * 0.1;

  const x = (i) => pad.l + (points.length === 1 ? (W - pad.l - pad.r) / 2 : (i / (points.length - 1)) * (W - pad.l - pad.r));
  const y = (v) => pad.t + (1 - (v - min) / (max - min)) * (H - pad.t - pad.b);
  const line = points.map((p, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)},${y(p.value).toFixed(1)}`).join(' ');
  const area = `${line} L${x(points.length - 1).toFixed(1)},${H - pad.b} L${x(0).toFixed(1)},${H - pad.b} Z`;
  const fmt = (v) => `${Number(v.toFixed(1))}${unit ? ` ${unit}` : ''}`;
  const date = (iso) => new Date(iso).toLocaleDateString(undefined, { day: 'numeric', month: 'short' });

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full" role="img" aria-label={label}>
      <defs>
        <linearGradient id={gradient} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="var(--accent)" stopOpacity="0.25" />
          <stop offset="1" stopColor="var(--accent)" stopOpacity="0" />
        </linearGradient>
      </defs>
      {target != null && (
        <g>
          <line x1={pad.l} x2={W - pad.r} y1={y(target)} y2={y(target)} stroke="var(--good)" strokeDasharray="6 6" strokeWidth="1.5" />
          <text x={W - pad.r} y={y(target) - 6} textAnchor="end" fontSize="13" fill="var(--good)" fontWeight="600">
            Target {fmt(target)}
          </text>
        </g>
      )}
      <text x={pad.l - 8} y={pad.t + 4} textAnchor="end" fontSize="12" fill="var(--muted)">
        {Number(max.toFixed(1))}
      </text>
      <text x={pad.l - 8} y={H - pad.b} textAnchor="end" fontSize="12" fill="var(--muted)">
        {Number(min.toFixed(1))}
      </text>
      <path d={area} fill={`url(#${gradient})`} />
      <path d={line} fill="none" stroke="var(--accent)" strokeWidth="3" strokeLinejoin="round" strokeLinecap="round" />
      {points.map((p, i) => (
        <circle key={i} cx={x(i)} cy={y(p.value)} r="4" fill="var(--card)" stroke="var(--accent)" strokeWidth="2">
          <title>{`${fmt(p.value)} · ${date(p.recordedAt)}`}</title>
        </circle>
      ))}
      <text x={pad.l} y={H - 6} fontSize="12" fill="var(--muted)">
        {date(points[0].recordedAt)}
      </text>
      {points.length > 1 && (
        <text x={W - pad.r} y={H - 6} textAnchor="end" fontSize="12" fill="var(--muted)">
          {date(points[points.length - 1].recordedAt)}
        </text>
      )}
    </svg>
  );
}
