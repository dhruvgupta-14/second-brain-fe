export const widgets = {
  progress: 'Daily progress', log: 'Quick log', health: 'Today’s health', intention: 'Intention', habits: 'Habits',
  tasks: 'Tasks', library: 'Library inbox', goals: 'Goals', prompt: 'Journal prompt',
};

export function readLayout(saved) {
  const layout = new Map();
  for (const key of saved.split(',')) {
    const id = key.replace(/^-/, '');
    if (Object.hasOwn(widgets, id)) layout.set(id, !key.startsWith('-'));
  }
  for (const id of Object.keys(widgets)) {
    if (!layout.has(id)) layout.set(id, true);
  }
  return Array.from(layout, ([id, visible]) => ({ id, visible }));
}

export const saveLayout = (layout) => layout.map(({ id, visible }) => visible ? id : '-' + id).join(',');

export function moveWidget(layout, index, offset) {
  const next = [...layout];
  const to = index + offset;
  if (next[index] && next[to]) [next[index], next[to]] = [next[to], next[index]];
  return next;
}
