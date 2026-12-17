import { ChevronDown, ChevronLeft, ChevronRight, Pencil, Wallet } from 'lucide-react';
import { useState } from 'react';
import { useGet } from '@/api/hooks';
import { AddEntry, useEntryEditor } from '@/components/editors/EntrySheet';
import { BudgetSheet, ExpenseSheet } from '@/components/editors/ExpenseSheet';
import { PageHeader } from '@/components/PageHeader';
import { Stat } from '@/components/TrackerStats';
import { Button, IconButton } from '@/components/ui/Button';
import { Card, Empty, ErrorState, Progress, SectionTitle, Skeleton } from '@/components/ui/bits';
import { Input } from '@/components/ui/Field';
import { fmtDay, localDay } from '@/lib/dates';
import { monthStats, price, shiftMonth } from '@/lib/expenses';

export function ExpensesPage() {
  const editor = useEntryEditor('/expenses');
  const [budgetOpen, setBudgetOpen] = useState(false);
  const today = localDay();
  const current = today.slice(0, 7);
  const requested = editor.params.get('month');
  const month = /^[1-9]\d{3}-(0[1-9]|1[0-2])$/.test(requested) && requested <= current ? requested : current;
  const select = (value) => editor.setParams({ month: value }, { replace: true });
  const { data, isPending, error, refetch } = useGet('/expenses/month', { month, today });
  const add = () => editor.open({});

  return (
    <div>
      <PageHeader title="Expenses" actions={<AddEntry label="Add expense" onClick={add} />} />
      <div className="mb-4 flex flex-wrap items-center gap-2">
        <IconButton label="Previous month" variant="secondary" icon={ChevronLeft} disabled={month === '1000-01'} onClick={() => select(shiftMonth(month, -1))} />
        <Input type="month" aria-label="Expense month" value={month} min="1000-01" max={current}
          className="w-auto min-w-0 max-w-[60%] bg-card px-2 font-semibold"
          onChange={(e) => e.target.value && e.target.validity.valid && select(e.target.value)} />
        <IconButton label="Next month" variant="secondary" icon={ChevronRight} disabled={month === current} onClick={() => select(shiftMonth(month, 1))} />
        {month !== current && <Button variant="ghost" onClick={() => select(current)}>This month</Button>}
      </div>
      {isPending ? <Skeleton className="h-72" /> : error ? <ErrorState error={error} onRetry={refetch} /> : (
        <MonthlyLedger key={month} month={month} today={today} data={data} open={editor.open} editBudget={() => setBudgetOpen(true)} />
      )}
      {editor.entry && <ExpenseSheet item={editor.entry} month={month} onClose={editor.close} onSaved={(item) => select(item.date.slice(0, 7))} />}
      {budgetOpen && data && <BudgetSheet month={month} budget={data.budget} onClose={() => setBudgetOpen(false)} />}
    </div>
  );
}

function MonthlyLedger({ month, today, data, open, editBudget }) {
  const { entries, budget, previousEnd, previousTotal } = data;
  const stats = monthStats(entries, month, today);
  const { total, largest, highestDay, currentWeek, weeks } = stats;
  const difference = total - previousTotal;
  const previousLabel = !stats.current ? fmtDay(previousEnd, 'monthYear') :
    previousEnd.endsWith('-01') ? fmtDay(previousEnd) : `1–${Number(previousEnd.slice(-2))} ${fmtDay(previousEnd, 'monthYear')}`;
  const latest = [...weeks].reverse().find((week) => week.days.length);
  return (
    <div className="space-y-4">
      <Card className="p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-xs font-bold tracking-wide text-muted uppercase">Total spent</p>
            <p className="mt-1 font-display text-3xl font-semibold tabular-nums sm:text-4xl">{price(total)}</p>
          </div>
          <Button variant="soft" size="sm" onClick={editBudget}>
            <Wallet className="h-4 w-4" /> {budget ? 'Edit budget' : 'Set budget'}
          </Button>
        </div>
        <p className="mt-2 text-[13px] text-muted">
          {previousTotal == null ? `No expenses recorded for ${previousLabel}` :
            difference === 0 ? `Same as ${previousLabel}` :
              `${price(Math.abs(difference))} ${difference > 0 ? 'more' : 'less'} than ${previousLabel} (${price(previousTotal)})`}
        </p>
        {budget && <BudgetBar stats={stats} budget={budget.amountPaise} />}
        <dl className="mt-5 grid grid-cols-2 gap-4 border-t border-line pt-4 sm:grid-cols-4">
          <Stat label="Daily average" value={price(stats.average)} />
          {currentWeek && <Stat label={`This week · ${currentWeek.start}–${currentWeek.end}`} value={price(currentWeek.total)} />}
          <Stat label="Transactions" value={entries.length} />
          <Stat label="Days with no entries" value={stats.noSpend} />
          {stats.current && <Stat label="Projected month total" value={price(stats.projection)} detail="At this daily average" />}
          {largest && <Stat label="Largest expense" value={price(largest.amountPaise)} detail={largest.purpose} />}
          {highestDay && <Stat label="Highest spending day" value={price(highestDay.total)} detail={fmtDay(highestDay.date, 'month')} />}
        </dl>
      </Card>
      {entries.length === 0 ? (
        <Empty icon={Wallet} title="No expenses this month" action={<Button variant="soft" onClick={() => open({})}>Add an expense</Button>}>
          Enter an amount and what you spent it on to start your breakdown.
        </Empty>
      ) : (
        <>
          <SpendingCharts stats={stats} />
          <section className="space-y-3">
            <h2 className="px-1 text-xl font-semibold">Transactions</h2>
            {weeks.filter((week) => week.days.length).reverse().map((week) => (
              <Week key={week.number} week={week} open={open} expanded={week === latest || week === currentWeek} />
            ))}
          </section>
        </>
      )}
    </div>
  );
}

