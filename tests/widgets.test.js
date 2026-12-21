import assert from 'node:assert/strict';
import test from 'node:test';
import { moveWidget, readLayout, saveLayout, widgets } from '../src/lib/widgets.js';

test('customised Today layouts round-trip and restore omitted or new widgets once', () => {
  const layout = readLayout('tasks,-log,tasks,not-real,constructor');
  assert.deepEqual(layout.slice(0, 2), [{ id: 'tasks', visible: true }, { id: 'log', visible: false }]);
  assert.deepEqual(layout.map(({ id }) => id).sort(), Object.keys(widgets).sort());
  assert.deepEqual(readLayout(saveLayout(layout)), layout);
});

test('reordering preserves visibility and cannot move past the list boundaries', () => {
  const layout = readLayout('-tasks');
  assert.deepEqual(moveWidget(layout, 0, -1), layout);
  assert.deepEqual(moveWidget(layout, layout.length - 1, 1), layout);
  assert.deepEqual(moveWidget(layout, 0, 1)[1], { id: 'tasks', visible: false });
  assert.equal(layout[0].id, 'tasks');
});
