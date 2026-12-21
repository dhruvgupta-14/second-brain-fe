import assert from 'node:assert/strict';
import test from 'node:test';
import { actions, actionGroups, quickDestination, readFavourites } from '../src/lib/quickAdd.js';

test('quick add prioritises favourites and contextual suggestions without duplicates', () => {
  const stars = readFavourites('food,unknown,food,task');
  assert.deepEqual(stars, ['food', 'task']);
  const list = actionGroups('/library', stars, '').flatMap(([, group]) => group.map((a) => a.id));
  assert.deepEqual(list.slice(0, 5), ['food', 'task', 'link', 'note', 'file']);
  assert.deepEqual(list.sort(), actions.map((a) => a.id).sort());
  assert.equal(actionGroups('/', [], 'Instagram REEL')[0][1][0].id, 'link');
  assert.deepEqual(actionGroups('/', stars, 'xyz'), []);
});

const choose = (id, pathname, search = '', detail) => quickDestination(id, { pathname, search }, '2026-01-17', detail);

test('quick add links only compatible editors to the current goal or area', () => {
  const goal = { id: 'g', lifeAreaId: 'a' };
  assert.deepEqual(choose('goal', '/goals/g', '', goal).data, { parentGoalId: 'g', lifeAreaId: 'a' });
  assert.deepEqual(choose('link', '/goals/g', '', goal).data, { tab: 'link', goalId: 'g', lifeAreaId: 'a' });
  assert.deepEqual(choose('task', '/areas/a', '', { id: 'a' }).data, { lifeAreaId: 'a' });
  assert.deepEqual(choose('habit', '/goals/g', '', { ...goal, isArchived: true }).data, {});
  assert.deepEqual(choose('task', '/').data, { dueDate: '2026-01-17' });
});

test('only the active tracker retains its valid period or watched tab', () => {
  assert.equal(choose('sleep', '/sleep', '?date=2026-01-02&edit=123').to, '/sleep?add=1&date=2026-01-02');
  assert.equal(choose('food', '/sleep', '?date=2026-01-02').to, '/food?add=1');
  assert.equal(choose('food', '/food', '?date=2026-02-02').to, '/food?add=1');
  assert.equal(choose('expense', '/expenses', '?month=2025-12').to, '/expenses?add=1&month=2025-12');
  assert.equal(choose('watchlist', '/watchlist', '?status=WATCHED').to, '/watchlist?add=1&status=WATCHED');
});
