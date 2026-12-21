import assert from 'node:assert/strict';
import test from 'node:test';
import { QueryClient } from '@tanstack/react-query';
import { affectedQueries } from '../src/api/affectedQueries.js';
import { dayBounds, nextMidnight, toDay } from '../src/lib/dates.js';
import { promptOfTheDay } from '../src/lib/prompts.js';

test('tracker writes refresh their totals and search without touching the main dashboard', async () => {
  const client = new QueryClient();
  for (const path of ['/today', '/today/summary', '/expenses/month', '/food', '/sleep', '/search']) {
    client.setQueryData(['data', path, {}], []);
  }
  client.setQueryData(['auth', 'me'], {});
  const stale = () => client.getQueryCache().findAll({ stale: true }).map((q) => q.queryKey[1]).sort();
  await client.invalidateQueries(affectedQueries('/food'));
  assert.deepEqual(stale(), ['/food', '/search', '/today/summary']);
  await client.invalidateQueries(affectedQueries('/budgets'));
  assert.deepEqual(stale(), ['/expenses/month', '/food', '/search', '/today/summary']);
  client.clear();
});

test('linked detail views update after edits and a full reset still clears all data views', () => {
  const matches = (resource, path) => affectedQueries(resource).predicate({ queryKey: ['data', path] });
  assert.ok(matches('/tasks', '/goals/123'));
  assert.ok(matches('/habits', '/areas/123'));
  assert.ok(matches('/goals', '/buylist'));
  assert.ok(matches('/items', '/items/stats'));
  assert.ok(matches('/journal', '/today'));
  assert.ok(matches('/settings', '/today/summary'));
  assert.equal(matches('/tasks', '/today/summary'), false);
  assert.equal(matches('/terms', '/items'), false);
});

test('local day and Monday boundaries respect fractional offsets and daylight saving', () => {
  const original = process.env.TZ;
  try {
    process.env.TZ = 'Asia/Kolkata';
    assert.deepEqual(dayBounds('2025-01-01'), {
      today: '2025-01-01', since: '2024-12-31T18:30:00.000Z', weekSince: '2024-12-29T18:30:00.000Z',
    });
    process.env.TZ = 'America/New_York';
    for (const [date, hours] of [['2025-03-09', 23], ['2025-11-02', 25]]) {
      const start = new Date(dayBounds(date).since);
      assert.equal(toDay(start), date);
      assert.equal((nextMidnight(start) - start) / 3_600_000, hours);
      assert.equal(promptOfTheDay(start), promptOfTheDay(new Date(nextMidnight(start) - 1)));
    }
  } finally {
    if (original === undefined) delete process.env.TZ;
    else process.env.TZ = original;
  }
});
