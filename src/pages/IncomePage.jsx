import { useSearchParams } from 'react-router-dom';
import { Records, name, amount, dated, choice, notes, sumMoney } from '@/components/Records';
import { BarChart } from '@/components/ui/Charts';
import { PeriodPicker } from '@/components/ui/PeriodPicker';
import { fmtDay, localDay } from '@/lib/dates';
import { price } from '@/lib/expenses';
import { validPeriod } from '@/lib/periods';

const sources = ['Salary', 'Freelance', 'Investment', 'Other'];
const fields = [name('Source'), amount, dated, choice('category', 'Category', sources), notes];

export function IncomePage() {
  const [params, set] = useSearchParams();
  const current = localDay().slice(0, 7);
  const month = validPeriod(params.get('month'), 'month') ? params.get('month') : current;
  return <Records path="/income" title="Income" singular="income" fields={fields} query={{ month }}
    initial={{ date: month === current ? localDay() : month + '-01' }} saved={(r) => set({ month: r.date.slice(0, 7) })}
    tools={<PeriodPicker label="Income month" value={month} unit="month" onChange={(month) => set({ month })} />}
    empty="Log your first payment for this month."
    summary={(rows) => rows.length > 0 && <BarChart title={'Income · ' + price(sumMoney(rows))} format={price}
      rows={sources.map((label) => ({ label, value: sumMoney(rows.filter((r) => r.category === label)) })).filter((r) => r.value)} />}>
    {(r) => <p className="text-sm text-muted">{r.category} · {fmtDay(r.date)}</p>}
  </Records>;
}
