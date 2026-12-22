import { createContext, useCallback, useContext, useMemo, useState } from 'react';
import { AddItemSheet } from '../library/AddItemSheet';
import { ItemSheet } from '../library/ItemSheet';
import { BuySheet } from './BuySheet';
import { GoalSheet } from './GoalSheet';
import { HabitSheet } from './HabitSheet';
import { TaskSheet } from './TaskSheet';

const EditorsContext = createContext(null);

/**
 * One place that opens the create/edit sheets, so any screen (and the + button) can say
 * `editors.task()` or `editors.item(id)` without wiring its own state.
 */
export function EditorsProvider({ children }) {
  const [open, setOpen] = useState(null); // { kind, data }
  const close = useCallback(() => setOpen(null), []);

  const api = useMemo(
    () => ({
      task: (data = {}) => setOpen({ kind: 'task', data }),
      habit: (data = {}) => setOpen({ kind: 'habit', data }),
      goal: (data = {}) => setOpen({ kind: 'goal', data }),
      buy: (data = {}) => setOpen({ kind: 'buy', data }),
      add: (data = {}) => setOpen({ kind: 'add', data }),
      item: (id) => setOpen({ kind: 'item', data: { id } }),
      close,
    }),
    [close],
  );

  return (
    <EditorsContext.Provider value={api}>
      {children}
      {open?.kind === 'task' && <TaskSheet task={open.data} onClose={close} />}
      {open?.kind === 'habit' && <HabitSheet habit={open.data} onClose={close} />}
      {open?.kind === 'goal' && <GoalSheet goal={open.data} onClose={close} />}
      {open?.kind === 'buy' && <BuySheet item={open.data} onClose={close} />}
      {open?.kind === 'add' && <AddItemSheet initial={open.data} onClose={close} />}
      {open?.kind === 'item' && <ItemSheet id={open.data.id} onClose={close} createTask={api.task} />}
    </EditorsContext.Provider>
  );
}

export const useEditors = () => useContext(EditorsContext);
