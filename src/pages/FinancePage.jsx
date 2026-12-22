import { Link, useSearchParams } from 'react-router-dom';
import { useGet } from '@/api/hooks';
import { PageHeader } from '@/components/PageHeader';
import { Stat, StatGrid } from '@/components/TrackerStats';
import { PeriodPicker } from '@/components/ui/PeriodPicker';
import { Card, SectionTitle, Skeleton, ErrorState } from '@/components/ui/bits';
import { fmtDay, localDay } from '@/lib/dates';
import { validPeriod } from '@/lib/periods';
import { price } from '@/lib/expenses';

export function FinancePage() {
  const [params, set] = useSearchParams();
  const month = validPeriod(params.get('month'), 'month') ? params.get('month') : localDay().slice(0, 7);
  const { data, isPending, error, refetch } = useGet('/finance', { month });
  const now = data?.flow.at(-1);
  const peak = data && Math.max(1, ...data.flow.flatMap((r) => [r.income, r.expenses]));
  return <div>
    <PageHeader title="Finance" />
    <PeriodPicker label="Finance month" value={month} unit="month" onChange={(month) => set({ month })} />
    {isPending ? <Skeleton className="h-56" /> : error ? <ErrorState error={error} onRetry={refetch} /> :
      <div className="space-y-4">
        <Card className="p-4">
          <p className="text-sm text-muted">Income less expenses · {fmtDay(month + '-01', 'monthYear')}</p>
          <h2 className="mt-2 text-3xl font-semibold">{price(now.balance)}</h2>
          <StatGrid>
            <Stat label="Income" value={price(now.income)} />
            <Stat label="Expenses" value={price(now.expenses)} />
            <Stat label="Savings rate" value={now.rate == null ? '—' : now.rate + '%'} />
            <Stat label="Last balance" value={price(data.flow.at(-2).balance)} />
          </StatGrid>
          <div className="mt-4 flex flex-wrap gap-2">
            {['Income', 'Expenses'].map((name) => <Link key={name} className="rounded-xl bg-accent-soft px-4 py-3 font-semibold text-accent-ink"
              to={'/' + name.toLowerCase() + '?month=' + month}>{name} →</Link>)}
          </div>
        </Card>
        <Link to="/loans" className="block rounded-2xl bg-card p-4 text-sm font-semibold">
          Outstanding through this month · Owed to you {price(data.outstanding.Lent)} · You owe {price(data.outstanding.Borrowed)} →
        </Link>
        <Link to="/subscriptions" className="block rounded-2xl bg-accent-soft p-4 font-semibold text-accent-ink">
          Scheduled renewals · {price(data.renewals)} →
        </Link>
        <Card className="p-4">
          <SectionTitle>Six months of cash flow</SectionTitle>
          {data.flow.map((r) => <button key={r.month} onClick={() => set({ month: r.month })}
            className="block w-full space-y-1 border-t border-line py-3 text-left text-sm">
            <span className="flex flex-wrap justify-between gap-2 font-semibold">{fmtDay(r.month + '-01', 'monthYear')}<span>{price(r.balance)}</span></span>
            {[['Income', r.income, 'bg-good'], ['Expenses', r.expenses, 'bg-warn']].map(([label, value, color]) =>
              <span key={label} className="flex items-center gap-2 text-xs text-muted">{label}
                <span className="flex-1"><span className={'block h-2 rounded-full ' + color} style={{ width: value / peak * 100 + '%' }} /></span>
                {price(value)}
              </span>)}
          </button>)}
        </Card>
      </div>}
  </div>;
}
