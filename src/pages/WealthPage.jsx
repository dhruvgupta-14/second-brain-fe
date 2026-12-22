import { Records, History, name, amount, choice, dated, notes } from '@/components/Records';
import { LineChart } from '@/components/ui/LineChart';
import { Card } from '@/components/ui/bits';
import { fmtDay, localDay } from '@/lib/dates';
import { price } from '@/lib/expenses';
import { netWorth } from '@/lib/wealth';

const fields = [name('Snapshot name'), dated, { key: 'entries', label: 'Balance', initial: [{}],
  fields: [name('Account or item'), choice('kind', 'Type', ['Asset', 'Investment', 'Liability']), amount] }, notes];

export function WealthPage() {
  return <Records path="/wealth" title="Net worth" singular="snapshot" fields={fields}
    validate={(r) => !r.entries.length && 'Add at least one balance.'} initial={{ title: fmtDay(localDay(), 'monthYear') }}
    empty="Record your assets, investments and liabilities on the same day."
    summary={(rows) => rows.length > 0 && <Card className="p-4">
      <p className="text-sm text-muted">Latest net worth · {fmtDay(rows[0].date)}</p>
      <h2 className="text-3xl">{price(netWorth(rows[0]))}</h2>
      <LineChart label="Net worth in rupees" points={[...rows].reverse().map((r) => ({
        value: netWorth(r) / 100, recordedAt: r.date + 'T12:00:00',
      }))} />
      <p className="text-xs text-muted">Each snapshot stands alone. Include each balance once, including any loan balances.</p>
    </Card>}>
    {(r, open) => <>
      <p>{fmtDay(r.date)} · {price(netWorth(r))}</p>
      <History rows={r.entries} label="Balances">{(e) => <p>{e.title} · {e.kind}</p>}</History>
      <button className="py-2 text-sm font-semibold text-accent-ink" onClick={() => open({ date: localDay(), entries: r.entries })}>Copy balances to today</button>
    </>}
  </Records>;
}
