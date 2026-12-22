import { Records, amount, choice, dated, name, notes } from '@/components/Records';
import { Card } from '@/components/ui/bits';
import { zone } from '@/lib/calendar';
import { localDay, fmtDay } from '@/lib/dates';
import { price } from '@/lib/expenses';

const fields = [name('Service'), amount, choice('frequency', 'Billing cycle', ['monthly', 'yearly']),
  { ...dated, key: 'start', label: 'First renewal' },
  { key: 'active', label: 'Active subscription', type: 'check', initial: true },
  { key: 'autoPost', label: 'Automatically log renewals in Expenses from today', type: 'check' },
  { key: 'notify', label: 'Remind on renewal day', type: 'check' },
  { key: 'time', label: 'Reminder time', type: 'time', initial: '09:00' }, notes];

export function SubscriptionsPage() {
  return <Records path="/subscriptions" title="Subscriptions" singular="subscription" fields={fields}
    query={{ today: localDay() }} prepare={(body, row) => ({ ...body, zone: row.zone || zone() })}
    empty="Add a service to see its next renewal in Calendar."
    summary={(rows) => {
      const annual = rows.reduce((n, r) => n + (r.active ? r.amountPaise * (r.frequency === 'monthly' ? 12 : 1) : 0), 0);
      return <Card className="space-y-2 p-4">
        <h2 className="text-2xl">{price(Math.round(annual / 12))} / month</h2>
        <p className="text-sm text-muted">{price(annual)} per year at current rates. Schedules alone do not count as spending.</p>
      </Card>;
    }}>
    {(r) => <p className="text-sm text-muted">{r.frequency} · {r.active ? 'Renews ' + fmtDay(r.next) + (r.notify ? ' · Alert ' + r.time : '') : 'Paused'}
      {r.active && r.autoPost && ' · Automatic expense'}</p>}
  </Records>;
}
