import test from 'node:test';
import assert from 'node:assert/strict';
import { correlation, trends } from '../src/lib/analytics.js';

test('requires varying paired days and ignores absent sleep', () => {
  const days = Array.from({ length:7 }, (_,i) => ({ date:'2026-01-0' + (i+1), sleep:400+i, tasks:9-i, expenses:150, target:1, met:1 }));
  assert.equal(correlation([...days,{ sleep:0,tasks:500 }]), -1);
  assert.equal(correlation(days.slice(1)), null);
  assert.equal(correlation(days.map((r) => ({ ...r, tasks:1 }))), null);
  assert.equal(trends(days,'year').groups[0].expenses,1050);
});
