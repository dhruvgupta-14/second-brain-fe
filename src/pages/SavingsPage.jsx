import { Records, History, name, amount, dated, notes, sumMoney } from '@/components/Records';
import { BarChart } from '@/components/ui/Charts';
import { Progress } from '@/components/ui/bits';
import { fmtDay } from '@/lib/dates';
import { price } from '@/lib/expenses';

const fields = [name('Saving for'), { ...amount, key: 'target', label: 'Target (₹)' },
  { key: 'deadline', label: 'Deadline', type: 'date', optional: true },
  { key: 'deposits', label: 'Contribution', fields: [dated, amount] }, notes];

function Contributions({ rows }) {
  const months = new Map();
  for (const r of rows.flatMap((r) => r.deposits)) {
    const month = r.date.slice(0, 7);
    months.set(month, (months.get(month) || 0) + r.amountPaise);
  }
  return months.size > 0 && <BarChart title="Monthly contributions" subtitle="Savings transfers are separate from expenses." format={price}
    rows={[...months].sort().reverse().map(([label, value]) => ({ label, value }))} />;
}

export function SavingsPage() {
  return <Records title="Savings" singular="savings goal" path="/savings" fields={fields}
    empty="Set a target, then add contributions to it as you save." summary={(rows) => <Contributions rows={rows} />}>
    {(r) => {
      const saved = sumMoney(r.deposits);
      return <>
        <p className="font-semibold">{price(saved)} of {price(r.target)}</p>
        <Progress label={r.title} value={Math.min(100, saved / r.target * 100)} />
        <p className="text-sm text-muted">{saved >= r.target ? 'Target reached' : price(r.target - saved) + ' remaining'}
          {r.deadline && ' · By ' + fmtDay(r.deadline)}</p>
        <History rows={r.deposits} label="Contribution history" />
      </>;
    }}
  </Records>;
}
