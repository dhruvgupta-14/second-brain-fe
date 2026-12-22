import { Link } from 'react-router-dom';
import { Records, name, amount, dated, choice, notes } from '@/components/Records';
import { categories } from '@/components/editors/ExpenseSheet';
import { zone } from '@/lib/calendar';
import { fmtDay } from '@/lib/dates';

const fields = [name('Bill'), amount, { ...choice('category', 'Category', categories), initial: 'Bills & subscriptions' },
  choice('frequency', 'Repeat', ['monthly','yearly','weekly','daily']),
  { ...dated, key: 'start', label: 'First charge' },
  { key: 'active', type: 'check', label: 'Automatically record in Expenses', initial: true }, notes];

export function BillsPage() {
  return <Records title="Recurring bills" singular="bill" fields={fields} path="/bills"
    prepare={(r, before) => ({ ...r, autoPost: true, zone: before.zone || zone() })}
    tools={<p className="mb-4 text-sm text-muted">Charges start from today or the first future date. Pausing keeps posted expenses.
      For an existing <Link className="underline" to="/subscriptions">subscription</Link>, enable automatic logging there to avoid duplicates.</p>}
    empty="Schedule rent or another regular expense. No money is moved.">
    {(r) => <p className="text-sm text-muted">{r.category} · {r.frequency} · {r.active ? 'Next charge ' + fmtDay(r.nextCharge) : 'Paused'}</p>}
  </Records>;
}
