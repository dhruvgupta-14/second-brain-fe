import test from 'node:test';
import assert from 'node:assert/strict';
import { netWorth } from '../src/lib/wealth.js';

test('sums assets and investments and subtracts liabilities once', () => {
  assert.equal(netWorth({ entries: [
    { kind: 'Investment', amountPaise: 101 }, { kind: 'Asset', amountPaise: 99 }, { kind: 'Liability', amountPaise: 400 },
  ] }), -200);
});
