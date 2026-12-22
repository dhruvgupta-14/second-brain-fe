import test from 'node:test';
import assert from 'node:assert/strict';
import { receiptFields } from '../src/lib/receipt.js';

test('reads Indian receipt dates and currency while ignoring tax and subtotals', () => {
  assert.deepEqual(receiptFields('Receipt\nCorner Shop\n22/12/26\nSubtotal 1200\nGrand Total INR 1,215.50\nTotal tax 15.50'),
    { purpose: 'Corner Shop', date: '2026-12-22', amountPaise: 121550 });
  const invalid = receiptFields('Invoice #2300\n31/02/2026');
  assert.equal(invalid.date, undefined);
  assert.equal(invalid.amountPaise, undefined);
});
