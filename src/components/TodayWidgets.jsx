import { ArrowDown, ArrowUp, Eye, EyeOff, Moon, Plus, Utensils, Wallet } from 'lucide-react';
import { useState } from 'react';
import { useGet } from '@/api/hooks';
import { price } from '@/lib/expenses';
import { duration } from '@/lib/sleep';
import { moveWidget, readLayout, saveLayout, widgets } from '@/lib/widgets';
import { ExpenseSheet } from './editors/ExpenseSheet';
import { FoodSheet } from './editors/FoodSheet';
import { SleepSheet } from './editors/SleepSheet';
import { Button, IconButton } from './ui/Button';
import { Card, SectionTitle } from './ui/bits';
import { Sheet } from './ui/Sheet';

export function WidgetEditor({ layout, save, close }) {
  const [draft, setDraft] = useState(layout);
  return (
    <Sheet open onClose={close} title="Customise Today" description="Show and reorder widgets on this device." size="sm"
      footer={<div className="flex w-full items-center justify-between gap-2 pb-2">
        <Button variant="ghost" onClick={() => setDraft(readLayout(''))}>Reset</Button>
        <Button onClick={() => { save(saveLayout(draft)); close(); }}>Save layout</Button>
      </div>}>
      <ul className="divide-y divide-line">
        {draft.map(({ id, visible }, index) => (
          <li key={id} className="flex items-center py-1">
            <button type="button" className="flex min-h-11 min-w-0 flex-1 items-center gap-2 text-left text-sm font-semibold aria-pressed:text-accent-ink"
              aria-pressed={visible}
              onClick={() => setDraft(draft.map((item) => item.id === id ? { id, visible: !visible } : item))}>
              {visible ? <Eye className="size-5 shrink-0" /> : <EyeOff className="size-5 shrink-0 text-muted" />}
              {widgets[id]}
            </button>
            <IconButton className="size-11" label={`Move ${widgets[id]} up`} icon={ArrowUp} disabled={!index}
              onClick={() => setDraft(moveWidget(draft, index, -1))} />
            <IconButton className="size-11" label={`Move ${widgets[id]} down`} icon={ArrowDown} disabled={index === draft.length - 1}
              onClick={() => setDraft(moveWidget(draft, index, 1))} />
          </li>
        ))}
      </ul>
    </Sheet>
  );
}

export function QuickLog({ today }) {
  const { data, error, refetch } = useGet('/today/summary', { today });
  const [active, setActive] = useState(null);
  const close = () => setActive(null);
  const options = [
    { name: 'Sleep', icon: Moon, value: data?.sleepMinutes == null ? '—' : duration(data.sleepMinutes) },
    { name: 'Food', icon: Utensils, value: data && `${data.meals} ${data.meals === 1 ? 'entry' : 'entries'}` },
    { name: 'Expense', icon: Wallet, value: data && price(data.spentPaise) },
  ];
  return (
    <Card className="p-4">
      <SectionTitle>Quick log</SectionTitle>
      <div className="grid grid-cols-3 gap-1.5 sm:gap-3">
        {options.map(({ icon: Icon, name, value }) => (
          <button type="button" key={name} aria-label={`Log ${name.toLowerCase()}, ${value || 'no total'}`}
            className="rounded-2xl bg-sunken/70 p-2 text-left transition hover:bg-accent-soft sm:p-3"
            onClick={() => setActive(name)}>
            <span className="mb-1 flex items-center justify-between text-accent-ink"><Icon size={18} /><Plus size={14} /></span>
            <span className="block text-xs font-semibold text-muted">{name}</span>
            <span className="block text-sm font-bold tabular-nums [overflow-wrap:anywhere] sm:text-base">{data ? value : error ? '—' : '…'}</span>
          </button>
        ))}
      </div>
      {error && <button type="button" className="mt-2 text-sm text-accent-ink" onClick={() => refetch()}>Totals unavailable. Retry</button>}
      {active === 'Sleep' && <SleepSheet item={{}} day={today} onClose={close} />}
      {active === 'Food' && <FoodSheet item={{}} day={today} onClose={close} />}
      {active === 'Expense' && <ExpenseSheet item={{}} month={today.slice(0, 7)} onClose={close} />}
    </Card>
  );
}
