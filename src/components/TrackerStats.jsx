/** Compact figures shared by the expense and food summaries. */
export function Stat({ label, value, detail }) {
  return (
    <div className="min-w-0">
      <dt className="text-xs font-semibold text-muted">{label}</dt>
      <dd className="mt-1 text-base font-bold tabular-nums sm:text-lg">{value}</dd>
      {detail && <dd className="mt-0.5 text-xs text-muted">{detail}</dd>}
    </div>
  );
}
