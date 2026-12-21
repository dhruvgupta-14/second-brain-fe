import assert from 'node:assert/strict';
import test from 'node:test';
import { monthStats, toPaise } from '../src/lib/expenses.js';
import { stepPeriod, validPeriod, weekDays } from '../src/lib/periods.js';

test('accepts only complete, real calendar selections within the picker limit', () => {
  assert.ok(validPeriod('2024-02-29', 'day', '2024-02-29'));
  assert.ok(validPeriod('2024-02', 'month', '2024-02'));
  for (const value of [null, '', '2023-02-29', '2024-04-31', '2024-2-01', '2024-01-01T00:00Z']) {
    assert.equal(validPeriod(value, 'day'), false);
  }
  for (const value of ['2024-00', '2024-13', '2024-1', '2024-02-01', '2024-03']) {
    assert.equal(validPeriod(value, 'month', '2024-02'), false);
  }
  assert.equal(validPeriod('2024-03-01', 'week', '2024-02-29'), false);
});

test('steps by local calendar day or month and stops at the configured maximum', () => {
  assert.equal(stepPeriod('2024-03-01', 'day', -1), '2024-02-29');
  assert.equal(stepPeriod('2024-12-31', 'day', 1), '2025-01-01');
  assert.equal(stepPeriod('2024-12-31', 'day', 1, '2024-12-31'), null);
  assert.equal(stepPeriod('2024-01', 'month', -1), '2023-12');
  assert.equal(stepPeriod('2023-12', 'month', 1), '2024-01');
  assert.equal(stepPeriod('2024-01', 'month', 1, '2024-01'), null);
});

test('food and sleep display the same Monday to Sunday week across a year boundary', () => {
  const week = ['2024-12-30', '2024-12-31', '2025-01-01', '2025-01-02', '2025-01-03', '2025-01-04', '2025-01-05'];
  for (const day of week) assert.deepEqual(weekDays(day), week);
});

test('weekly navigation preserves the weekday and stops at today in a partial week', () => {
  const today = '2025-01-08';
  assert.equal(stepPeriod('2025-01-05', 'week', -1, today), '2024-12-29');
  assert.equal(stepPeriod('2024-12-30', 'week', 1, today), '2025-01-06');
  assert.equal(stepPeriod('2025-01-05', 'week', 1, today), today);
  assert.equal(stepPeriod('2025-01-06', 'week', 1, today), null);
});

test('week queries and navigation stay inside the supported four-digit years', () => {
  for (const [limit, direction] of [['1000-01-01', -1], ['9999-12-31', 1]]) {
    const week = weekDays(limit);
    assert.ok(week.includes(limit));
    assert.ok(week.every((day) => validPeriod(day, 'day')));
    assert.equal(stepPeriod(limit, 'week', direction), null);
    assert.equal(stepPeriod(limit, 'day', direction), null);
    assert.equal(stepPeriod(limit.slice(0, 7), 'month', direction), null);
  }
});

test('expense bars use seven-day blocks from the first of the month and exact paise', () => {
  const entries = [
    { date: '2024-02-29', category: 'Food', amountPaise: toPaise('1.01') },
    { date: '2024-02-08', category: 'Travel', amountPaise: toPaise('25.50') },
    { date: '2024-02-08', category: 'Food', amountPaise: toPaise('0.99') },
    { date: '2024-02-07', category: 'Food', amountPaise: toPaise('3') },
  ];
  const stats = monthStats(entries, '2024-02', '2024-03-01');
  assert.deepEqual(stats.weeks.map((week) => week.total), [300, 2649, 0, 0, 101]);
  assert.equal(stats.weeks.at(-1).end, 29);
  assert.equal(stats.total, 3050);
  assert.equal(stats.noSpend, 26);
  assert.deepEqual(stats.categories, [['Travel', 2550], ['Food', 500]]);
  assert.equal(stats.highestDay.date, '2024-02-08');
});
