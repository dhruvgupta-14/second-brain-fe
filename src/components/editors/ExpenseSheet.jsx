import { useState } from 'react';
import { DateField, Field, Input, Select } from '@/components/ui/Field';
import { fmtDay, localDay } from '@/lib/dates';
import { toPaise } from '@/lib/expenses';
import { EntrySheet } from './EntrySheet';

export const categories = [
  'Food & drinks', 'Travel & transport', 'Shopping', 'Health', 'Education',
  'Entertainment', 'Bills & subscriptions', 'Personal', 'Other',
];

function AmountField({ value, onChange }) {
  return (
    <Field label="Amount (₹)" htmlFor="amount" error={value && !toPaise(value) ? 'Enter ₹0.01 to ₹100 crore with up to two decimal places.' : null}>
      <Input id="amount" type="number" inputMode="decimal" required min="0.01" max="1000000000" step="0.01"
        value={value} onChange={(e) => onChange(e.target.value)} placeholder="0.00" data-autofocus />
    </Field>
  );
}

export function ExpenseSheet({ item, month, onClose, onSaved }) {
  const today = localDay();
  const [amount, setAmount] = useState(item.amountPaise ? String(item.amountPaise / 100) : '');
  const [purpose, setPurpose] = useState(item.purpose ?? '');
  const [date, setDate] = useState(item.date ?? (today.startsWith(month) ? today : `${month}-01`));
  const [category, setCategory] = useState(item.category ?? 'Other');
  const amountPaise = toPaise(amount);
  return (
    <EntrySheet title={item.id ? 'Edit expense' : 'Add expense'} path="/expenses" id={item.id}
      body={{ amountPaise, purpose, category, date }} disabled={!amountPaise || !purpose.trim() || !date}
      onClose={onClose} onSaved={onSaved}>
      {item.scanned && <p className="text-sm text-muted">Review the merchant, amount and date before saving. Fill any missing fields.</p>}
      <AmountField value={amount} onChange={setAmount} />
      <Field label="Purpose" htmlFor="purpose">
        <Input id="purpose" required value={purpose} onChange={(e) => setPurpose(e.target.value)} maxLength={300} placeholder="e.g. Dinner with friends" />
      </Field>
      <DateField label="Date" id="expense-date" required min="1000-01-01" max={today} value={date} onChange={setDate} />
      <Field label="Category (optional)" htmlFor="expense-category">
        <Select id="expense-category" value={category} onChange={(e) => setCategory(e.target.value)}>
          {categories.map((name) => <option key={name}>{name}</option>)}
        </Select>
      </Field>
    </EntrySheet>
  );
}

export function BudgetSheet({ month, budget, onClose }) {
  const [amount, setAmount] = useState(budget ? String(budget.amountPaise / 100) : '');
  const amountPaise = toPaise(amount);
  return (
    <EntrySheet title={`Budget for ${fmtDay(month + '-01', 'monthYear')}`} path="/budgets" id={budget?.id}
      body={{ month, amountPaise }} disabled={!amountPaise} onClose={onClose}>
      <AmountField value={amount} onChange={setAmount} />
      <p className="text-sm text-muted">This budget applies only to the selected month. Removing it keeps all your expenses.</p>
    </EntrySheet>
  );
}
