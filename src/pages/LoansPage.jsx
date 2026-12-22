import { Records, History, name, amount, choice, dated, notes, sumMoney } from '@/components/Records';
import { Card } from '@/components/ui/bits';
import { fmtDay } from '@/lib/dates';
import { price } from '@/lib/expenses';

const fields = [name('Person'), choice('direction', 'Direction', ['Lent','Borrowed']), amount, dated,
  { key: 'payments', label: 'Repayment', fields: [dated, amount] }, notes];
const balance = (r) => r.amountPaise - sumMoney(r.payments);
const validate = (r) => balance(r) < 0 ? 'Repayments exceed the original amount.' :
  r.payments.some((p) => p.date < r.date) ? 'Repayments must be on or after the loan date.' : '';

export function LoansPage() {
  return <Records path="/loans" title="Loans" singular="loan" fields={fields} searchable validate={validate}
    empty="Record a loan, then edit it to add each repayment."
    summary={(rows) => <Card className="space-y-2 p-4">
      {['Lent', 'Borrowed'].map((d) => <div key={d} className="flex flex-wrap justify-between gap-2">
        {d === 'Lent' ? 'Owed to you' : 'You owe'}<strong>{price(rows.filter((r) => r.direction === d).reduce((n, r) => n + balance(r), 0))}</strong>
      </div>)}
      <p className="text-xs text-muted">Loans and repayments are tracked separately from income and expenses.</p>
    </Card>}>
    {(r) => <><p>{r.direction} · {fmtDay(r.date)} · {balance(r) ? price(balance(r)) + ' left' : 'Settled'}</p>
      <History rows={r.payments} label="Repayments" /></>}
  </Records>;
}
