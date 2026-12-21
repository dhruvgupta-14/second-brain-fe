import test from 'node:test';
import assert from 'node:assert/strict';
import { secondsLeft, toggleTimer, clockText } from '../src/lib/timer.js';

test('timer recovers elapsed time after sleep and ignores time spent paused', () => {
  const timer = { until: 61000 };
  const paused = toggleTimer(timer, 2500);
  assert.equal(clockText(secondsLeft(paused, 70000)), '00:59');
  const resumed = toggleTimer(paused, 70000);
  assert.equal(secondsLeft(resumed, 128500), 0);
  assert.equal(secondsLeft(timer, 120000), 0);
});
