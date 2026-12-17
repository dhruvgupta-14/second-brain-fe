import { useState } from 'react';
import { useGet } from '@/api/hooks';
import { Empty, ErrorState, Skeleton } from '@/components/ui/bits';
import { Field, Input, Select, Textarea } from '@/components/ui/Field';
import { Sheet } from '@/components/ui/Sheet';
import { addDays, fmtDay, localDay } from '@/lib/dates';
import { meals, suggestedMeal } from '@/lib/food';
import { clockTime } from '@/lib/sleep';
import { EntrySheet } from './EntrySheet';

export function FoodSheet({ item, day, onClose, onSaved }) {
  const [food, setFood] = useState(item.food ?? '');
  const [date, setDate] = useState(item.date ?? day);
  const [time, setTime] = useState(() => item.time ?? clockTime(new Date()));
  const [meal, setMeal] = useState(() => item.meal ?? suggestedMeal(new Date().getHours()));
  const [notes, setNotes] = useState(item.notes ?? '');
  const [calories, setCalories] = useState(item.calories ?? '');
  const body = { food, date, time, meal, notes, calories: calories === '' ? null : Number(calories) };

  return (
    <EntrySheet title={item.id ? 'Edit food' : 'Log food'} path="/food" id={item.id}
      body={body} disabled={!food.trim() || !date || !time} onClose={onClose} onSaved={onSaved}>
      <Field label="What did you eat?" htmlFor="food" hint="Separate foods with commas to count them individually.">
        <Textarea id="food" value={food} onChange={(e) => setFood(e.target.value)} placeholder="Roti, dal, rice, curd"
          required maxLength={2000} minRows={2} data-autofocus />
      </Field>
      <Field label="Meal" htmlFor="meal">
        <Select id="meal" value={meal} onChange={(e) => setMeal(e.target.value)}>
          {meals.map((name) => <option key={name}>{name}</option>)}
        </Select>
      </Field>
      <div className="grid grid-cols-2 gap-3">
        <Field label="Date" htmlFor="food-date" className="min-w-0">
          <Input id="food-date" className="min-w-0 px-2" type="date" required min="1000-01-01" max={localDay()}
            value={date} onChange={(e) => setDate(e.target.value)} />
        </Field>
        <Field label="Time" htmlFor="food-time" className="min-w-0">
          <Input id="food-time" className="min-w-0 px-2" type="time" required value={time} onChange={(e) => setTime(e.target.value)} />
        </Field>
      </div>
      <Field label="Calories (optional)" htmlFor="calories">
        <Input id="calories" type="number" inputMode="numeric" min="0" max="100000" step="1" value={calories}
          onChange={(e) => setCalories(e.target.value)} placeholder="kcal" />
      </Field>
      <Field label="Notes (optional)" htmlFor="food-notes">
        <Textarea id="food-notes" minRows={2} maxLength={2000} value={notes} onChange={(e) => setNotes(e.target.value)} />
      </Field>
    </EntrySheet>
  );
}

export function RepeatMealSheet({ day, onClose, onPick }) {
  const previous = addDays(day, -1);
  const { data = [], isPending, error, refetch } = useGet('/food', { to: previous, limit: 60 });
  const seen = new Set();
  const recent = data.filter((item) => {
    const key = `${item.meal}/${item.food.toLowerCase()}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
  const groups = [
    [day === localDay() ? 'Yesterday' : fmtDay(previous), recent.filter((item) => item.date === previous)],
    ['Earlier meals', recent.filter((item) => item.date !== previous)],
  ];
  return (
    <Sheet open onClose={onClose} title="Repeat a meal" description={`Choose a meal to copy to ${fmtDay(day)}. You can edit it before saving.`}>
      {isPending ? <Skeleton className="h-40" /> : error ? <ErrorState error={error} onRetry={refetch} /> : !recent.length ? (
        <Empty title="No earlier meals">Once you’ve logged food, you can reuse it on a later day.</Empty>
      ) : groups.map(([title, items]) => items.length > 0 && (
        <section key={title} className="mt-4">
          <h3 className="mb-1 font-sans text-xs font-bold tracking-wide text-muted uppercase">{title}</h3>
          {items.map(({ id, date, food, meal, calories }) => (
            <button key={id} type="button" onClick={() => onPick({ food, meal, calories })}
              className="block w-full border-b border-line py-3 text-left hover:text-accent">
              <span className="block text-xs font-semibold text-muted">{meal} · {fmtDay(date, 'month')}{calories != null && ` · ${calories} kcal`}</span>
              <span className="line-clamp-2 font-medium">{food}</span>
            </button>
          ))}
        </section>
      ))}
    </Sheet>
  );
}
