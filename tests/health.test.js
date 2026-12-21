import test from 'node:test';
import assert from 'node:assert/strict';
import { quickDestination } from '../src/lib/quickAdd.js';

test('health quick actions retain a selected past day but ignore future days and edit ids', () => {
  const choose = (search) => quickDestination('water', { pathname: '/calendar', search }, '2026-01-02').to;
  assert.equal(choose('?date=2026-01-01&edit=id'), '/water?add=1&date=2026-01-01');
  assert.equal(choose('?date=2026-01-03'), '/water?add=1');
});
