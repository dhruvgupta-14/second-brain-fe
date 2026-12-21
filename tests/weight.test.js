import test from 'node:test';
import assert from 'node:assert/strict';
import { weightTrend } from '../src/lib/weight.js';
test('graphs exclude missing values and later measurements', () => {
  const rows = [62, 62.3, null, 62.7].map((kg, i) => ({ kg, time: '08:00', date: '2026-01-0' + (4 - i) }));
  const result = weightTrend(rows, 'kg', '2026-01-03');
  assert.deepEqual(result.points.map((p) => p.value), [62.7, 62.3]);
  assert.equal(result.change, -0.4);
});