function BudgetBar({ stats, budget }) {
  const balance = budget - stats.total;
  const used = stats.total / budget * 100;
  return (
    <div className="mt-4 space-y-2 text-[13px]">
      <div className="flex flex-wrap justify-between gap-1 font-semibold">
        <span>{price(budget)} budget</span>
        <span className={balance < 0 ? 'text-bad' : 'text-good'}>{price(Math.abs(balance))} {balance < 0 ? 'over budget' : 'left'}</span>
      </div>
      <Progress value={used} color={balance < 0 ? 'var(--bad)' : 'var(--accent)'} />
      <div className="flex flex-wrap justify-between gap-1 text-muted">
        <span>{Math.round(used)}% used</span>
        {stats.remainingDays > 0 && balance > 0 && <span>{price(Math.floor(balance / stats.remainingDays))} per day from tomorrow</span>}
      </div>
    </div>
  );
}

function SpendingCharts({ stats }) {
  const peak = Math.max(...stats.weeks.map((w) => w.total));
  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <Card className="p-5">
        <SectionTitle>Weekly spending</SectionTitle>
        <div className="space-y-3">
          {stats.weeks.map((week) => (
            <div key={week.number} className="space-y-1.5">
              <div className="flex justify-between gap-2 text-[13px]">
                <span className={week === stats.currentWeek ? 'font-bold text-accent-ink' : 'text-muted'}>Week {week.number} · {week.start}–{week.end}</span>
                <span className="font-semibold tabular-nums">{price(week.total)}</span>
              </div>
              <Progress value={week.total / peak * 100} />
            </div>
          ))}
        </div>
      </Card>
      <Card className="p-5">
        <SectionTitle>By category</SectionTitle>
        <div className="space-y-3">
          {stats.categories.map(([name, amount]) => (
            <div key={name} className="space-y-1.5">
              <div className="flex justify-between gap-2 text-[13px]">
                <span>{name} <span className="text-muted">· {Math.round(amount / stats.total * 100)}%</span></span>
                <span className="font-semibold tabular-nums">{price(amount)}</span>
              </div>
              <Progress value={amount / stats.total * 100} color="var(--good)" />
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}

function Week({ week, open, expanded }) {
  const [show, setShow] = useState(expanded);
  return (
    <Card className="px-4">
      <button type="button" aria-expanded={show} onClick={() => setShow(!show)}
        className="flex w-full items-center gap-2 py-4 text-left font-bold">
        <ChevronDown className={`h-4 w-4 text-muted transition ${show ? '' : '-rotate-90'}`} />
        <span className="flex-1">Week {week.number} <span className="text-sm font-medium text-muted">· {week.start}–{week.end}</span></span>
        <span className="tabular-nums">{price(week.total)}</span>
      </button>
      {show && week.days.map((day) => (
        <div key={day.date} className="border-t border-line py-3">
          <h3 className="mb-1 flex justify-between font-sans text-[13px] font-bold tracking-normal text-muted">
            <span>{fmtDay(day.date, 'long')}</span><span>{price(day.total)}</span>
          </h3>
          {day.items.map((item) => (
            <button key={item.id} type="button" onClick={() => open(item)}
              className="flex w-full items-center gap-3 py-2 text-left hover:text-accent">
              <span className="min-w-0 flex-1">
                <span className="block font-semibold">{item.purpose}</span>
                <span className="block text-xs text-muted">{item.category}</span>
              </span>
              <span className="tabular-nums">{price(item.amountPaise)}</span>
              <Pencil className="h-3.5 w-3.5 shrink-0 text-muted" />
            </button>
          ))}
        </div>
      ))}
    </Card>
  );
}
