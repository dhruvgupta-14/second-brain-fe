import test from 'node:test';
import assert from 'node:assert/strict';
import { sleepStats } from '../src/lib/sleepStats.js';

const session = (date, time, durationMinutes, kind) =>
  ({ sleepDate: date, startAt: '2026-12-01T' + time, durationMinutes, kind });

test('bedtimes wrap across midnight, legacy entries use the longest session, empty days are excluded', () => {
  const stats = sleepStats([session('a', '23:30', 420), session('a', '14:00', 30),
    session('b', '00:30', 450)], ['a', 'b', 'c']);
  assert.equal(stats.center, 0);
  assert.equal(stats.variation, 30);
  assert.equal(stats.average, 450);
  assert.equal(stats.napMinutes, 30);
  assert.equal(stats.days, 2);
});

test('explicit naps never set bedtime and main sleep takes precedence', () => {
  const rows = [session('a', '15:00', 100, 'nap'), session('b', '03:00', 180, 'main'),
    session('b', '12:00', 200), session('c', '12:00', 200)];
  assert.equal(sleepStats(rows, ['a']).center, null);
  assert.equal(sleepStats(rows, ['a', 'b']).center, 180);
  assert.equal(sleepStats(rows, ['a', 'b']).variation, null);
  assert.equal(sleepStats(rows, ['d']).average, null);
});
