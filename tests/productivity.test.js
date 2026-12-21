import test from 'node:test';
import assert from 'node:assert/strict';
import { quickDestination } from '../src/lib/quickAdd.js';

test('new shortcuts create entries and task defaults follow the selected calendar date', () => {
  const location = { pathname: '/calendar', search: '?date=2027-01-10' };
  assert.equal(quickDestination('task', location, '2026-12-22').data.dueDate, '2027-01-10');
  for (const name of ['decision', 'reminder', 'countdown']) {
    assert.equal(quickDestination(name, location, '2026-12-22').to, '/' + name + 's?add=1');
  }
});
