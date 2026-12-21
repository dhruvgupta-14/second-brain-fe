import test from 'node:test';
import assert from 'node:assert/strict';
import { calendarDays } from '../src/lib/calendar.js';

test('month grids contain only full Monday weeks covering the month', () => {
  assert.equal(calendarDays('2026-03-02', 'month').length, 42);
  assert.equal(calendarDays('2024-02-29', 'month').at(-1), '2024-03-03');
  assert.equal(calendarDays('2025-01-01', 'week')[0], '2024-12-30');
  assert.deepEqual(calendarDays('2025-01-01', 'day'), ['2025-01-01']);
});
