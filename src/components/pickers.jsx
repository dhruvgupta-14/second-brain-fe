import { useGet } from '@/api/hooks';
import { Select } from './ui/Field';

export const useAreas = () => useGet('/areas');
export const useGoalOptions = () => useGet('/goals', { archived: 'false' });

/** "Life area" dropdown. value is an id or '' for none. */
export function AreaSelect({ value, onChange, id, emptyLabel = 'No area' }) {
  const { data = [] } = useAreas();
  return (
    <Select id={id} value={value ?? ''} onChange={(e) => onChange(e.target.value || null)}>
      <option value="">{emptyLabel}</option>
      {data.map((a) => (
        <option key={a.id} value={a.id}>
          {a.name}
        </option>
      ))}
    </Select>
  );
}

/** "Goal" dropdown; open goals first. `exclude` hides one goal (a goal can't be its own parent). */
export function GoalSelect({ value, onChange, id, exclude, emptyLabel = 'No goal' }) {
  const { data = [] } = useGoalOptions();
  const open = data.filter((g) => g.id !== exclude && !['COMPLETED', 'ABANDONED'].includes(g.status));
  const closed = data.filter((g) => g.id !== exclude && ['COMPLETED', 'ABANDONED'].includes(g.status));
  return (
    <Select id={id} value={value ?? ''} onChange={(e) => onChange(e.target.value || null)}>
      <option value="">{emptyLabel}</option>
      {open.map((g) => (
        <option key={g.id} value={g.id}>
          {g.title}
        </option>
      ))}
      {closed.length > 0 && (
        <optgroup label="Finished">
          {closed.map((g) => (
            <option key={g.id} value={g.id}>
              {g.title}
            </option>
          ))}
        </optgroup>
      )}
    </Select>
  );
}
