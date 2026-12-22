import { toPaise } from './expenses.js';
import { validPeriod } from './periods.js';

function readDate(text) {
  for (const [, a, b, c] of text.matchAll(/\b(\d{4}|\d{1,2})[./-](\d{1,2})[./-](\d{4}|\d{2})\b/g)) {
    const [year, month, day] = a.length === 4 ? [a,b,c] : [c.length === 2 ? '20' + c : c,b,a];
    const value = [year, month.padStart(2,'0'), day.padStart(2,'0')].join('-');
    if (validPeriod(value, 'day')) return value;
  }
}

export function receiptFields(text) {
  const lines = text.split(/\r?\n/).map((s) => s.trim()).filter(Boolean);
  const purpose = lines.find((s) => /[a-z]{3}/i.test(s) && !/invoice|receipt|gstin|total|amount|^date|^tel|^phone/i.test(s))?.slice(0, 300);
  let best = 0;
  let amountPaise;
  for (const line of lines) {
    if (/sub[ -]?total|total (?:tax|qty|items|gst)|discount|savings/i.test(line)) continue;
    const score = /grand total|net payable|amount due|total payable|net amount|total amount/i.test(line) ? 2 :
      /\b(total|payable|paid)\b/i.test(line) ? 1 : 0;
    const amount = line.match(/\d[\d,]*(?:\.\d{1,2})?/g)?.at(-1);
    const value = amount && toPaise(amount.replaceAll(',', ''));
    if (value && score && score >= best) { best = score; amountPaise = value; }
  }
  return { purpose, amountPaise, date: readDate(text) };
}
